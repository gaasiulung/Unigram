/* ============================================================
   语界数据层 · localStorage 持久化
   用户体系 / 进度模型 / SRS 单词记忆 / XP 与连击 / 成就 / 社区
   ============================================================ */

(function () {

  const DB_KEY = "linguaverse.db.v1";
  const PRO_KEY = "linguaverse.pro.v1.";
  const SESSION_KEY = "linguaverse.session.v1";

  const DAY = 86400000;
  const iso = (d) => { const x = new Date(d); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  const today = () => iso(Date.now());
  const daysBetween = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / DAY);

  /* ---------- 基础读写 ---------- */
  const load = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  let _db = load(DB_KEY, null);
  if (!_db) { _db = { users: {}, seedDone: false }; save(DB_KEY, _db); }

  /* ---------- 工具 ---------- */
  function hueOf(str) { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360; return h; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  /* ---------- 学习者等级（称号阶梯） ---------- */
  const RANKS = [
    { xp: 0, title: "初学乍练" }, { xp: 300, title: "渐入佳境" }, { xp: 800, title: "登堂入室" },
    { xp: 1500, title: "炉火纯青" }, { xp: 3000, title: "融会贯通" }, { xp: 6000, title: "出神入化" },
    { xp: 12000, title: "集大成者" }
  ];
  const rankOf = (xp) => { let r = RANKS[0], idx = 0; RANKS.forEach((k, i) => { if (xp >= k.xp) { r = k; idx = i; } }); return { ...r, index: idx, next: RANKS[idx + 1] || null }; };

  /* ---------- SRS（Leitner 盒式间隔） ---------- */
  const BOX_INTERVALS = [0, 1, 2, 4, 8, 16]; // 盒子 → 天数
  const wordKey = (lang, w) => lang + "｜" + w;

  /* ---------- 默认进度模型 ---------- */
  function freshProgress() {
    return {
      xp: 0, dailyGoal: 40,
      targetLang: "en", startLevel: null,
      activeDays: [],            // ["2025-11-01", ...]
      xpByDay: {},               // dayKey → xp
      skills: { vocab: { r: 0, w: 0 }, grammar: { r: 0, w: 0 }, listen: { r: 0, w: 0 }, speak: { scores: [] } },
      lessonsDone: {},           // "en/a1/u1" → {score, at}
      words: {},                 // wordKey → {box, nextDue, first, last}
      badges: {},                 // badgeId → date
      history: [],                // [{t, ico, text}]
      onboarded: false
    };
  }

  const proCache = {};
  function pro(uid) {
    if (!uid) return null;
    if (!proCache[uid]) proCache[uid] = load(PRO_KEY + uid, null) || (save(PRO_KEY + uid, freshProgress()), freshProgress());
    return proCache[uid];
  }
  const persist = (uid) => { if (uid && proCache[uid]) save(PRO_KEY + uid, proCache[uid]); };

  /* ---------- 连击计算 ---------- */
  function streakOf(p) {
    const days = [...new Set(p.activeDays)].sort();
    if (!days.length) return 0;
    const last = days[days.length - 1];
    const gapFromToday = daysBetween(last, today());
    if (gapFromToday > 1) return 0;              // 断签
    let streak = 0, cur = gapFromToday === 0 ? today() : last;
    while (days.includes(cur)) { streak++; cur = iso(new Date(cur + "T00:00:00").getTime() - DAY); }
    return streak;
  }

  /* ---------- XP 与活跃日 ---------- */
  function addXP(uid, n, note, ico) {
    const p = pro(uid); if (!p) return { leveledUp: false };
    const before = rankOf(p.xp).index;
    p.xp += n;
    const tk = today();
    if (!p.activeDays.includes(tk)) p.activeDays.push(tk);
    p.xpByDay[tk] = (p.xpByDay[tk] || 0) + n;
    if (note) p.history.unshift({ t: Date.now(), ico: ico || "spark", text: note });
    p.history = p.history.slice(0, 40);
    const after = rankOf(p.xp).index;
    persist(uid);
    return { leveledUp: after > before, rank: rankOf(p.xp), streak: streakOf(p) };
  }

  /* ---------- 技能统计 ---------- */
  function recordAnswer(uid, skill, ok) {
    const p = pro(uid); if (!p) return;
    p.skills[skill].r += ok ? 1 : 0;
    p.skills[skill].w += ok ? 0 : 1;
    persist(uid);
  }
  function recordSpeak(uid, score) {
    const p = pro(uid); if (!p) return;
    p.skills.speak.scores.push(score);
    if (p.skills.speak.scores.length > 60) p.skills.speak.scores.shift();
    persist(uid);
  }
  const skillAccuracy = (p) => {
    const acc = (s) => (s.r + s.w) ? Math.round((s.r / (s.r + s.w)) * 100) : null;
    const sp = p.skills.speak.scores;
    return {
      vocab: acc(p.skills.vocab), grammar: acc(p.skills.grammar), listen: acc(p.skills.listen),
      speak: sp.length ? Math.round(sp.reduce((a, b) => a + b, 0) / sp.length) : null
    };
  };

  /* ---------- 成就定义 ---------- */
  const BADGES = [
    { id: "first_lesson", name: "初露锋芒", desc: "完成第一节课程", icon: "flag", cond: (p) => Object.keys(p.lessonsDone).length >= 1 },
    { id: "perfect", name: "完美单元", desc: "单课拿下满分", icon: "star", cond: (p) => Object.values(p.lessonsDone).some((l) => l.score >= 100) },
    { id: "vocab_20", name: "词汇收藏家", desc: "学习 20 个单词", icon: "cards", cond: (p) => Object.keys(p.words).length >= 20 },
    { id: "vocab_60", name: "词海拾贝", desc: "学习 60 个单词", icon: "cards", cond: (p) => Object.keys(p.words).length >= 60 },
    { id: "grammar_20", name: "语法侦探", desc: "答对 20 道语法题", icon: "pencil", cond: (p) => p.skills.grammar.r >= 20 },
    { id: "listen_20", name: "金耳朵", desc: "答对 20 道听力题", icon: "headphones", cond: (p) => p.skills.listen.r >= 20 },
    { id: "speak_80", name: "金嗓子", desc: "5 次口语 ≥ 80 分", icon: "mic", cond: (p) => p.skills.speak.scores.filter((s) => s >= 80).length >= 5 },
    { id: "streak_3", name: "三日之约", desc: "连续学习 3 天", icon: "flame", cond: (p) => streakOf(p) >= 3 },
    { id: "streak_7", name: "七日不辍", desc: "连续学习 7 天", icon: "flame", cond: (p) => streakOf(p) >= 7 },
    { id: "streak_30", name: "卅日成钢", desc: "连续学习 30 天", icon: "crown", cond: (p) => streakOf(p) >= 30 },
    { id: "tri_lang", name: "三语并进", desc: "三语各完成一课", icon: "globe", cond: (p) => ["en", "ja", "ko"].every((l) => Object.keys(p.lessonsDone).some((k) => k.startsWith(l + "/"))) },
    { id: "xp_1000", name: "千点学富", desc: "累计 XP 达到 1000", icon: "bolt", cond: (p) => p.xp >= 1000 },
    { id: "social_1", name: "社区新星", desc: "发布第一条学习动态", icon: "message", cond: (p) => (p.communityPosts || 0) >= 1 },
    { id: "social_5", name: "以文会友", desc: "互动（发帖/评论）5 次", icon: "heart", cond: (p) => (p.communityPosts || 0) + (p.communityComments || 0) >= 5 }
  ];

  function checkBadges(uid, silent) {
    const p = pro(uid); if (!p) return [];
    const newly = [];
    BADGES.forEach((b) => {
      if (!p.badges[b.id] && b.cond(p)) {
        p.badges[b.id] = today();
        newly.push(b);
      }
    });
    persist(uid);
    return newly;
  }

  /* ---------- 单词 SRS ---------- */
  function learnWord(uid, lang, w) {
    const p = pro(uid); if (!p) return;
    const k = wordKey(lang, w);
    if (!p.words[k]) p.words[k] = { box: 0, nextDue: today(), first: Date.now(), last: Date.now() };
    persist(uid);
  }
  function reviewWord(uid, lang, w, grade) { // grade: 0 忘记 / 1 模糊 / 2 记得
    const p = pro(uid); if (!p) return 0;
    const k = wordKey(lang, w);
    const rec = p.words[k] || { box: 0, nextDue: today(), first: Date.now() };
    if (grade === 2) rec.box = Math.min(5, rec.box + 1);
    else if (grade === 1) rec.box = Math.max(1, rec.box);
    else rec.box = 0;
    rec.nextDue = iso(Date.now() + BOX_INTERVALS[rec.box] * DAY);
    rec.last = Date.now();
    p.words[k] = rec;
    persist(uid);
    return grade; // 调用方据此记录正误
  }
  function dueWords(uid, lang) {
    const p = pro(uid); if (!p) return [];
    const t = today();
    return Object.entries(p.words)
      .filter(([k, r]) => k.startsWith(lang + "｜") && r.nextDue <= t)
      .map(([k]) => k.split("｜")[1]);
  }
  function wordCounts(uid, lang) {
    const p = pro(uid); if (!p) return { total: 0, mastered: 0 };
    let total = 0, mastered = 0;
    Object.keys(p.words).forEach((k) => {
      if (!lang || k.startsWith(lang + "｜")) { total++; if (p.words[k].box >= 4) mastered++; }
    });
    return { total, mastered };
  }

  /* ---------- 课程与单元 ---------- */
  const allLangs = () => [window.LV_DATA_EN, window.LV_DATA_JA, window.LV_DATA_KO];
  function findUnit(lang, levelId, unitId) {
    const L = allLangs().find((l) => l.code === lang); if (!L) return null;
    const lv = L.levels.find((x) => x.id === levelId); if (!lv) return null;
    const u = lv.units.find((x) => x.id === unitId);
    return u ? { lang: L, level: lv, unit: u } : null;
  }
  function courseProgress(uid, lang) {
    const p = pro(uid); if (!p) return { done: 0, total: 0, pct: 0 };
    const L = allLangs().find((l) => l.code === lang);
    const total = L.levels.reduce((a, lv) => a + lv.units.length, 0);
    let done = 0;
    L.levels.forEach((lv) => lv.units.forEach((u) => { if (p.lessonsDone[lang + "/" + lv.id + "/" + u.id]) done++; }));
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }
  function nextLesson(uid) {
    const p = pro(uid); if (!p) return null;
    const order = [p.targetLang, ...["en", "ja", "ko"].filter((x) => x !== p.targetLang)];
    for (const lc of order) {
      const L = allLangs().find((l) => l.code === lc);
      for (const lv of L.levels) for (const u of lv.units) {
        if (!p.lessonsDone[lc + "/" + lv.id + "/" + u.id]) return { lang: L, level: lv, unit: u, key: lc + "/" + lv.id + "/" + u.id };
      }
    }
    return null;
  }
  function completeLesson(uid, lang, levelId, unitId, score) {
    const p = pro(uid); if (!p) return null;
    const key = lang + "/" + levelId + "/" + unitId;
    const first = !p.lessonsDone[key];
    p.lessonsDone[key] = { score: Math.max(score, (p.lessonsDone[key] || { score: 0 }).score), at: Date.now() };
    (findUnit(lang, levelId, unitId).unit.vocab || []).forEach((v) => learnWord(uid, lang, v.w));
    persist(uid);
    return first;
  }

  /* ---------- 个性化推荐 ---------- */
  function dailyPath(uid) {
    const p = pro(uid); if (!p) return [];
    const out = [];
    const nl = nextLesson(uid);
    if (nl) {
      out.push({
        type: "lesson", ico: "book", color: nl.lang.color, langCode: nl.lang.code,
        title: "继续 · " + nl.lang.name + " " + nl.level.name.split(" ·")[0] + " " + nl.unit.title.split(" ·")[0],
        why: "你正在 " + nl.lang.name + " 的分级路径上，这是下一单元",
        go: "#/lesson/" + [nl.lang.code, nl.level.id, nl.unit.id].join("/")
      });
    }
    const acc = skillAccuracy(p);
    const names = { vocab: "单词记忆", grammar: "语法练习", listen: "听力训练", speak: "口语跟读" };
    let weakest = null, worst = 101;
    ["vocab", "grammar", "listen", "speak"].forEach((s) => {
      const a = acc[s];
      const n = s === "speak" ? p.skills.speak.scores.length : p.skills[s].r + p.skills[s].w;
      if (a != null && n >= 6 && a < worst) { worst = a; weakest = s; }
    });
    if (weakest) {
      const map = { vocab: "en", grammar: "en", listen: "en", speak: "en" };
      out.push({
        type: "weak", ico: weakest === "speak" ? "mic" : (weakest === "listen" ? "headphones" : (weakest === "grammar" ? "pencil" : "cards")),
        color: "#B23A2B", title: "强化 · " + names[weakest],
        why: "该项正确率 " + acc[weakest] + "%，是当前最薄弱的技能",
        go: "#/practice/" + weakest + "?lang=" + (p.targetLang || "en")
      });
    }
    const due = dueWords(uid, p.targetLang || "en").length;
    const wc = wordCounts(uid, p.targetLang || "en").total;
    if (wc > 0) {
      out.push({
        type: "review", ico: "cards", color: "#B8860B", langCode: p.targetLang || "en",
        title: "复习 · " + (due > 0 ? due + " 个单词到期" : "单词记忆巩固"),
        why: due > 0 ? "按记忆曲线，今天有 " + due + " 个词需要复习" : "每天复习可以延长记忆留存",
        go: "#/practice/vocab?lang=" + (p.targetLang || "en")
      });
    }
    return out;
  }

  /* ---------- 社区 ---------- */
  const SEED_USERS = [
    { id: "u_peach", name: "桃子Peach", hue: 328, xp: 4210, streak: 21, langs: "日语" },
    { id: "u_taro", name: "山田太郎", hue: 200, xp: 3860, streak: 14, langs: "汉语" },
    { id: "u_cui", name: "崔智秀", hue: 150, xp: 3420, streak: 33, langs: "英语" },
    { id: "u_lei", name: "李雷雷", hue: 40, xp: 2980, streak: 9, langs: "日语" },
    { id: "u_mei", name: "Han Mei", hue: 260, xp: 2450, streak: 7, langs: "韩语" },
    { id: "u_marco", name: "Marco", hue: 15, xp: 1980, streak: 12, langs: "汉语" },
    { id: "u_lily", name: "小百合", hue: 300, xp: 1540, streak: 5, langs: "英语" },
    { id: "u_ali", name: "阿依古丽", hue: 120, xp: 1120, streak: 6, langs: "韩语" },
    { id: "u_verba", name: "Verba", hue: 220, xp: 860, streak: 3, langs: "三语" },
    { id: "u_kai", name: "阿凯同学", hue: 55, xp: 620, streak: 2, langs: "英语" },
    { id: "u_shan", name: "山月", hue: 190, xp: 430, streak: 4, langs: "日语" },
    { id: "u_momo", name: "陌上花", hue: 350, xp: 210, streak: 1, langs: "韩语" }
  ];

  function seedCommunity(db) {
    const h = 3600000;
    const mk = (uid, name, hue, ago, text, extra) => ({
      id: "p" + Math.random().toString(36).slice(2, 9), uid, name, hue,
      at: Date.now() - ago * h, text, likes: [], comments: [], ...extra
    });
    const posts = [
      mk("u_peach", "桃子Peach", 328, 2, "第 21 天打卡！今天终于把 N4 的て形一口气理顺了，还发现「〜てください」在便利店买东西时真的能张口就用。沉浸式学习最大的变化是：不再先想中文再翻译了。", { checkin: { streak: 21, words: 412, lang: "日语" } }),
      mk("u_taro", "山田太郎", 200, 5, "Red Face Challenge：今天在课上第一次用汉语做自我介绍，说「我是山田，请多关照」，老师夸我声调很稳。中文的四声果然是要肌肉记忆的。", { likes: ["u_cui", "u_lili"], comments: [{ uid: "u_cui", name: "崔智秀", hue: 150, text: "太棒了！声调确实是难关。" }] }),
      mk("u_cui", "崔智秀", 150, 9, "听力训练小心得：先用 0.8 倍速听懂大意，再常速盲听两遍，最后跟读。三周下来我能听懂英语播客 60% 了。", { likes: ["u_lei", "u_mei", "u_marco"] }),
      mk("u_lei", "李雷雷", 40, 14, "被日语「〜たり〜たりします」背到头秃，结果今天写了篇小日记描述周末，全用上了！输出才是最好的记忆。", { checkin: { streak: 9, words: 120, lang: "日语" } }),
      mk("u_mei", "Han Mei", 260, 20, "韩语收音终于不再吞音了……秘诀居然是每天跟读 10 分钟《请你多关照》那句台词。口语跟读打分从 61 到 87，泪目。", { likes: ["u_ali", "u_peach"], comments: [{ uid: "u_ali", name: "阿依古丽", hue: 120, text: "求台词链接！" }] }),
      mk("u_marco", "Marco", 15, 26, "I've been learning Chinese for 100 days. 今天通过了 B1 第一单元的口语测评，感觉自己终于「登堂入室」了（用成语！）。", { likes: ["u_cui", "u_taro", "u_shan"] }),
      mk("u_lily", "小百合", 300, 33, "成就墙集齐了「三日之约」，虽然只是连续三天 15 分钟，但比起从前「买课如山倒，学课如抽丝」，已经是大进步。", {}),
      mk("u_shan", "山月", 190, 40, "分享一个背单词的笨办法：睡前复习今天 SRS 到期的词，早上醒来再快速过一遍。两周后 16 天盒里的词基本不忘了。", { likes: ["u_momo", "u_lei"] })
    ];
    db.posts = posts;
  }

  function communityPosts() {
    if (!_db.posts) { seedCommunity(_db); save(DB_KEY, _db); }
    return _db.posts;
  }
  function addPost(uid, user, text, checkin) {
    communityPosts();
    const p = pro(uid);
    if (p) { p.communityPosts = (p.communityPosts || 0) + 1; persist(uid); }
    _db.posts.unshift({ id: "p" + Math.random().toString(36).slice(2, 9), uid, name: user.name, hue: user.hue, at: Date.now(), text, likes: [], comments: [], checkin: checkin || null });
    save(DB_KEY, _db);
  }
  function toggleLike(pid, uid) {
    const post = communityPosts().find((x) => x.id === pid); if (!post) return;
    const i = post.likes.indexOf(uid);
    i >= 0 ? post.likes.splice(i, 1) : post.likes.push(uid);
    save(DB_KEY, _db);
  }
  function addComment(pid, uid, user, text) {
    const post = communityPosts().find((x) => x.id === pid); if (!post) return;
    post.comments.push({ uid, name: user.name, hue: user.hue, at: Date.now(), text });
    const p = pro(uid); if (p) { p.communityComments = (p.communityComments || 0) + 1; persist(uid); }
    save(DB_KEY, _db);
  }

  function leaderboard(uid, user) {
    const rows = SEED_USERS.map((s) => ({ ...s, me: false }));
    const p = uid ? pro(uid) : null;
    rows.push({ id: uid || "me", name: user ? user.name : "我", hue: user ? user.hue : 40, xp: p ? p.xp : 0, streak: p ? streakOf(p) : 0, langs: p ? "学习中" : "", me: true });
    rows.sort((a, b) => b.xp - a.xp);
    return rows.map((r, i) => ({ ...r, rank: i + 1 }));
  }

  /* ---------- 演示账号（首次运行播种） ---------- */
  function ensureDemo(db) {
    if (db.users.demo) return;
    const now = Date.now();
    db.users.demo = { id: "demo", name: "语小界", email: "demo@yuyu.app", pass: "demo123", hue: 42, createdAt: now };
    const dp = freshProgress();
    dp.onboarded = true; dp.targetLang = "ja"; dp.dailyGoal = 40; dp.xp = 860;
    // 活跃日：过去 9 天里 8 天活跃（昨天为止，今天由用户亲自点亮）
    const days = [];
    for (let i = 1; i <= 9; i++) { if (i !== 5) days.push(iso(now - i * DAY)); }
    dp.activeDays = days;
    dp.xpByDay = {}; days.forEach((d, i) => { dp.xpByDay[d] = 30 + ((i * 37) % 70); });
    dp.skills = { vocab: { r: 46, w: 12 }, grammar: { r: 25, w: 7 }, listen: { r: 14, w: 9 }, speak: { scores: [66, 74, 81, 70, 88] } };
    dp.lessonsDone = {
      "ja/n5/u1": { score: 92, at: now - 8 * DAY },
      "ja/n5/u2": { score: 78, at: now - 6 * DAY },
      "en/a1/u1": { score: 88, at: now - 4 * DAY }
    };
    const jaWords = ["こんにちは", "ありがとう", "さようなら", "はじめまして", "お名前", "先生", "学生", "よろしく", "今", "何時", "今日", "明日", "毎日", "朝", "働く", "忙しい"];
    const enWords = ["hello", "name", "morning", "nice", "meet", "teacher", "student", "goodbye", "breakfast", "lunch"];
    jaWords.forEach((w, i) => { dp.words["ja｜" + w] = { box: (i % 5) + 1, nextDue: iso(now + (((i % 3) - 1) * DAY)), first: now - 8 * DAY, last: now - DAY }; });
    enWords.forEach((w, i) => { dp.words["en｜" + w] = { box: (i % 4) + 1, nextDue: iso(now + (i % 2) * DAY), first: now - 4 * DAY, last: now - DAY }; });
    dp.badges = { first_lesson: iso(now - 8 * DAY), vocab_20: iso(now - 6 * DAY), streak_3: iso(now - 6 * DAY), grammar_20: iso(now - 3 * DAY), social_1: iso(now - 2 * DAY) };
    dp.communityPosts = 2;
    dp.history = [
      { t: now - DAY, ico: "cards", text: "复习了 8 个日语单词" },
      { t: now - 2 * DAY, ico: "mic", text: "口语跟读「はじめまして」获得 88 分" },
      { t: now - 3 * DAY, ico: "pencil", text: "完成语法练习 10 题，正确率 70%" },
      { t: now - 4 * DAY, ico: "book", text: "完成课程「初次见面 · Greetings」" }
    ];
    save(PRO_KEY + "demo", dp);
  }

  /* ---------- 认证 ---------- */
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
  function register(name, email, pass) {
    email = (email || "").trim().toLowerCase();
    if (!name || name.length < 2) return { err: "昵称至少 2 个字符" };
    if (!validEmail(email)) return { err: "邮箱格式不正确" };
    if ((pass || "").length < 6) return { err: "密码至少 6 位" };
    if (Object.values(_db.users).some((u) => u.email === email)) return { err: "该邮箱已被注册" };
    const id = "u" + Date.now().toString(36);
    _db.users[id] = { id, name, email, pass, hue: hueOf(name + email), createdAt: Date.now() };
    save(DB_KEY, _db);
    save(SESSION_KEY, id);
    return { ok: true, uid: id };
  }
  function login(email, pass) {
    email = (email || "").trim().toLowerCase();
    const u = Object.values(_db.users).find((x) => x.email === email);
    if (!u || u.pass !== pass) return { err: "邮箱或密码不正确" };
    save(SESSION_KEY, u.id);
    return { ok: true, uid: u.id };
  }
  function loginDemo() { save(SESSION_KEY, "demo"); return { ok: true, uid: "demo" }; }
  function logout() { localStorage.removeItem(SESSION_KEY); }
  const me = () => { const id = load(SESSION_KEY, null); return id && _db.users[id] ? _db.users[id] : null; };

  if (!_db.seedDone) { ensureDemo(_db); _db.seedDone = true; save(DB_KEY, _db); }

  /* ---------- 导出 ---------- */
  window.Store = {
    register, login, loginDemo, logout, me, pro, persist,
    RANKS, rankOf, BADGES,
    addXP, streakOf, skillAccuracy, recordAnswer, recordSpeak,
    learnWord, reviewWord, dueWords, wordCounts,
    allLangs, findUnit, courseProgress, nextLesson, completeLesson,
    dailyPath, checkBadges,
    communityPosts, addPost, toggleLike, addComment, leaderboard,
    SEED_USERS, hueOf, esc, today, iso, freshProgress
  };
})();
