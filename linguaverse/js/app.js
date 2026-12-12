/* ============================================================
   语界 LinguaVerse · 应用启动器
   路由注册 / 侧边导航 / 移动端标签栏 / 启动引导
   ============================================================ */

(function () {

  const U = window.UI, S = window.Store, R = U.Router;
  const V = window.V;

  /* ---------------- 侧边导航 ---------------- */
  function renderNav() {
    const navRoot = U.qs("#nav-root");
    const user = S.me();
    if (!user) { navRoot.innerHTML = ""; return; }
    const p = S.pro(user.id);
    const streak = S.streakOf(p);
    const due = S.dueWords(user.id, p.targetLang || "en").length;
    const seg = (location.hash || "#/").slice(1).split("?")[0];
    const head = seg.split("/")[1] || "home";

    const items = [
      { k: "home", ico: "home", label: "首页", href: "#/home" },
      { k: "courses", ico: "book", label: "课程", href: "#/courses" },
      { k: "practice", ico: "cards", label: "练习", href: "#/practice", badge: due },
      { k: "dashboard", ico: "chart", label: "数据", href: "#/dashboard" },
      { k: "community", ico: "users", label: "社区", href: "#/community" },
      { k: "achievements", ico: "trophy", label: "成就", href: "#/achievements" }
    ];
    const activeOf = (k) =>
      (k === "courses" && (head === "courses" || head === "lesson")) ||
      (k === head) ? " active" : "";

    const itemHTML = (it, mobile) => `
      <a class="nav-item${activeOf(it.k)}" href="${it.href}" ${mobile ? "" : `title="${it.label}"`}>
        ${U.ico(it.ico)}<span>${it.label}</span>
        ${it.badge ? `<span class="nav-badge">${it.badge}</span>` : ""}
      </a>`;

    navRoot.innerHTML = `
      <nav class="nav-rail">
        <a class="nav-logo" href="#/home" title="语界">语</a>
        ${items.map((i) => itemHTML(i)).join("")}
        <span class="spacer"></span>
        <div class="nav-streak" title="连续学习天数">
          <span class="flame">${U.ico("flame")}</span>
          <span>${streak} 天</span>
        </div>
        <button class="nav-me" id="nav-me" title="我的"><span class="avatar sm" style="--h:${user.hue}">${U.esc(user.name[0])}</span></button>
      </nav>
      <nav class="tabbar">
        ${items.slice(0, 5).map((i) => itemHTML(i, true)).join("")}
        <a class="nav-item${head === "profile" ? " active" : ""}" href="#/profile">${U.ico("user")}<span>我的</span></a>
      </nav>`;

    const meBtn = U.qs("#nav-me", navRoot);
    if (meBtn) meBtn.addEventListener("click", () => U.Router.go("#/profile"));
  }

  /* ---------------- 路由表 ---------------- */
  R.addRoute("/", () => { S.me() ? U.Router.go("#/home") : V.auth(); });
  R.addRoute("/home", () => V.home());
  R.addRoute("/courses", (m) => V.courses(m));
  R.addRoute("/lesson/:lang/:level/:unit", (m) => V.lesson(m));
  R.addRoute("/practice", () => V.practiceHub());
  R.addRoute("/practice/:type", (m) => V.practice(m));
  R.addRoute("/dashboard", () => V.dashboard());
  R.addRoute("/community", () => V.community());
  R.addRoute("/achievements", () => V.achievements());
  R.addRoute("/profile", () => V.profile());

  /* ---------------- 启动 ---------------- */
  function boot() {
    if (!location.hash) { location.replace(S.me() ? "#/home" : "#/"); }
    renderNav();
    R.resolve();
  }

  window.addEventListener("hashchange", renderNav);
  boot();
})();
