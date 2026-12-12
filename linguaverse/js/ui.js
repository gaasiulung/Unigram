/* ============================================================
   语界 UI 层 · 图标库 / 路由 / 语音合成 / 语音识别 / 通用组件
   ============================================================ */

(function () {

  const S = window.Store;

  /* ---------------- 图标库（内联 SVG，统一线宽） ---------------- */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V21h-6.5v-6h-5v6H3z"/>',
    book: '<path d="M2 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H2zM22 4h-7a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h7z"/>',
    cards: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M9 8h6M9 12h4"/>',
    pencil: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3zM21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4"/>',
    chart: '<path d="M3 21h18M6 21V10M10 21V4M14 21v-8M18 21V7"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0zM7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3"/>',
    flame: '<path d="M12 22c4 0 7-2.6 7-6.6 0-4-3-5.4-4-8.9-2 1.4-3 3-3 5-0-2.1-1.4-3.6-3-4.1.5 3-4 4.9-4 8C5 19.4 8 22 12 22z"/>',
    star: '<path d="m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
    heart: '<path d="M20.8 6.6a5.5 5.5 0 0 0-7.8 0L12 7.6l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-6.6a5.5 5.5 0 0 0 0-7.8z"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    spark: '<path d="M13 2 3 14h7l-1 8 11-13h-7z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>',
    crown: '<path d="M2 7l4.5 3.5L12 3l5.5 7.5L22 7l-1.5 11H3.5z"/>',
    bolt: '<path d="M13 2 3 14h7l-1 8 10-12h-7z"/>',
    flag: '<path d="M4 22V3M4 4c3-1.8 6 1.8 9 0s5-1 5-1v10c0 0-2 0-5 1s-6-1.6-9 0"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.3L21 8M21 3v5h-5"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'
  };
  const ico = (name, cls) => `<svg class="ico ${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;

  /* ---------------- DOM 工具 ---------------- */
  const esc = S.esc;
  function el(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  const qs = (s, r) => (r || document).querySelector(s);
  const qsa = (s, r) => [...(r || document).querySelectorAll(s)];

  /* ---------------- 语言数据 ---------------- */
  const LANGS = { en: window.LV_DATA_EN, ja: window.LV_DATA_JA, ko: window.LV_DATA_KO };
  const langData = (code) => LANGS[code] || LANGS.en;

  /* ---------------- 提示 Toast ---------------- */
  function toast(msg, icon) {
    const t = el(`<div class="toast">${ico(icon || "spark")}<span>${msg}</span></div>`);
    qs("#toast-root").appendChild(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 350); }, 2800);
  }

  /* ---------------- 彩纸 ---------------- */
  function confetti(n) {
    const colors = ["#1F3D8C", "#C63C1D", "#2F7D6E", "#B8860B", "#241F16"];
    for (let i = 0; i < (n || 26); i++) {
      const b = el(`<i class="confetti-bit" style="left:${Math.random() * 100}vw;top:${8 + Math.random() * 20}vh;background:${colors[i % colors.length]};animation-delay:${Math.random() * .4}s;transform:rotate(${Math.random() * 360}deg)"></i>`);
      document.body.appendChild(b);
      setTimeout(() => b.remove(), 2100);
    }
  }

  /* ---------------- 模态 ---------------- */
  function modal(html) {
    const back = el(`<div class="modal-back"><div class="modal-card">${html}</div></div>`);
    qs("#modal-root").appendChild(back);
    const close = () => back.remove();
    back.addEventListener("click", (e) => { if (e.target === back) close(); });
    return { root: back, close };
  }

  /* ---------------- 语音合成（听力 / 口语示范） ---------------- */
  const TTS = {
    voices: [],
    ready: false,
    init() {
      if (!("speechSynthesis" in window)) return;
      const load = () => { this.voices = speechSynthesis.getVoices() || []; this.ready = true; };
      load();
      if (typeof speechSynthesis.onvoiceschanged !== "undefined") speechSynthesis.onvoiceschanged = load;
    },
    pick(langCode) {
      const want = langCode.toLowerCase();
      return this.voices.find((v) => (v.lang || "").toLowerCase().replace("_", "-") === want)
        || this.voices.find((v) => (v.lang || "").toLowerCase().startsWith(want.split("-")[0]))
        || null;
    },
    speak(text, langCode, rate) {
      return new Promise((resolve, reject) => {
        if (!("speechSynthesis" in window)) { reject(new Error("当前浏览器不支持语音合成")); return; }
        try {
          speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = langCode; u.rate = rate || 0.92; u.pitch = 1;
          const v = this.pick(langCode); if (v) u.voice = v;
          u.onend = () => resolve();
          u.onerror = () => reject(new Error("语音播放失败"));
          speechSynthesis.speak(u);
        } catch (err) { reject(err); }
      });
    },
    stop() { if ("speechSynthesis" in window) speechSynthesis.cancel(); }
  };
  TTS.init();

  /* ---------------- 语音识别（口语跟读评分） ---------------- */
  const ASR = {
    supported: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
    recognize(langCode, { onPartial, onFinal } = {}) {
      return new Promise((resolve, reject) => {
        if (!this.supported) { reject(new Error("当前浏览器不支持语音识别，可用「自评模式」")); return; }
        let Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
        const r = new Rec();
        r.lang = langCode; r.interimResults = true; r.maxAlternatives = 3;
        let gotFinal = false;
        r.onresult = (ev) => {
          let final = "", inter = "";
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const t = ev.results[i][0].transcript;
            if (ev.results[i].isFinal) final += t; else inter += t;
          }
          if (inter && onPartial) onPartial(inter);
          if (final) { gotFinal = true; if (onFinal) onFinal(final); resolve({ transcript: final.trim(), event: ev }); }
        };
        r.onerror = (e) => {
          const map = { "not-allowed": "麦克风权限被拒绝", "no-speech": "没有听到声音，再试一次", "audio-capture": "未检测到麦克风", network: "语音识别服务暂不可用" };
          reject(new Error(map[e.error] || ("识别失败：" + e.error)));
        };
        r.onend = () => { if (!gotFinal) resolve({ transcript: "", ended: true }); };
        try { r.start(); } catch (err) { reject(err); }
      });
    }
  };

  /* ---------------- 发音相似度评分（0-100） ---------------- */
  function similarity(a, b) {
    const norm = (s) => (s || "").toLowerCase().replace(/[.,!?;:，。！？；：\s'"~`·…—\-]/g, "");
    const A = norm(a), B = norm(b);
    if (!B.length) return 0;
    if (A === B) return 100;
    const la = [...A], lb = [...B];
    const m = la.length, n = lb.length;
    const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (la[i - 1] === lb[j - 1] ? 0 : 1));
    const dist = dp[m][n];
    return Math.max(0, Math.round((1 - dist / Math.max(m, n)) * 100));
  }

  /* ---------------- 相对时间 ---------------- */
  function timeAgo(ts) {
    const d = Date.now() - ts;
    if (d < 60000) return "刚刚";
    if (d < 3600000) return Math.floor(d / 60000) + " 分钟前";
    if (d < 86400000) return Math.floor(d / 3600000) + " 小时前";
    if (d < 7 * 86400000) return Math.floor(d / 86400000) + " 天前";
    return S.iso(ts).slice(5);
  }

  /* ---------------- 路由 ---------------- */
  const routes = [];
  function addRoute(pattern, fn) { routes.push({ pattern: pattern.replace(/\//g, "\/").replace(/:(\w+)/g, "([^/?]+)"), keys: (pattern.match(/:(\w+)/g) || []).map((x) => x.slice(1)), fn }); }
  function parseHash() {
    const raw = (location.hash || "#/").slice(1);
    const [path, qsStr] = raw.split("?");
    const query = {};
    (qsStr || "").split("&").filter(Boolean).forEach((kv) => { const [k, v] = kv.split("="); query[k] = decodeURIComponent(v || ""); });
    return { path: path || "/", query };
  }
  function resolve() {
    TTS.stop();
    const { path, query } = parseHash();
    for (const r of routes) {
      const m = path.match(new RegExp("^" + r.pattern + "$"));
      if (m) {
        const params = {};
        r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
        r.fn({ params, query, path });
        window.scrollTo(0, 0);
        return;
      }
    }
    location.hash = "#/";
  }
  const go = (h) => { if (location.hash === h) { resolve(); } else { location.hash = h; } };

  window.addEventListener("hashchange", () => resolve());

  /* ---------------- 导出 ---------------- */
  window.UI = {
    ico, el, esc, qs, qsa, toast, confetti, modal,
    TTS, ASR, similarity, timeAgo,
    langData, LANGS,
    Router: { addRoute, resolve, go },
    icons: ICONS
  };
})();
