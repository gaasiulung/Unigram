/* ============================================================
   成就墙 · 14 枚印章徽章 + 收集进度 + 个人主页
   ============================================================ */

(function () {

  const U = window.UI, S = window.Store;
  window.V = window.V || {};

  V.achievements = function () {
    const root = U.qs("#view-root");
    const user = S.me(); if (!user) return U.Router.go("#/");
    const uid = user.id, p = S.pro(uid);
    const got = Object.keys(p.badges).length;
    const total = S.BADGES.length;
    const streak = S.streakOf(p);
    const nextBadge = S.BADGES.find((b) => !p.badges[b.id]);

    root.innerHTML = `
      <div class="view"><div class="view-inner">
        <div class="page-head">
          <div class="kicker">Achievements · 成就激励</div>
          <h1>语言护照 · 成就印章</h1>
          <p class="page-sub">完成学习行为即可解锁印章，收集全部 ${total} 枚，铸就你的多语学习之旅。</p>
        </div>

        <div class="cards-grid" style="grid-template-columns:1.2fr .8fr;margin-bottom:20px">
          <div class="card card-pad reveal" style="--lang:var(--gold)">
            <div class="row between" style="margin-bottom:10px">
              <div>
                <div class="kicker" style="color:var(--gold)">Collection · 收集进度</div>
                <b style="font-family:var(--font-display);font-size:1.5rem">${got} / ${total} 枚印章</b>
              </div>
              <span class="stamp" style="color:var(--gold);border-color:var(--gold)">${Math.round(got / total * 100)}</span>
            </div>
            <div class="progress"><i style="width:${got / total * 100}%;background:var(--gold)"></i></div>
            ${nextBadge ? `<p class="small muted" style="margin-top:10px">${U.ico("lock")} 最近目标：「${nextBadge.name}」—— ${nextBadge.desc}</p>` : `<p class="small" style="margin-top:10px;color:var(--gold)">${U.ico("crown")} 全成就达成，传奇学习者！</p>`}
          </div>
          <div class="card card-pad reveal d2">
            <div class="kicker">Now · 当前状态</div>
            <div class="row" style="gap:20px;margin-top:8px;flex-wrap:wrap">
              <div><b class="score-num" style="font-family:var(--font-display);color:var(--ember)">${streak}</b><div class="small muted">连续天数</div></div>
              <div><b class="score-num" style="font-family:var(--font-display)">${p.xp}</b><div class="small muted">累计 XP</div></div>
              <div><b class="score-num" style="font-family:var(--font-display);color:var(--gold)">${got}</b><div class="small muted">成就印章</div></div>
            </div>
          </div>
        </div>

        <section class="badge-grid">
          ${S.BADGES.map((b, i) => {
            const date = p.badges[b.id];
            return `<div class="card badge-card ${date ? "" : "locked"} reveal d${(i % 6) + 1}">
              <div class="b-medal">${U.ico(date ? b.icon : "lock")}</div>
              <b>${b.name}</b>
              <div class="b-d">${b.desc}</div>
              ${date ? `<span class="got-date">已解锁 · ${date}</span>` : `<span class="got-date" style="color:var(--ink-3)">未解锁</span>`}
            </div>`;
          }).join("")}
        </section>
      </div></div>`;
  };

  /* ============ 个人主页 / 设置 ============ */
  V.profile = function () {
    const root = U.qs("#view-root");
    const user = S.me(); if (!user) return U.Router.go("#/");
    const uid = user.id, p = S.pro(uid);
    const rank = S.rankOf(p.xp);
    const streak = S.streakOf(p);
    const wc = S.wordCounts(uid);

    root.innerHTML = `
      <div class="view"><div class="view-inner" style="max-width:640px">
        <div class="page-head">
          <div class="kicker">Profile · 我的</div>
          <h1>学习者档案</h1>
        </div>

        <div class="card card-pad reveal">
          <div class="row" style="gap:16px">
            <span class="avatar lg" style="--h:${user.hue}">${U.esc(user.name[0])}</span>
            <div style="flex:1;min-width:0">
              <b style="font-size:1.2rem">${U.esc(user.name)}</b>
              <div class="small muted">${U.esc(user.email)} · ${new Date(user.createdAt).getFullYear()} 年加入</div>
              <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">
                <span class="tag accent" style="--lang:var(--gold);color:var(--gold);border-color:var(--gold)">${U.ico("crown")} ${rank.title}</span>
                <span class="tag">${U.ico("flame")} ${streak} 天</span>
                <span class="tag">${U.ico("spark")} ${p.xp} XP</span>
              </div>
            </div>
          </div>
          <hr class="divider">
          <div class="stat-strip" style="margin:0">
            <div class="card stat-card" style="box-shadow:none;border-style:dashed"><div class="num">${Object.keys(p.lessonsDone).length}<span class="unit"> 课</span></div><div class="lbl">完成课时</div></div>
            <div class="card stat-card" style="box-shadow:none;border-style:dashed"><div class="num">${wc.total}<span class="unit"> 词</span></div><div class="lbl">学习单词</div></div>
            <div class="card stat-card" style="box-shadow:none;border-style:dashed"><div class="num">${Object.keys(p.badges).length}<span class="unit"> 枚</span></div><div class="lbl">成就印章</div></div>
          </div>
        </div>

        <div class="card card-pad reveal d2" style="margin-top:18px">
          <div class="kicker" style="margin-bottom:14px">Settings · 学习偏好</div>

          <label style="font-weight:700;font-size:.9rem">目标语言</label>
          <div class="onb-lang" id="pf-lang" style="margin:10px 0 6px;grid-template-columns:repeat(3,1fr)">
            ${["en", "ja", "ko"].map((c) => {
              const LL = U.langData(c);
              const sel = (p.targetLang || "en") === c;
              return `<button data-code="${c}" class="${sel ? "sel" : ""}" style="--c:${LL.color}">
                <div class="big">${LL.stamp}</div><div class="nm">${LL.name}</div>
                <div class="lv">${sel ? "当前主修" : "点击切换"}</div>
              </button>`;
            }).join("")}
          </div>

          <label style="font-weight:700;font-size:.9rem;margin-top:14px;display:block">每日目标（XP）</label>
          <div class="goal-opts" id="pf-goal" style="margin-top:10px">
            ${[20, 40, 80].map((x) => `<span class="chip ${p.dailyGoal === x ? "active" : ""}" data-xp="${x}" style="--lang:var(--ink)"><span class="dot"></span>${x} XP</span>`).join("")}
          </div>

          <hr class="divider">
          <div class="row" style="flex-wrap:wrap">
            <button class="btn btn-ghost btn-sm" id="pf-logout" style="color:var(--danger);border-color:var(--danger)">${U.ico("logout")} 退出登录</button>
            <button class="btn btn-ghost btn-sm" id="pf-reset">${U.ico("refresh")} 重置学习数据</button>
          </div>
        </div>

        <p class="small muted" style="text-align:center;margin-top:20px">语界 LinguaVerse · 数据保存在本地浏览器</p>
      </div></div>`;

    U.qsa("#pf-lang button", root).forEach((b) => b.addEventListener("click", () => {
      p.targetLang = b.dataset.code; S.persist(uid);
      U.toast("目标语言已切换", "check");
      V.profile();
    }));
    U.qsa("#pf-goal .chip", root).forEach((c) => c.addEventListener("click", () => {
      p.dailyGoal = +c.dataset.xp; S.persist(uid);
      U.toast("每日目标已更新为 " + p.dailyGoal + " XP", "check");
      V.profile();
    }));
    U.qs("#pf-logout", root).addEventListener("click", () => { S.logout(); U.Router.go("#/"); });
    U.qs("#pf-reset", root).addEventListener("click", () => {
      const m = U.modal(`<h3>重置学习数据？</h3><p class="small muted">将清空该账号的进度、单词记忆与成就（账号保留）。此操作不可撤销。</p>
        <div class="row" style="margin-top:18px;justify-content:flex-end">
          <button class="btn btn-ghost" id="m-cancel">取消</button>
          <button class="btn btn-danger" id="m-ok">确认重置</button>
        </div>`);
      U.qs("#m-cancel", m.root).addEventListener("click", m.close);
      U.qs("#m-ok", m.root).addEventListener("click", () => {
        localStorage.removeItem("linguaverse.pro.v1." + uid);
        m.close();
        U.toast("学习数据已重置", "refresh");
        setTimeout(() => V.profile(), 300);
      });
    });
  };
})();
