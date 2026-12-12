/* ============================================================
   练习模块视图 · 单词记忆(SRS) / 语法练习 / 听力训练 / 口语跟读
   俯瞰页 #/practice ｜ 单模块 #/practice/:type?lang=xx
   ============================================================ */

(function () {

  const U = window.UI, S = window.Store;
  window.V = window.V || {};

  const MODULES = {
    vocab: { name: "单词记忆", ico: "cards", c: "#B8860B", d: "基于 SRS 记忆曲线的间隔复习：到期单词优先，新词补位。翻卡自测「忘记 / 模糊 / 记得」，记得越牢，再见间隔越长。" },
    grammar: { name: "语法练习", ico: "pencil", c: "#1F3D8C", d: "从全部课程抽取语法题闯关作答，答错即时讲解，专攻薄弱语法点。" },
    listen: { name: "听力训练", ico: "headphones", c: "#2F7D6E", d: "情景对话听辨 + 听音选义双模式：先听后答，磨出真耳朵。" },
    speak: { name: "口语跟读", ico: "mic", c: "#C63C1D", d: "播放示范 → 朗读 → 语音识别打分。逐句打磨发音、节奏与语调。" }
  };

  function shuffled(a) { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[x[i], x[j]] = [x[j], x[i]]; } return x; }

  function poolOf(lang) {
    const L = U.langData(lang);
    const words = [], drills = [], listens = [], speaks = [];
    L.levels.forEach((lv) => lv.units.forEach((u) => {
      u.vocab.forEach((v) => words.push(v));
      u.grammar.forEach((gm) => gm.drills.forEach((d) => drills.push({ ...d, from: gm.title })));
      listens.push(u.listening);
      speaks.push(...u.speaking);
    }));
    return { L, words, drills, listens, speaks };
  }

  /* ============ 模块俯瞰页 ============ */
  V.practiceHub = function () {
    const root = U.qs("#view-root");
    const user = S.me(); if (!user) return U.Router.go("#/");
    const p = S.pro(user.id);
    const due = S.dueWords(user.id, p.targetLang || "en").length;

    root.innerHTML = `
      <div class="view"><div class="view-inner">
        <div class="page-head">
          <div class="kicker">Practice · 互动学习模块</div>
          <h1>四大练习场</h1>
          <p class="page-sub">针对四项语言技能的沉浸式练习，全部数据汇入技能雷达与个性化推荐引擎。</p>
        </div>
        <section class="module-grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">
          ${Object.entries(MODULES).map(([t, m], i) => `
            <a class="card module-card hoverable reveal d${i + 1}" style="--c:${m.c};text-decoration:none;color:inherit" href="#/practice/${t}?lang=${p.targetLang || "en"}">
              <div class="mico">${U.ico(m.ico)}</div>
              <b>${m.name}</b>
              <div class="d">${m.d}</div>
              ${t === "vocab" && due ? `<div class="tag accent" style="--lang:var(--gold);color:var(--gold);margin-top:10px;display:inline-block">${U.ico("flame")} ${due} 个单词今日到期</div>` : ""}
            </a>`).join("")}
        </section>
      </div></div>`;
  };

  /* ============ 单模块 ============ */
  V.practice = function ({ params, query }) {
    const root = U.qs("#view-root");
    const user = S.me(); if (!user) return U.Router.go("#/");
    const uid = user.id, p = S.pro(uid);
    const type = params.type;
    if (!MODULES[type]) return U.Router.go("#/practice");
    const mod = MODULES[type];
    const code = ["en", "ja", "ko"].includes(query.lang) ? query.lang : (p.targetLang || "en");
    const L = U.langData(code);
    const chips = ["en", "ja", "ko"].map((c) => {
      const LL = U.langData(c);
      return `<a class="chip ${c === code ? "active" : ""}" style="--lang:${LL.color}" href="#/practice/${type}?lang=${c}"><span class="dot"></span>${LL.name}</a>`;
    }).join("");

    root.innerHTML = `
      <div class="view"><div class="view-inner" style="max-width:760px">
        <div class="page-head">
          <div class="kicker" style="color:${mod.c}">Practice · ${mod.name}</div>
          <h1>${L.stamp} ${L.name} · ${mod.name}</h1>
          <div class="lang-tabs" style="margin:14px 0 0">${chips}</div>
        </div>
        <div class="card lesson-stage" id="stage" style="--lang:${L.color}"></div>
      </div></div>`;

    const stage = U.qs("#stage", root);

    if (type === "vocab") runVocab();
    else if (type === "grammar") runGrammar();
    else if (type === "listen") runListen();
    else runSpeak();

    /* ---------- 单词记忆（SRS） ---------- */
    function runVocab() {
      const pool = poolOf(code);
      const dueSet = new Set(S.dueWords(uid, code));
      const learned = new Set(Object.keys(p.words).filter((k) => k.startsWith(code + "｜")).map((k) => k.split("｜")[1]));
      const due = pool.words.filter((w) => dueSet.has(w.w));
      const fresh = pool.words.filter((w) => !learned.has(w.w));
      let queue = [...due, ...shuffled(fresh)].slice(0, 10);

      if (!queue.length) {
        stage.innerHTML = `<div class="stage-in" style="text-align:center;padding:30px 10px">
          <span class="stamp big" style="color:${L.color};border-color:${L.color};margin-bottom:16px">${L.stamp}</span>
          <h2 class="stage-title">今日复习清零！</h2>
          <p class="muted">${L.name}的全部单词暂无到期项，去课程解锁更多新词吧。</p>
          <a class="btn btn-lang" style="--lang:${L.color}" href="#/courses?lang=${code}">${U.ico("book")} 去学新单元</a>
        </div>`;
        return;
      }

      let idx = 0, right = 0;
      const total = queue.length;

      function card() {
        const v = queue[idx];
        stage.innerHTML = `<div class="stage-in">
          <div class="stage-kicker">${U.ico("cards")} SRS 复习 · ${idx + 1} / ${total}${dueSet.has(v.w) ? " · 到期复习" : " · 新词"}</div>
          <h2 class="stage-title">你还记得它吗？</h2>
          <div class="flash-wrap">
            <div class="flash" id="flash" style="--lang:${L.color}">
              <div class="flash-face">
                <span class="tag flash-pos">${v.pos}</span>
                <div class="flash-word">${U.esc(v.w)}</div>
                <div class="flash-roma">${U.esc(v.roma || "")}</div>
                <span class="flash-tap">点击翻面 →</span>
              </div>
              <div class="flash-face back">
                <div class="flash-zh">${U.esc(v.zh)}</div>
                <div class="ex">“${U.esc(v.ex)}”</div>
                <div class="zh">${U.esc(v.exZh)}</div>
              </div>
            </div>
          </div>
          <div class="srs-btns" id="srs-btns" style="visibility:hidden">
            <button class="btn again" data-g="0"><b>忘记</b><small>回到起点</small></button>
            <button class="btn" data-g="1"><b>模糊</b><small>短期再见</small></button>
            <button class="btn good" data-g="2"><b>记得</b><small>+2 XP</small></button>
          </div>
        </div>`;
        const flash = U.qs("#flash", stage);
        flash.addEventListener("click", () => {
          flash.classList.toggle("flipped");
          U.qs("#srs-btns", stage).style.visibility = "visible";
          if (code === "en") U.TTS.speak(v.w, L.ttsLang, 0.85).catch(() => {});
        });
        U.qsa("#srs-btns .btn", stage).forEach((b) => b.addEventListener("click", () => {
          const grade = +b.dataset.g;
          S.reviewWord(uid, code, v.w, grade);
          S.recordAnswer(uid, "vocab", grade === 2);
          S.addXP(uid, 2, null, "cards");
          if (grade === 2) right++;
          idx++;
          idx >= total ? result() : card();
        }));
      }

      function result() {
        const acc = Math.round((right / total) * 100);
        const newly = S.checkBadges(uid);
        stage.innerHTML = `<div class="stage-in" style="text-align:center">
          <span class="stamp seal big" style="color:${L.color};border-color:${L.color}">${L.stamp}</span>
          <h2 class="stage-title">记忆巩固完成</h2>
          <div class="row" style="justify-content:center;gap:28px;margin:14px 0 22px">
            <div><b class="score-num">${acc}%</b><div class="small muted">回忆正确率</div></div>
            <div><b class="score-num">${total}</b><div class="small muted">复习词数</div></div>
            <div><b class="score-num" style="color:var(--gold)">+${total * 2}</b><div class="small muted">获得 XP</div></div>
          </div>
          <p class="muted small">「记得」的单词已按记忆曲线延后；「忘记/模糊」的词会尽快回来。</p>
          <div class="row" style="justify-content:center;flex-wrap:wrap">
            <button class="btn btn-lang" id="again" style="--lang:${L.color}">再来一组</button>
            <a class="btn btn-ghost" href="#/practice">返回练习场</a>
            <a class="btn btn-ghost" href="#/community">去社区打卡</a>
          </div>
        </div>`;
        U.confetti(acc >= 80 ? 26 : 12);
        newly.forEach((b, i) => setTimeout(() => U.toast("解锁成就：「" + b.name + "」", "trophy"), 600 + i * 700));
        U.qs("#again", stage).addEventListener("click", () => V.practice({ params: { type }, query: { lang: code } }));
      }
      card();
    }

    /* ---------- 语法练习 ---------- */
    function runGrammar() {
      const pool = shuffled(poolOf(code).drills).slice(0, 8);
      let idx = 0, right = 0;
      function q() {
        const d = pool[idx];
        stage.innerHTML = `<div class="stage-in">
          <div class="stage-kicker">${U.ico("pencil")} 语法闯关 · ${idx + 1} / ${pool.length}</div>
          <div class="tag accent" style="--lang:${L.color};color:${L.color};border-color:${L.color};margin-bottom:10px">来自：${U.esc(d.from || "课程")}</div>
          <p style="font-weight:650;font-size:1.06rem;margin-bottom:14px">${U.esc(d.q)}</p>
          <div id="opts">${d.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="key">${"ABCD"[i]}</span><span>${U.esc(o)}</span></button>`).join("")}</div>
          <div class="q-feedback" id="fb"></div>
          <div id="nx"></div>
        </div>`;
        U.qsa(".opt", stage).forEach((btn) => btn.addEventListener("click", () => {
          if (stage.dataset.done) return;
          stage.dataset.done = "1";
          const pick = +btn.dataset.i, ok = pick === d.ans;
          if (ok) right++;
          S.recordAnswer(uid, "grammar", ok);
          S.addXP(uid, ok ? 5 : 1, null, "pencil");
          U.qsa(".opt", stage).forEach((b, i) => {
            b.disabled = true;
            if (i === d.ans) b.classList.add("correct");
            else if (i === pick) b.classList.add("wrong");
          });
          U.qs("#fb", stage).innerHTML = `<div class="fb ${ok ? "ok" : "no"}">${U.ico(ok ? "check" : "x")}<span>${ok ? "答对了！+5 XP " : ""}${U.esc(d.note || "")}</span></div>`;
          U.qs("#nx", stage).innerHTML = `<button class="btn btn-lang" style="--lang:${L.color}">${idx + 1 < pool.length ? "下一题" : "查看成绩"} ${U.ico("right")}</button>`;
          U.qs("#nx button", stage).addEventListener("click", () => { stage.dataset.done = ""; idx++; idx >= pool.length ? result() : q(); });
        }));
      }
      function result() {
        const acc = Math.round((right / pool.length) * 100);
        const newly = S.checkBadges(uid);
        stage.innerHTML = `<div class="stage-in" style="text-align:center">
          <h2 class="stage-title">${acc >= 80 ? "语法侦探！身体里已长出语感" : acc >= 50 ? "过半通关，错题值得二刷" : "别灰心，语法就是磨出来的"}</h2>
          <div class="row" style="justify-content:center;gap:28px;margin:14px 0 22px">
            <div><b class="score-num">${right} / ${pool.length}</b><div class="small muted">答对题数</div></div>
            <div><b class="score-num">${acc}%</b><div class="small muted">正确率</div></div>
            <div><b class="score-num" style="color:var(--gold)">+${right * 5 + (pool.length - right)}</b><div class="small muted">获得 XP</div></div>
          </div>
          <div class="row" style="justify-content:center;flex-wrap:wrap">
            <button class="btn btn-lang" id="again" style="--lang:${L.color}">再来一组</button>
            <a class="btn btn-ghost" href="#/practice">返回练习场</a>
          </div>
        </div>`;
        if (acc >= 80) U.confetti(24);
        newly.forEach((b, i) => setTimeout(() => U.toast("解锁成就：「" + b.name + "」", "trophy"), 600 + i * 700));
        U.qs("#again", stage).addEventListener("click", () => V.practice({ params: { type }, query: { lang: code } }));
      }
      q();
    }

    /* ---------- 听力训练 ---------- */
    function runListen() {
      const pool = poolOf(code);
      const dial = shuffled(pool.listens)[0];
      const wordQs = shuffled(pool.words).slice(0, 4).map((v) => {
        const opts = shuffled([v.zh, ...shuffled(pool.words.filter((x) => x.zh !== v.zh)).slice(0, 3).map((x) => x.zh)]);
        return { w: v, opts, ans: opts.indexOf(v.zh) };
      });
      const qs = [...wordQs, ...dial.quiz.map((q) => ({ dial: q }))];
      let idx = 0, right = 0;

      function q() {
        const item = qs[idx];
        const isWord = !!item.w;
        stage.innerHTML = `<div class="stage-in">
          <div class="stage-kicker">${U.ico("headphones")} 听力训练 · ${idx + 1} / ${qs.length}${isWord ? " · 听音选义" : " · 对话理解"}</div>
          <h2 class="stage-title">${isWord ? "听发音，选含义" : "听对话，答问题"}</h2>
          ${isWord ? `
            <div class="row" style="margin:6px 0 14px">
              <button class="btn btn-lang" id="play" style="--lang:${L.color}">${U.ico("volume")} 播放发音</button>
            </div>
            <p style="font-weight:650;margin-bottom:14px">这个词是什么意思？</p>
          ` : `
            <div class="row" style="margin:6px 0 14px;flex-wrap:wrap">
              <button class="btn btn-lang" id="play-all" style="--lang:${L.color}">${U.ico("volume")} 播放整段对话</button>
              <button class="btn btn-ghost btn-sm" id="reveal">${U.ico("eye")} 查看原文</button>
            </div>
            <div class="listen-lines" id="lines" style="visibility:hidden;margin-bottom:12px">
              ${dial.lines.map((ln, i) => `<div class="listen-line" data-i="${i}"><span class="spk">${ln.s}</span><div><div class="tx">${U.esc(ln.t)}</div><div class="zh">${U.esc(ln.zh)}</div></div></div>`).join("")}
            </div>
            <p style="font-weight:650;margin-bottom:14px">${U.esc(item.dial.q)}</p>
          `}
          <div id="opts"></div>
          <div class="q-feedback" id="fb"></div>
          <div id="nx"></div>
        </div>`;

        const opts = isWord ? item.opts : item.dial.opts;
        const ans = isWord ? item.ans : item.dial.ans;
        if (isWord) {
          U.qs("#play", stage).addEventListener("click", () => U.TTS.speak(item.w.w, L.ttsLang, 0.8).catch(() => U.toast("暂无可用语音", "volume")));
          U.TTS.speak(item.w.w, L.ttsLang, 0.8).catch(() => {});
        } else {
          const linesEl = U.qs("#lines", stage);
          U.qs("#reveal", stage).addEventListener("click", function () { linesEl.style.visibility = "visible"; this.textContent = "已显示原文"; });
          U.qsa(".listen-line", stage).forEach((row) => row.addEventListener("click", () => {
            U.TTS.speak(dial.lines[+row.dataset.i].t, L.ttsLang, dial.lines[+row.dataset.i].s === "A" ? 1 : 0.9).catch(() => {});
          }));
          U.qs("#play-all", stage).addEventListener("click", async () => {
            if (stage.dataset.playing) return;
            stage.dataset.playing = "1";
            linesEl.style.visibility = "hidden";
            const rows = U.qsa(".listen-line", stage);
            for (let i = 0; i < dial.lines.length; i++) {
              rows.forEach((r) => r.classList.remove("playing")); rows[i].classList.add("playing");
              try { await U.TTS.speak(dial.lines[i].t, L.ttsLang, dial.lines[i].s === "A" ? 1.02 : 0.9); } catch (e) { break; }
            }
            rows.forEach((r) => r.classList.remove("playing"));
            stage.dataset.playing = "";
          });
        }

        U.qs("#opts", stage).innerHTML = opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="key">${"ABCD"[i]}</span><span>${U.esc(o)}</span></button>`);
        U.qsa(".opt", stage).forEach((btn) => btn.addEventListener("click", () => {
          if (stage.dataset.done) return;
          stage.dataset.done = "1";
          const pick = +btn.dataset.i, ok = pick === ans;
          if (ok) right++;
          S.recordAnswer(uid, "listen", ok);
          S.addXP(uid, ok ? 6 : 1, null, "headphones");
          U.qsa(".opt", stage).forEach((b, i) => {
            b.disabled = true;
            if (i === ans) b.classList.add("correct");
            else if (i === pick) b.classList.add("wrong");
          });
          U.qs("#fb", stage).innerHTML = `<div class="fb ${ok ? "ok" : "no"}">${U.ico(ok ? "check" : "x")}<span>${ok ? "耳朵很灵！+6 XP" : "正确答案已标出"}${isWord ? " · 原词：" + U.esc(item.w.w) : ""}</span></div>`;
          U.qs("#nx", stage).innerHTML = `<button class="btn btn-lang" style="--lang:${L.color}">${idx + 1 < qs.length ? "下一题" : "查看成绩"} ${U.ico("right")}</button>`;
          U.qs("#nx button", stage).addEventListener("click", () => { stage.dataset.done = ""; idx++; idx >= qs.length ? result() : q(); });
        }));
      }

      function result() {
        const acc = Math.round((right / qs.length) * 100);
        const newly = S.checkBadges(uid);
        stage.innerHTML = `<div class="stage-in" style="text-align:center">
          <h2 class="stage-title">${acc >= 80 ? "金耳朵认证！" : acc >= 50 ? "再磨一磨，快了" : "多听几遍，耳朵会开窍"}</h2>
          <div class="row" style="justify-content:center;gap:28px;margin:14px 0 22px">
            <div><b class="score-num">${right} / ${qs.length}</b><div class="small muted">答对题数</div></div>
            <div><b class="score-num">${acc}%</b><div class="small muted">正确率</div></div>
          </div>
          <div class="row" style="justify-content:center;flex-wrap:wrap">
            <button class="btn btn-lang" id="again" style="--lang:${L.color}">再来一组</button>
            <a class="btn btn-ghost" href="#/practice">返回练习场</a>
          </div>
        </div>`;
        if (acc >= 80) U.confetti(24);
        newly.forEach((b, i) => setTimeout(() => U.toast("解锁成就：「" + b.name + "」", "trophy"), 600 + i * 700));
        U.qs("#again", stage).addEventListener("click", () => V.practice({ params: { type }, query: { lang: code } }));
      }
      q();
    }

    /* ---------- 口语跟读 ---------- */
    function runSpeak() {
      const pool = shuffled(poolOf(code).speaks).slice(0, 4);
      let idx = 0;
      function line() {
        const sp = pool[idx];
        stage.innerHTML = `<div class="stage-in">
          <div class="stage-kicker">${U.ico("mic")} 口语跟读 · ${idx + 1} / ${pool.length}</div>
          <h2 class="stage-title">模仿示范，大声读出</h2>
          <div class="speak-line">
            <div class="t">${U.esc(sp.t)}</div>
            <div class="zh">${U.esc(sp.zh)}</div>
            <div class="tip">${U.ico("spark")} ${U.esc(sp.tip)}</div>
            <div class="act">
              <button class="btn btn-sm" id="model">${U.ico("volume")} 播放示范</button>
              ${U.ASR.supported ? `<button class="mic-btn" id="mic" title="点击开始朗读"></button>` : `<span class="tag">${U.ico("x")} 本浏览器不支持语音识别，用自评模式</span>`}
            </div>
            <div id="speak-hud"></div>
          </div>
          <div id="nx" style="margin-top:14px"></div>
        </div>`;
        const hud = U.qs("#speak-hud", stage), nx = U.qs("#nx", stage);
        U.qs("#model", stage).addEventListener("click", () => U.TTS.speak(sp.t, L.ttsLang, 0.82).catch(() => U.toast("暂无可用语音", "volume")));

        function done(score, heard) {
          S.recordSpeak(uid, score);
          S.addXP(uid, Math.round(score / 8), null, "mic");
          hud.innerHTML = `
            <div class="score-gauge" style="margin-top:10px">
              <div class="score-num" style="color:${score >= 80 ? "var(--ok)" : score >= 60 ? "var(--gold)" : "var(--danger)"}">${score}</div>
              <div style="flex:1">
                <div class="progress thin"><i style="width:${score}%;background:${score >= 80 ? "var(--ok)" : "var(--gold)"}"></i></div>
                ${heard ? `<div class="heard">听到你说：${U.esc(heard)}</div>` : ""}
                <div class="small muted" style="margin-top:4px">${score >= 85 ? "非常接近示范！" : score >= 70 ? "不错，注意细节" : "多听几遍再试"} · +${Math.round(score / 8)} XP</div>
              </div>
            </div>`;
          if (U.qs("#mic", stage)) U.qs("#mic", stage).disabled = true;
          nx.innerHTML = `<button class="btn btn-lang" style="--lang:${L.color}">${idx + 1 < pool.length ? "下一句" : "查看成绩"} ${U.ico("right")}</button>`;
          U.qs("button", nx).addEventListener("click", () => { idx++; idx >= pool.length ? result() : line(); });
        }

        if (!U.ASR.supported) {
          nx.innerHTML = `<div class="srs-btns">
            <button class="btn again" data-s="45">没读好</button>
            <button class="btn" data-s="70">还可以</button>
            <button class="btn good" data-s="92">读得很好</button></div>`;
          U.qsa("button", nx).forEach((b) => b.addEventListener("click", () => done(+b.dataset.s, "（自评）")));
          return;
        }

        const mic = U.qs("#mic", stage);
        mic.innerHTML = U.ico("mic");
        mic.addEventListener("click", async () => {
          if (mic.classList.contains("rec")) return;
          mic.classList.add("rec");
          hud.innerHTML = `<div class="rec-hud"><span class="rec-bars"><i></i><i></i><i></i><i></i><i></i></span><span class="small">正在聆听，请朗读…</span></div>`;
          let settled = false;
          const fin = (sc, hd) => { if (!settled) { settled = true; done(sc, hd); } };
          try {
            const res = await U.ASR.recognize(L.asrLang, {
              onPartial: (t) => { const s = U.qs(".small", hud); if (s) s.textContent = "听到：" + t; }
            });
            mic.classList.remove("rec");
            if (hud.querySelector(".rec-hud")) hud.innerHTML = "";
            if (!res.transcript) { U.toast("没听清，请再试一次", "mic"); return; }
            fin(U.similarity(sp.t, res.transcript), res.transcript);
          } catch (e) {
            mic.classList.remove("rec");
            if (hud.querySelector(".rec-hud")) hud.innerHTML = "";
            U.toast(e.message || "识别失败", "x");
            if ((e.message || "").includes("权限") || (e.message || "").includes("麦克风")) {
              nx.innerHTML = `<div class="srs-btns">
                <button class="btn again" data-s="45">没读好</button>
                <button class="btn" data-s="70">还可以</button>
                <button class="btn good" data-s="92">读得很好</button></div>`;
              U.qsa("button", nx).forEach((b) => b.addEventListener("click", () => fin(+b.dataset.s, "（自评）")));
            }
          }
        });
      }

      function result() {
        const sp = S.pro(uid).skills.speak.scores.slice(-pool.length);
        const avg = sp.length ? Math.round(sp.reduce((a, b) => a + b, 0) / sp.length) : 0;
        const newly = S.checkBadges(uid);
        stage.innerHTML = `<div class="stage-in" style="text-align:center">
          <h2 class="stage-title">${avg >= 80 ? "金嗓子预备役！" : "开口就是胜利"}</h2>
          <div class="row" style="justify-content:center;gap:28px;margin:14px 0 22px">
            <div><b class="score-num">${avg}</b><div class="small muted">平均分</div></div>
            <div><b class="score-num">${pool.length}</b><div class="small muted">跟读句数</div></div>
          </div>
          <div class="row" style="justify-content:center;flex-wrap:wrap">
            <button class="btn btn-lang" id="again" style="--lang:${L.color}">再来一组</button>
            <a class="btn btn-ghost" href="#/practice">返回练习场</a>
          </div>
        </div>`;
        if (avg >= 80) U.confetti(24);
        newly.forEach((b, i) => setTimeout(() => U.toast("解锁成就：「" + b.name + "」", "trophy"), 600 + i * 700));
        U.qs("#again", stage).addEventListener("click", () => V.practice({ params: { type }, query: { lang: code } }));
      }
      line();
    }
  };
})();
