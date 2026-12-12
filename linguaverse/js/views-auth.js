/* ============================================================
   认证视图 · 品牌首页 / 登录 / 注册 / 新手引导
   ============================================================ */

(function () {

  const U = window.UI, S = window.Store;
  window.V = window.V || {};

  function field(id, label, type, ph, err) {
    return `<div class="field" id="f-${id}">
      <label>${label}</label>
      <input class="input" id="${id}" type="${type || "text"}" placeholder="${ph || ""}" autocomplete="off">
      <span class="err">${err}</span>
    </div>`;
  }

  function markError(id, msg) {
    const f = U.qs("#f-" + id);
    if (f) { f.classList.add("invalid"); if (msg) U.qs(".err", f).textContent = msg; }
  }
  function clearErrors(root) { U.qsa(".field", root).forEach((f) => f.classList.remove("invalid")); }

  function render(mode) {
    const root = U.qs("#view-root");
    U.qs("#nav-root").innerHTML = "";
    const isReg = mode === "reg";

    root.innerHTML = `
      <div class="view">
        <section class="auth-hero">
          <div class="auth-left">
            <div class="float-word f1 reveal">Hello, 世界</div>
            <div class="float-word f2 reveal d2">こんにちは</div>
            <div class="float-word f3 reveal d3">안녕하세요</div>
            <div class="kicker reveal">Linguaverse · 语界</div>
            <h1 class="auth-title reveal d1">在语界，<br>每门语言都是<br><em>一场沉浸式远行</em></h1>
            <p class="auth-lead reveal d2">分级课程 × 互动练习 × 语言护照。每天 15 分钟，用单词、语法、听力与跟读，把英语、日语、韩语一寸寸铺进记忆里。</p>
            <div class="auth-feats">
              <div class="auth-feat reveal d3">${U.ico("globe")} <span><b>三级分级课程</b> —— 从 A1 / N5 / 韩语入门拾级而上，每个单元盖一枚印章</span></div>
              <div class="auth-feat reveal d4">${U.ico("cards")} <span><b>四大互动模块</b> —— 单词记忆 · 语法练习 · 口语跟读 · 听力训练</span></div>
              <div class="auth-feat reveal d5">${U.ico("chart")} <span><b>个性化学习路径</b> —— 依据薄弱技能与记忆曲线，每天生成专属推荐</span></div>
              <div class="auth-feat reveal d6">${U.ico("users")} <span><b>社区与成就</b> —— 学习打卡、排行榜与 14 枚成就印章</span></div>
            </div>
          </div>

          <div class="card auth-card reveal d2">
            <div class="row between" style="margin-bottom:6px">
              <h2>${isReg ? "领取你的语言护照" : "欢迎回来"}</h2>
              <span class="stamp" style="--lang:var(--ink)">語</span>
            </div>
            <p class="sub">${isReg ? "注册即创建学习档案，进度永久保存在本地浏览器中" : "登录后继续你的学习之旅"}</p>

            ${isReg ? `
              ${field("r-name", "昵称", "text", "例如：语小界")}
              ${field("r-email", "邮箱", "email", "you@example.com")}
              ${field("r-pass", "密码（至少 6 位）", "password", "········")}
              <button class="btn btn-primary btn-block btn-lg" id="r-btn">${U.ico("flag")} 创建账户并开始</button>
              <div class="auth-switch">已有账户？<a data-go="login">直接登录</a></div>
              <div class="auth-demo"><button class="btn btn-ghost btn-sm" id="demo-btn">${U.ico("eye")} 以演示账号体验（已预置学习数据）</button></div>
            ` : `
              ${field("l-email", "邮箱", "email", "you@example.com")}
              ${field("l-pass", "密码", "password", "········")}
              <button class="btn btn-primary btn-block btn-lg" id="l-btn">${U.ico("logout")} 登录</button>
              <div class="auth-switch">还没有账户？<a data-go="reg">免费注册</a></div>
              <div class="auth-demo"><button class="btn btn-ghost btn-sm" id="demo-btn">${U.ico("eye")} 以演示账号体验（已预置学习数据）</button></div>
            `}

            <hr class="divider">
            <p class="small muted" style="text-align:center">数据仅保存在本机浏览器（localStorage），可随时清除</p>
          </div>
        </section>
      </div>`;

    U.qsa("[data-go]", root).forEach((a) => a.addEventListener("click", () => render(a.dataset.go)));
    const demoBtn = U.qs("#demo-btn", root);
    if (demoBtn) demoBtn.addEventListener("click", () => { S.loginDemo(); afterAuth("demo"); });

    if (isReg) {
      U.qs("#r-btn", root).addEventListener("click", () => {
        clearErrors(root);
        const name = U.qs("#r-name").value.trim(), email = U.qs("#r-email").value.trim(), pass = U.qs("#r-pass").value;
        const res = S.register(name, email, pass);
        if (res.err) { U.toast(res.err, "x"); (res.err.includes("昵称") ? markError("r-name") : res.err.includes("邮箱") ? markError("r-email") : markError("r-pass", res.err)); return; }
        afterAuth(res.uid);
      });
    } else {
      U.qs("#l-btn", root).addEventListener("click", () => {
        clearErrors(root);
        const res = S.login(U.qs("#l-email").value, U.qs("#l-pass").value);
        if (res.err) { U.toast(res.err, "x"); markError("l-email"); markError("l-pass"); return; }
        afterAuth(res.uid);
      });
    }
  }

  function afterAuth(uid) {
    const p = S.pro(uid);
    if (!p.onboarded) { onboarding(uid); } else { U.Router.go("#/home"); }
  }

  /* ---------- 新手引导：目标语言 + 每日目标 ---------- */
  function onboarding(uid) {
    const root = U.qs("#view-root");
    root.innerHTML = `
      <div class="view">
        <section style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px">
          <div class="card auth-card" style="max-width:560px;width:100%">
            <div class="kicker">Onboarding · 启程准备</div>
            <h2 style="font-family:var(--font-display);font-size:1.7rem;font-weight:600">为你的护照选择第一枚印章</h2>
            <p class="sub muted" style="margin:6px 0 4px">我们将据此生成个性化学习路径与每日推荐。</p>

            <label style="font-weight:700;margin-top:12px;display:block">① 目标语言</label>
            <div class="onb-lang" id="onb-lang">
              ${["en", "ja", "ko"].map((c) => {
                const L = U.langData(c);
                return `<button data-code="${c}" style="--c:${L.color}">
                  <div class="big">${L.stamp}</div>
                  <div class="nm">${L.name}</div>
                  <div class="lv">${L.levels[0].name.split(" ·")[0]} 起步</div>
                </button>`;
              }).join("")}
            </div>

            <label style="font-weight:700;margin-top:14px;display:block">② 每日学习目标（XP）</label>
            <div class="goal-opts" id="onb-goal" style="margin-top:10px">
              <span class="chip" data-xp="20"><span class="dot"></span>轻松 · 20 XP</span>
              <span class="chip" data-xp="40"><span class="dot"></span>标准 · 40 XP</span>
              <span class="chip" data-xp="80"><span class="dot"></span>专注 · 80 XP</span>
            </div>

            <button class="btn btn-primary btn-lg" id="onb-go" style="margin-top:22px;width:100%">签发护照，开始学习 ${U.ico("right")}</button>
            <p class="small muted" style="margin-top:10px;text-align:center">目标语言可随时在「我的」中修改</p>
          </div>
        </section>
      </div>`;

    let lang = null, goal = 40;
    const langBtns = U.qsa("#onb-lang button", root);
    const goalChips = U.qsa("#onb-goal .chip", root);
    const btn = U.qs("#onb-go", root);
    btn.disabled = true;

    const syncBtn = () => { btn.disabled = !lang; };
    langBtns.forEach((b) => b.addEventListener("click", () => {
      langBtns.forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); lang = b.dataset.code; syncBtn();
    }));
    goalChips.forEach((c) => c.addEventListener("click", () => {
      goalChips.forEach((x) => x.classList.remove("active")); c.classList.add("active"); goal = +c.dataset.xp;
    }));
    goalChips[1].classList.add("active");

    btn.addEventListener("click", () => {
      const p = S.pro(uid);
      p.targetLang = lang; p.dailyGoal = goal; p.onboarded = true;
      S.persist(uid);
      U.toast("语言护照已签发，欢迎加入语界！", "flag");
      U.Router.go("#/home");
    });
  }

  V.auth = render;
})();
