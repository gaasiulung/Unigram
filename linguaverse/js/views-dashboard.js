/* ============================================================
   数据仪表盘 · 技能雷达 / 连续学习热力图 / 称号阶梯 / 学习轨迹
   ============================================================ */

(function () {

  const U = window.UI, S = window.Store;
  window.V = window.V || {};

  function radarSVG(values, color) {
    const cx = 118, cy = 108, R = 74, N = 4;
    const ang = (i) => -Math.PI / 2 + i * (2 * Math.PI / N);
    const pt = (i, r) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];
    const ring = (k) => pt(0, R * k).map((_, i) => pt(i, R * k).map((x) => x.toFixed(1)).join(",")).join(" ");
    const data = values.map((v) => (v == null ? 0 : Math.min(100, v)));
    const dataPts = data.map((v, i) => pt(i, R * v / 100).map((x) => x.toFixed(1)).join(",")).join(" ");
    const labels = ["词汇", "语法", "听力", "口语"];
    const labelPos = [pt(0, R + 30), pt(1, R + 44), pt(2, R + 30), pt(3, R + 44)];
    return `
      <svg viewBox="0 0 236 216" style="width:236px;height:216px;max-width:100%">
        ${[0.25, 0.5, 0.75, 1].map((k) => `<polygon points="${ring(k)}" fill="${k === 1 ? "rgba(0,0,0,.03)" : "none"}" stroke="var(--line)" stroke-width="1" stroke-dasharray="${k === 1 ? "0" : "3 3"}"/>`).join("")}
        ${[0, 1, 2, 3].map((i) => `<line x1="${cx}" y1="${cy}" x2="${pt(i, R)[0].toFixed(1)}" y2="${pt(i, R)[1].toFixed(1)}" stroke="var(--line)" stroke-width="1"/>`).join("")}
        <polygon points="${dataPts}" fill="${color}22" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>
        ${data.map((v, i) => { const p = pt(i, R * v / 100); return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="${color}" stroke="#fff" stroke-width="1.5"/>`; }).join("")}
        ${labels.map((t, i) => `<text x="${labelPos[i][0].toFixed(1)}" y="${labelPos[i][1].toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="12.5" font-weight="700" fill="var(--ink-2)">${t}</text>`).join("")}
      </svg>`;
  }

  function heatmap(p) {
    const DAY = 86400000;
    const now = new Date();
    const todayDow = (now.getDay() + 6) % 7; // 周一=0
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (11 * 7 + todayDow));
    let cells = "";
    for (let w = 0; w < 12; w++) {
      let col = "";
      for (let d = 0; d < 7; d++) {
        const dt = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d);
        if (dt > now) { col += `<i class="heat-cell" style="opacity:0"></i>`; continue; }
        const key = S.iso(dt);
        const xp = p.xpByDay[key] || 0;
        const lv = xp === 0 ? "" : xp < 20 ? "l1" : xp < 40 ? "l2" : xp < 80 ? "l3" : "l4";
        col += `<i class="heat-cell ${lv}" title="${key} · ${xp} XP"></i>`;
      }
      cells += `<span class="heat-col">${col}</span>`;
    }
    return `<div class="heat">${cells}</div>
      <div class="row between" style="margin-top:8px">
        <span class="small muted">近 12 周学习热力</span>
        <span class="row" style="gap:5px"><i class="heat-cell"></i><i class="heat-cell l1"></i><i class="heat-cell l2"></i><i class="heat-cell l3"></i><i class="heat-cell l4"></i><span class="small muted" style="margin-left:6px">少 → 多</span></span>
      </div>`;
  }

  V.dashboard = function () {
    const root = U.qs("#view-root");
    const user = S.me(); if (!user) return U.Router.go("#/");
    const uid = user.id, p = S.pro(uid);
    const L = U.langData(p.targetLang || "en");
    const acc = S.skillAccuracy(p);
    const streak = S.streakOf(p);
    const wc = S.wordCounts(uid);
    const rank = S.rankOf(p.xp);
    const lessons = Object.keys(p.lessonsDone).length;
    const activeDays = p.activeDays.length;
    const todayXP = p.xpByDay[S.today()] || 0;

    const fmt = (v) => (v == null ? "—" : v + "%");

    root.innerHTML = `
      <div class="view"><div class="view-inner">
        <div class="page-head">
          <div class="kicker">Insights · 学习进度追踪</div>
          <h1>你的语言学习曲线</h1>
          <p class="page-sub">技能雷达、记忆留存、打卡轨迹与称号进度，全部实时更新。</p>
        </div>

        <div class="dash-grid">

          <section class="card card-pad reveal">
            <div class="row between" style="margin-bottom:8px">
              <div><div class="kicker" style="color:${L.color}">Skills · 四项技能</div>
              <b style="font-family:var(--font-display);font-size:1.2rem">技能雷达</b></div>
              <span class="tag accent" style="--lang:${L.color};color:${L.color};border-color:${L.color}">${L.stamp} 以${L.name}练习为主</span>
            </div>
            <div class="radar-wrap">
              ${radarSVG([acc.vocab, acc.grammar, acc.listen, acc.speak], L.color)}
              <div class="radar-legend">
                ${[["词汇", acc.vocab, "翻卡与 SRS 复习"], ["语法", acc.grammar, "语法练习正确率"], ["听力", acc.listen, "听力训练正确率"], ["口语", acc.speak, "跟读平均分"]].map(([n, v, d]) => `
                  <div class="rl"><span class="sw" style="background:${v != null && v >= 60 ? "var(--ok)" : v == null ? "var(--paper-deep)" : "var(--danger)"}"></span>${n} <span class="small muted">${d}</span><b>${fmt(v)}</b></div>`).join("")}
                <p class="small muted" style="margin-top:6px">数值为正确率 / 平均分；样本不足 6 题的技能暂不计入推荐。</p>
              </div>
            </div>
          </section>

          <section class="card card-pad reveal d2">
            <div class="row between" style="margin-bottom:12px">
              <div><div class="kicker">Streak · 打卡轨迹</div>
              <b style="font-family:var(--font-display);font-size:1.2rem">连续 ${streak} 天</b></div>
              <span class="tag" style="--lang:var(--ember);color:var(--ember);border-color:var(--ember)">${U.ico("flame")} 今日 +${todayXP} XP</span>
            </div>
            ${heatmap(p)}
          </section>

          <section class="card card-pad reveal d3">
            <div class="kicker">Rank · 称号阶梯</div>
            <div class="row" style="margin:6px 0 14px;gap:14px">
              <span class="stamp" style="color:${L.color};border-color:${L.color}">${L.stamp}</span>
              <div><b style="font-size:1.15rem">${rank.title}</b>
              <div class="small muted">累计 ${p.xp} XP${rank.next ? " · 距「" + rank.next.title + "」还需 " + (rank.next.xp - p.xp) + " XP" : ""}</div></div>
            </div>
            <div class="title-ladder">
              ${S.RANKS.map((r, i) => `
                <div class="tl-step ${i < rank.index ? "done" : ""} ${i === rank.index ? "cur" : ""}">
                  <div class="tt">${r.title}</div><div class="tx">${r.xp} XP</div>
                </div>`).join("")}
            </div>
          </section>

          <section class="card card-pad reveal d4">
            <div class="kicker" style="margin-bottom:12px">Courses · 三语课程进度</div>
            ${["en", "ja", "ko"].map((c) => {
              const LL = U.langData(c), cp = S.courseProgress(uid, c);
              const doneUnits = Object.keys(p.lessonsDone).filter((k) => k.startsWith(c + "/"));
              const best = doneUnits.length ? Math.max(...doneUnits.map((k) => p.lessonsDone[k].score)) : 0;
              return `<div style="margin-bottom:14px">
                <div class="row between" style="margin-bottom:6px">
                  <a href="#/courses?lang=${c}" class="row" style="gap:8px;color:inherit;text-decoration:none">
                    <span class="stamp small" style="color:${LL.color};border-color:${LL.color}">${LL.stamp}</span>
                    <b class="small">${LL.name}</b>
                  </a>
                  <span class="small muted">${cp.done}/${cp.total} 单元${best ? " · 最高 " + best + " 分" : ""}</span>
                </div>
                <div class="progress thin"><i style="width:${cp.pct}%;background:${LL.color}"></i></div>
              </div>`;
            }).join("")}
          </section>

          <section class="card card-pad reveal d5">
            <div class="kicker" style="margin-bottom:14px">Words · 记忆留存</div>
            <div class="row" style="gap:26px;flex-wrap:wrap">
              <div><div class="score-num" style="font-family:var(--font-display)">${wc.total}</div><div class="small muted">已学单词</div></div>
              <div><div class="score-num" style="font-family:var(--font-display);color:var(--ok)">${wc.mastered}</div><div class="small muted">长期掌握（4 盒以上）</div></div>
              <div><div class="score-num" style="font-family:var(--font-display);color:var(--gold)">${S.dueWords(uid, p.targetLang || "en").length}</div><div class="small muted">今日到期待复习</div></div>
            </div>
            <hr class="divider">
            <div class="row between"><span class="small muted">今日目标 ${p.dailyGoal} XP</span>
            <a class="btn btn-ghost btn-sm" href="#/practice/vocab?lang=${p.targetLang || "en"}">${U.ico("cards")} 去复习</a></div>
          </section>

          <section class="card card-pad reveal d6">
            <div class="kicker" style="margin-bottom:14px">Timeline · 最近活动</div>
            ${p.history.length ? p.history.slice(0, 8).map((h) => `
              <div class="hist-row">
                <span class="h-ico">${U.ico(h.ico || "spark")}</span>
                <div class="tx"><b>${U.esc(h.text)}</b></div>
                <span class="tm" style="margin-left:auto">${U.timeAgo(h.t)}</span>
              </div>`).join("") : `<div class="empty">还没有活动记录，去完成一节课吧</div>`}
          </section>

          <section class="card card-pad reveal d6">
            <div class="kicker" style="margin-bottom:14px">Totals · 总览</div>
            <div class="stat-strip" style="margin:0">
              <div class="card stat-card" style="box-shadow:none;border-style:dashed"><div class="num">${activeDays}<span class="unit"> 天</span></div><div class="lbl">累计活跃</div></div>
              <div class="card stat-card" style="box-shadow:none;border-style:dashed"><div class="num">${lessons}<span class="unit"> 课</span></div><div class="lbl">完成课时</div></div>
              <div class="card stat-card" style="box-shadow:none;border-style:dashed"><div class="num">${p.skills.grammar.r + p.skills.listen.r}<span class="unit"> 题</span></div><div class="lbl">答对题目</div></div>
            </div>
          </section>

        </div>
      </div></div>`;
  };
})();
