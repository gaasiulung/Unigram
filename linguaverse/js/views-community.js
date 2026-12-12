/* ============================================================
   社区视图 · 学习圈动态流 / 点赞评论 / 打卡分享 / 排行榜
   ============================================================ */

(function () {

  const U = window.UI, S = window.Store;
  window.V = window.V || {};

  V.community = function () {
    const root = U.qs("#view-root");
    const user = S.me(); if (!user) return U.Router.go("#/");
    const uid = user.id;
    let tab = "feed";

    function render() {
      const posts = S.communityPosts().slice();
      const board = S.leaderboard(uid, user);

      root.innerHTML = `
        <div class="view"><div class="view-inner">
          <div class="page-head">
            <div class="kicker">Community · 社区交流</div>
            <h1>以语会友，一起走得更远</h1>
            <div class="lang-tabs" style="margin-top:14px">
              <button class="chip ${tab === "feed" ? "active" : ""}" style="--lang:var(--ink)" id="tab-feed"><span class="dot"></span>学习圈</button>
              <button class="chip ${tab === "board" ? "active" : ""}" style="--lang:var(--gold)" id="tab-board"><span class="dot"></span>排行榜</button>
            </div>
          </div>

          ${tab === "feed" ? `
            <div style="max-width:660px">
              <div class="card post-composer">
                <div class="row" style="margin-bottom:12px">
                  <span class="avatar" style="--h:${user.hue}">${U.esc(user.name[0])}</span>
                  <b>${U.esc(user.name)}</b>
                  <span class="tag" id="ci-toggle" style="cursor:pointer;margin-left:auto">${U.ico("flame")} 附带今日打卡</span>
                </div>
                <textarea class="ta" id="post-text" placeholder="分享一句今天学到的表达、一个突破，或给同路人打打气…"></textarea>
                <div class="pc-foot">
                  <span class="small muted">友善 · 鼓励 · 语言学习相关</span>
                  <button class="btn btn-primary btn-sm" id="post-btn">${U.ico("send")} 发布</button>
                </div>
              </div>
              <div class="feed">
                ${posts.map((po) => postHTML(po)).join("")}
              </div>
            </div>` : `
            <div class="card" style="max-width:660px">
              <div class="card-pad" style="padding-bottom:8px">
                <div class="kicker" style="color:var(--gold)">Leaderboard · XP 总榜</div>
                <b style="font-family:var(--font-display);font-size:1.2rem">前 ${Math.min(13, board.length)} 名</b>
                <p class="small muted">按累计 XP 排序；你的每一次练习都会改写这张榜。</p>
              </div>
              ${board.map((r) => `
                <div class="leader-row ${r.me ? "me" : ""}" style="--lang:var(--gold)">
                  <span class="rank" style="${r.rank === 1 ? "color:var(--gold)" : r.rank === 2 ? "color:var(--ink-2)" : r.rank === 3 ? "color:var(--ember)" : ""}">${r.rank <= 3 ? ["①", "②", "③"][r.rank - 1] : r.rank}</span>
                  <span class="avatar sm" style="--h:${r.hue}">${U.esc(r.name[0])}</span>
                  <div style="min-width:0">
                    <b class="small">${U.esc(r.name)}${r.me ? "（我）" : ""}</b>
                    <div class="small muted">${U.esc(r.langs || "")} · ${r.streak} 天连击</div>
                  </div>
                  <span class="xp"><b>${r.xp}</b> XP</span>
                </div>`).join("")}
            </div>`}
        </div></div>`;

      if (tab === "feed") {
        let withCheckin = false;
        const ci = U.qs("#ci-toggle", root);
        ci.addEventListener("click", () => {
          withCheckin = !withCheckin;
          ci.classList.toggle("accent", withCheckin);
          ci.innerHTML = withCheckin ? `${U.ico("check")} 已附带今日打卡` : `${U.ico("flame")} 附带今日打卡`;
        });
        U.qs("#post-btn", root).addEventListener("click", () => {
          const text = U.qs("#post-text", root).value.trim();
          if (!text) return U.toast("写点什么再发布吧", "message");
          const p = S.pro(uid);
          const checkin = withCheckin ? { streak: S.streakOf(p), words: S.wordCounts(uid).total, lang: U.langData(p.targetLang || "en").name } : null;
          S.addPost(uid, user, text, checkin);
          const newly = S.checkBadges(uid);
          S.addXP(uid, 5, "发布学习动态", "message");
          newly.forEach((b, i) => setTimeout(() => U.toast("解锁成就：「" + b.name + "」", "trophy"), 500 + i * 700));
          U.toast("发布成功，+5 XP", "check");
          render();
        });
        bindPostActions(root, uid, user, render);
      }

      U.qs("#tab-feed", root).addEventListener("click", () => { tab = "feed"; render(); });
      U.qs("#tab-board", root).addEventListener("click", () => { tab = "board"; render(); });
    }

    function postHTML(po) {
      const p = S.pro(uid);
      const liked = po.likes.includes(uid);
      return `
        <article class="card feed-post">
          <div class="fp-head">
            <span class="avatar" style="--h:${po.hue}">${U.esc(po.name[0])}</span>
            <div>
              <div class="fp-name">${U.esc(po.name)}${po.uid === uid ? ' <span class="tag">我</span>' : ""}</div>
              <div class="fp-meta">${U.timeAgo(po.at)}</div>
            </div>
          </div>
          <p class="fp-text">${U.esc(po.text).replace(/\n/g, "<br>")}</p>
          ${po.checkin ? `
            <div class="fp-checkin">
              ${U.ico("flame")}
              <div><b>${po.checkin.streak} 天连击</b><div class="small muted">已学 ${po.checkin.words} 词 · 主修${U.esc(po.checkin.lang || "多语")}</div></div>
              <span class="stamp small" style="margin-left:auto;color:var(--ember);border-color:var(--ember)">印</span>
            </div>` : ""}
          <div class="fp-acts">
            <button class="act-btn ${liked ? "liked" : ""}" data-like="${po.id}">${U.ico("heart")} ${po.likes.length || "赞"}</button>
            <button class="act-btn" data-cmt="${po.id}">${U.ico("message")} 评论 ${po.comments.length || ""}</button>
          </div>
          ${po.comments.length ? `<div class="cmt">${po.comments.map((c) => `
            <div class="c-row">
              <span class="avatar sm" style="--h:${c.hue}">${U.esc(c.name[0])}</span>
              <div><b>${U.esc(c.name)}</b> <span class="small muted">${U.timeAgo(c.at)}</span><br>${U.esc(c.text)}</div>
            </div>`).join("")}</div>` : ""}
          <div class="cmt-input row" data-cin="${po.id}" style="display:none;margin-top:10px">
            <input class="input" style="flex:1" placeholder="友善地留下一句…" data-in="${po.id}">
            <button class="btn btn-sm btn-primary" data-send="${po.id}">${U.ico("send")}</button>
          </div>
        </article>`;
    }

    function bindPostActions(root, uid, user, rerender) {
      U.qsa("[data-like]", root).forEach((b) => b.addEventListener("click", () => {
        S.toggleLike(b.dataset.like, uid);
        rerender();
      }));
      U.qsa("[data-cmt]", root).forEach((b) => b.addEventListener("click", () => {
        const box = U.qs(`[data-cin="${b.dataset.cmt}"]`, root);
        box.style.display = box.style.display === "none" ? "flex" : "none";
        const inp = U.qs(`[data-in="${b.dataset.cmt}"]`, root);
        inp.focus();
      }));
      U.qsa("[data-send]", root).forEach((b) => b.addEventListener("click", () => {
        const pid = b.dataset.send;
        const text = U.qs(`[data-in="${pid}"]`, root).value.trim();
        if (!text) return;
        S.addComment(pid, uid, user, text);
        const newly = S.checkBadges(uid);
        S.addXP(uid, 2, null, "message");
        newly.forEach((bb, i) => setTimeout(() => U.toast("解锁成就：「" + bb.name + "」", "trophy"), 500 + i * 700));
        U.toast("评论已发送", "check");
        rerender();
      }));
    }

    render();
  };
})();
