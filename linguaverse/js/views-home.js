/* ============================================================
   首页 · 今日学习 / 个性化路径推荐 / 数据速览 / 模块入口
   ============================================================ */

(function () {

  const U = window.UI, S = window.Store;
  window.V = window.V || {};

  const PATH_ICO = { lesson: "book", weak: "pencil", review: "cards" };

  function ringHTML(pct, size, stroke, label, sub) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.min(pct, 100) / 100);
    return `<div class="ring" style="width:${size}px;height:${size}px">
      <svg width="${size}" height="${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--paper-deep)" stroke-width="${stroke}"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--ember)" stroke-width="${stroke}"
          stroke-dasharray="${c}" stroke-dashoffset="${off}" stroke-linecap="round"/>
      </svg>
      <div class="ring-val"><b>${label}</b><span>${sub}</span></div>
    </div>`;
  }

  V.home = function () {
    const root = U.qs("#view-root");
    const user = S.me(); if (!user) return U.Router.go("#/");
    const uid = user.id, p = S.pro(uid);
    const L = U.langData(p.targetLang || "en");
    const h = new Date().getHours();
    const hello = L.code === "ja" ? (h < 12 ? "おはよう" : h < 18 ? "こんにちは" : "こんばんは") : L.code === "ko" ? (h < 12 ? "좋은 아침" : h < 18 ? "안녕하세요" : "좋은 저녁") : (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
    const streak = S.streakOf(p);
    const todayXP = p.xpByDay[S.today()] || 0;
    const goal = p.dailyGoal || 40;
    const wc = S.wordCounts(uid);
    const lessons = Object.keys(p.lessonsDone).length;
    const rank = S.rankOf(p.xp);
    const path = S.dailyPath(uid);
    const nextL = S.nextLesson(uid);
    const now = new Date();
    const dateStr = `${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日 · 星期${"日一二三四五六"[now.getDay()]}`;
    const cp = S.courseProgress(uid, L.code);

    const pathIcons = { lesson: "book", weak: "spark", review: "cards", speak: "mic", listen: "headphones" };

    root.innerHTML = `
      <div class="view">
        <div class="view-inner">
          <section class="home-hero">
            <div class="card greet-card reveal" style="--lang:${L.color}">
              <div class="kicker" style="color:${L.color}">Today · ${dateStr}</div>
              <h2>${hello}，${U.esc(user.name)}<em>！</em></h2>
              <p class="greet-sub">目标语言 <b>${L.name}</b> · 当前称号 <b>${rank.title}</b>${rank.next ? `（距「${rank.next.title}」还差 ${rank.next.xp - p.xp} XP）` : " · 已至顶阶"}</p>

              <div class="row" style="margin-top:18px;gap:24px;flex-wrap:wrap">
                ${ringHTML(Math.min(100, Math.round(todayXP / goal * 100)), 118, 10, todayXP, "今日 XP / 目标 " + goal)}
                <div style="flex:1;min-width:200px">
                  <div class="row" style="gap:10px;margin-bottom:10px">
                    <span class="tag accent" style="--lang:var(--ember)">${U.ico("flame")} 连续 ${streak} 天</span>
                    <span class="tag">${L.stamp} ${L.name} · ${L.levels[0].name.split(" ·")[0]}路径</span>
                  </div>
                  ${nextL ? `
                    <button class="btn btn-lang" id="continue-btn" style="--lang:${L.color}">
                      ${U.ico("play")} 继续：${U.esc(nextL.unit.title.split(" ·")[0])}
                    </button>
                    <p class="small muted" style="margin-top:9px">今日还差 <b>${Math.max(0, goal - todayXP)} XP</b> 达成目标，一节课刚好。</p>
                  ` : `<p class="small muted">三门语言全部课程已完成，去「练习」巩固吧！</p>`}
                </div>
              </div>
            </div>

            <div class="card path-card reveal d2" style="--lang:${L.color}">
              <div class="row between">
                <div>
                  <div class="kicker" style="color:${L.color}">Personalized · 个性化学习路径</div>
                  <h2 style="font-family:var(--font-display);font-size:1.35rem;font-weight:600">今日推荐</h2>
                </div>
                ${U.ico("spark", "")}
              </div>
              <p class="small muted" style="margin:4px 0 2px">依据你的课程进度、技能薄弱项与单词记忆曲线实时生成</p>
              <div class="path-list">
                ${path.length ? path.map((it, i) => `
                  <a class="path-item reveal d${i + 2}" style="--c:${it.color}" href="${it.go}">
                    <span class="pico">${U.ico(pathIcons[it.type] || "spark")}</span>
                    <span style="flex:1">
                      <b>${U.esc(it.title)}</b>
                      <div class="why">${U.esc(it.why)}</div>
                    </span>
                    <span class="go">${U.ico("right")}</span>
                  </a>`).join("") : `<div class="empty">暂时没有推荐，先去完成一节课吧</div>`}
              </div>
            </div>
          </section>

          <section class="stat-strip">
            <div class="card stat-card reveal d1"><div class="num">${streak}<span class="unit"> 天</span></div><div class="lbl">连续打卡</div></div>
            <div class="card stat-card reveal d2"><div class="num">${p.xp}<span class="unit"> XP</span></div><div class="lbl">经验总量</div></div>
            <div class="card stat-card reveal d3"><div class="num">${wc.total}<span class="unit"> 词</span></div><div class="lbl">已学单词（掌握 ${wc.mastered}）</div></div>
            <div class="card stat-card reveal d4"><div class="num">${lessons}<span class="unit"> 课</span></div><div class="lbl">完成课时</div></div>
          </section>

          <div class="page-head" style="margin-top:8px">
            <div class="kicker">Modules · 互动学习模块</div>
            <h1 style="font-size:1.5rem">随时进入沉浸练习</h1>
          </div>
          <section class="module-grid">
            ${[
              { t: "vocab", name: "单词记忆", d: "SRS 记忆曲线复习，永不忘词", c: "#B8860B" },
              { t: "grammar", name: "语法练习", d: "语法点专项闯关，即时讲解", c: "#1F3D8C" },
              { t: "listen", name: "听力训练", d: "情景对话听辨 + 听音选义", c: "#2F7D6E" },
              { t: "speak", name: "口语跟读", d: "语音识别打分，练地道发音", c: "#C63C1D" }
            ].map((m, i) => `
              <div class="card module-card hoverable reveal d${i + 1}" style="--c:${m.c}" data-mod="${m.t}">
                <div class="mico">${U.ico(m.t === "vocab" ? "cards" : m.t === "grammar" ? "pencil" : m.t === "listen" ? "headphones" : "mic")}</div>
                <b>${m.name}</b>
                <div class="d">${m.d}</div>
              </div>`).join("")}
          </section>

          <div class="card card-pad reveal" style="margin-top:20px">
            <div class="row between" style="margin-bottom:12px">
              <div>
                <div class="kicker">Progress · ${L.name}课程</div>
                <b style="font-family:var(--font-display);font-size:1.15rem">${cp.done} / ${cp.total} 单元 · ${cp.pct}%</b>
              </div>
              <a class="btn btn-ghost btn-sm" href="#/courses">${U.ico("right")} 全部课程</a>
            </div>
            <div class="progress"><i style="width:${cp.pct}%;--lang:${L.color}"></i></div>
            <div class="row" style="margin-top:16px;gap:22px;flex-wrap:wrap">
              ${["en", "ja", "ko"].map((c) => {
                const LL = U.langData(c), cprog = S.courseProgress(uid, c);
                return `<div style="flex:1;min-width:150px">
                  <a href="#/courses?lang=${c}" class="row" style="gap:8px;margin-bottom:7px;color:inherit;text-decoration:none">
                    <span class="stamp small" style="--lang:${LL.color};color:${LL.color};border-color:${LL.color}">${LL.stamp}</span>
                    <b class="small">${LL.name}</b><span class="small muted">${cprog.done}/${cprog.total}</span>
                  </a>
                  <div class="progress thin"><i style="width:${cprog.pct}%;--lang:${LL.color};background:${LL.color}"></i></div>
                </div>`;
              }).join("")}
            </div>
          </div>

        </div>
      </div>`;

    const cont = U.qs("#continue-btn", root);
    if (cont && nextL) cont.addEventListener("click", () => U.Router.go("#/lesson/" + [nextL.lang.code, nextL.level.id, nextL.unit.id].join("/")));
    U.qsa(".module-card", root).forEach((m) => m.addEventListener("click", () => U.Router.go("#/practice/" + m.dataset.mod + "?lang=" + (p.targetLang || "en"))));
  };
})();
