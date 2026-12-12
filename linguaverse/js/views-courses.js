/* ============================================================
   课程视图 · 三语分级课程总览 + 单元学习引擎
   学习步骤：预览 → 词汇闪卡 → 语法讲练 → 听力 → 口语跟读 → 护照结业
   ============================================================ */

(function () {

  const U = window.UI, S = window.Store;
  window.V = window.V || {};

  /* ============ 课程总览 ============ */
  V.courses = function ({ query }) {
    const root = U.qs("#view-root");
    const user = S.me(); if (!user) return U.Router.go("#/");
    const uid = user.id, p = S.pro(uid);
    const code = ["en", "ja", "ko"].includes(query.lang) ? query.lang : (p.targetLang || "en");
    const L = U.langData(code);
    const nextL = S.nextLesson(uid);

    root.innerHTML = `
      <div class="view"><div class="view-inner">
        <div class="page-head">
          <div class="kicker">Courses · 分级课程体系</div>
          <h1>拾级而上，<span style="font-style:italic">三语皆通</span></h1>
          <p class="page-sub">每个语言按能力分级，每级包含情景单元；完成单元即在语言护照上盖一枚印章。</p>
        </div>

        <div class="lang-tabs">
          ${["en", "ja", "ko"].map((c) => {
            const LL = U.langData(c), cp = S.courseProgress(uid, c);
            return `<a class="chip ${c === code ? "active" : ""}" style="--lang:${LL.color}" href="#/courses?lang=${c}">
              <span class="dot"></span>${LL.name} ${cp.done}/${cp.total}</a>`;
          }).join("")}
        </div>

        <div class="card lang-head" style="--lang:${L.color}">
          <span class="stamp" style="color:${L.color};border-color:${L.color}">${L.stamp}</span>
          <div style="flex:1">
            <h2>${L.name} <span class="muted" style="font-weight:400;font-size:1.05rem">· ${L.native}</span></h2>
            <div class="d">${L.desc}</div>
          </div>
          <div style="text-align:right">
            <div class="mono small" style="color:${L.color}">${S.courseProgress(uid, code).pct}% 完成</div>
            <div class="small muted">已盖 ${S.courseProgress(uid, code).done} 枚单元印章</div>
          </div>
        </div>

        ${L.levels.map((lv, li) => `
          <section class="level-block reveal">
            <div class="level-head">
              <h3>${lv.name}</h3>
              <span class="tag">${lv.tag}</span>
            </div>
            <div class="cards-grid tight">
              ${lv.units.map((u, ui) => {
                const key = code + "/" + lv.id + "/" + u.id;
                const done = p.lessonsDone[key];
                const isNext = nextL && nextL.key === key;
                return `<a class="card unit-card hoverable" style="text-decoration:none;color:inherit;display:block;--lang:${L.color}" href="#/lesson/${code}/${lv.id}/${u.id}">
                  ${done ? `<span class="unit-done-mark">${U.ico("check")}</span>` : ""}
                  <div class="u-num">${lv.id.toUpperCase()} · UNIT ${ui + 1}${isNext ? " · 推荐下一课" : ""}</div>
                  <h4>${U.esc(u.title)}</h4>
                  <div class="u-sub">${U.esc(u.sub)}</div>
                  <div class="mods">
                    <span class="tag">${U.ico("cards")} 词汇×${u.vocab.length}</span>
                    <span class="tag">${U.ico("pencil")} 语法×${u.grammar.length}</span>
                    <span class="tag">${U.ico("headphones")} 情景听力</span>
                    <span class="tag">${U.ico("mic")} 跟读×${u.speaking.length}</span>
                  </div>
                  ${done
                    ? `<div class="row" style="gap:8px"><span class="tag accent">得分 ${done.score}</span><span class="btn btn-ghost btn-sm">温故知新</span></div>`
                    : isNext
                      ? `<span class="btn btn-lang btn-sm" style="--lang:${L.color}">${U.ico("play")} 开始单元</span>`
                      : `<span class="btn btn-ghost btn-sm">${U.ico("lock")} ${li === 0 ? "开放学习" : "跨级选修"}</span>`}
                </a>`;
              }).join("")}
            </div>
          </section>`).join("")}
      </div></div>`;
  };

  /* ============ 单元学习引擎 ============ */
  V.lesson = function ({ params }) {
    const root = U.qs("#view-root");
    const user = S.me(); if (!user) return U.Router.go("#/");
    const uid = user.id, p = S.pro(uid);
    const ctx = S.findUnit(params.lang, params.level, params.unit);
    if (!ctx) return U.Router.go("#/courses");
    const { lang, level, unit } = ctx;
    const g = {
      step: 0, wordIdx: 0, gramIdx: 0, drillIdx: 0,
      listenQuizIdx: 0, speakIdx: 0,
      r: { gR: 0, gT: 0, lR: 0, lT: 0, speak: [] }
    };
    const STEPS = ["预览", "词汇", "语法", "听力", "口语", "结业"];
    const already = !!p.lessonsDone[lang.code + "/" + level.id + "/" + unit.id];

    root.innerHTML = `
      <div class="view"><div class="view-inner">
        <div class="lesson-shell" style="--lang:${lang.color}">
          <div class="lesson-top">
            <button class="btn btn-ghost btn-sm" id="lesson-exit">${U.ico("left")} 课程</button>
            <div class="step-track" id="step-track"></div>
            <span class="tag" style="--lang:${lang.color};color:${lang.color};border-color:${lang.color}">${lang.stamp} ${level.name.split(" ·")[0]}</span>
          </div>
          <div class="card lesson-stage" id="stage"></div>
        </div>
      </div></div>`;

    const stage = U.qs("#stage", root);
    U.qs("#lesson-exit", root).addEventListener("click", () => U.Router.go("#/courses?lang=" + lang.code));

    function drawTrack() {
      U.qs("#step-track", root).innerHTML = STEPS.map((s, i) =>
        `<span class="sdot ${i < g.step ? "done" : ""} ${i === g.step ? "cur" : ""}" title="${s}"></span>`).join("");
    }

    function setStep(i) { g.step = i; drawTrack(); }

    /* ---------- 0 预览 ---------- */
    function renderIntro() {
      setStep(0);
      stage.innerHTML = `<div class="stage-in">
        <div class="stage-kicker" style="--lang:${lang.color}">${U.ico("flag")} Unit Briefing · 单元预览</div>
        <h2 class="stage-title">${U.esc(unit.title)}</h2>
        <p class="muted" style="margin-bottom:18px">${U.esc(unit.sub)} · ${level.name}</p>
        <div class="cards-grid tight" style="margin-bottom:20px">
          <div class="card card-pad"><b>${unit.vocab.length}</b><div class="small muted">个新单词</div></div>
          <div class="card card-pad"><b>${unit.grammar.length}</b><div class="small muted">个语法点 + ${unit.grammar.reduce((a, x) => a + x.drills.length, 0)} 道练习</div></div>
          <div class="card card-pad"><b>${unit.listening.lines.length}</b><div class="small muted">句情景对话</div></div>
          <div class="card card-pad"><b>${unit.speaking.length}</b><div class="small muted">句口语跟读</div></div>
        </div>
        ${already ? `<p class="small" style="margin-bottom:14px">你已完成过本单元（得分 ${p.lessonsDone[lang.code + "/" + level.id + "/" + unit.id].score}），复习可巩固记忆。</p>` : ""}
        <button class="btn btn-lang btn-lg" id="begin" style="--lang:${lang.color}">${U.ico("play")} 开始沉浸学习</button>
      </div>`;
      U.qs("#begin", stage).addEventListener("click", () => { g.step = 1; renderVocab(); });
    }

    /* ---------- 1 词汇闪卡 ---------- */
    function renderVocab() {
      setStep(1);
      const v = unit.vocab[g.wordIdx];
      stage.innerHTML = `<div class="stage-in">
        <div class="stage-kicker">${U.ico("cards")} 词汇 · ${g.wordIdx + 1} / ${unit.vocab.length}</div>
        <h2 class="stage-title">翻卡记忆 · ${U.esc(v.zh)}</h2>
        <div class="flash-wrap">
          <div class="flash" id="flash" style="--lang:${lang.color}">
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
          <button class="btn again" data-g="0"><b>忘记</b><small>明天再见</small></button>
          <button class="btn" data-g="1"><b>模糊</b><small>仍需巩固</small></button>
          <button class="btn good" data-g="2"><b>记得</b><small>+2 XP</small></button>
        </div>
      </div>`;

      const flash = U.qs("#flash", stage);
      flash.addEventListener("click", () => {
        flash.classList.toggle("flipped");
        U.qs("#srs-btns", stage).style.visibility = "visible";
        if (lang.code === "en") U.TTS.speak(v.w, lang.ttsLang, 0.85).catch(() => {});
      });

      U.qsa("#srs-btns .btn", stage).forEach((b) => b.addEventListener("click", () => {
        const grade = +b.dataset.g;
        S.reviewWord(uid, lang.code, v.w, grade);
        S.recordAnswer(uid, "vocab", grade === 2);
        S.addXP(uid, 2, "复习单词「" + v.w + "」", "cards");
        if (grade === 2) U.toast("记得牢固，间隔拉长了", "check");
        nextWord();
      }));

      function nextWord() {
        g.wordIdx++;
        if (g.wordIdx >= unit.vocab.length) {
          U.toast("词汇完成！进入语法环节", "check");
          g.gramIdx = 0; g.drillIdx = 0; renderGrammar();
        } else renderVocab();
      }
    }

    /* ---------- 2 语法讲练 ---------- */
    function renderGrammar() {
      setStep(2);
      const gm = unit.grammar[g.gramIdx];
      if (!gm) { g.listenQuizIdx = 0; return renderListen(); }

      stage.innerHTML = `<div class="stage-in">
        <div class="stage-kicker">${U.ico("pencil")} 语法 ${g.gramIdx + 1} / ${unit.grammar.length} · ${U.esc(gm.title)}</div>
        <h2 class="stage-title">${U.esc(gm.title)}</h2>
        <div class="gram-pattern">${U.esc(gm.pattern)}</div>
        <p style="margin-bottom:10px">${U.esc(gm.explain)}</p>
        ${gm.examples.map((e) => `
          <div class="gram-ex">
            <span class="t">${U.esc(e.t)}</span>
            <span class="z">${U.esc(e.zh)}</span>
          </div>`).join("")}
        <div id="drill-zone" style="margin-top:18px"></div>
        <button class="btn btn-lang" id="g-next" style="--lang:${lang.color};display:none">${g.gramIdx + 1 < unit.grammar.length ? "下一个语法点" : "进入听力训练"} ${U.ico("right")}</button>
      </div>`;

      renderDrill();

      function renderDrill() {
        const d = gm.drills[g.drillIdx];
        const zone = U.qs("#drill-zone", stage);
        if (!d) {
          zone.innerHTML = "";
          U.qs("#g-next", stage).style.display = "";
          U.qs("#g-next", stage).onclick = () => { g.gramIdx++; g.drillIdx = 0; renderGrammar(); };
          return;
        }
        zone.innerHTML = `
          <div class="stage-kicker" style="margin-top:8px">${U.ico("spark")} 练习 ${g.drillIdx + 1} / ${gm.drills.length}</div>
          <p style="font-weight:650;margin-bottom:13px">${U.esc(d.q)}</p>
          <div id="opts">${d.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="key">${"ABCD"[i]}</span><span>${U.esc(o)}</span></button>`).join("")}</div>
          <div class="q-feedback" id="fb"></div>`;

        U.qsa(".opt", zone).forEach((btn) => btn.addEventListener("click", () => {
          if (zone.dataset.done) return;
          zone.dataset.done = "1";
          const pick = +btn.dataset.i, ok = pick === d.ans;
          g.r.gT++; if (ok) g.r.gR++;
          S.recordAnswer(uid, "grammar", ok);
          S.addXP(uid, ok ? 5 : 1, null, "pencil");
          U.qsa(".opt", zone).forEach((b, i) => {
            b.disabled = true;
            if (i === d.ans) b.classList.add("correct");
            else if (i === pick) b.classList.add("wrong");
          });
          U.qs("#fb", zone).innerHTML = `<div class="fb ${ok ? "ok" : "no"}">${U.ico(ok ? "check" : "x")}<span>${ok ? "答对了！" : "再看看"}${U.esc(d.note || "")}</span></div>`;
          setTimeout(() => { g.drillIdx++; zone.dataset.done = ""; renderDrill(); }, ok ? 950 : 2100);
        }));
      }
    }

    /* ---------- 3 听力训练 ---------- */
    function renderListen() {
      setStep(3);
      const lz = unit.listening;
      stage.innerHTML = `<div class="stage-in">
        <div class="stage-kicker">${U.ico("headphones")} 情景听力 · ${U.esc(lz.title)}</div>
        <h2 class="stage-title">${U.esc(lz.title)}</h2>
        <div class="row" style="margin-bottom:14px">
          <button class="btn btn-lang" id="play-all" style="--lang:${lang.color}">${U.ico("volume")} 播放整段对话</button>
          <button class="btn btn-ghost btn-sm" id="reveal">${U.ico("eye")} 查看原文</button>
        </div>
        <div class="listen-lines" id="lines" style="visibility:hidden">
          ${lz.lines.map((ln, i) => `
            <div class="listen-line" data-i="${i}">
              <span class="spk">${ln.s}</span>
              <div><div class="tx">${U.esc(ln.t)}</div><div class="zh">${U.esc(ln.zh)}</div></div>
            </div>`).join("")}
        </div>
        <div id="quiz-zone" style="margin-top:16px"></div>
        <button class="btn btn-lang" id="l-next" style="--lang:${lang.color};display:none">进入口语跟读 ${U.ico("right")}</button>
      </div>`;

      const linesEl = U.qs("#lines", stage);
      U.qs("#reveal", stage).addEventListener("click", function () {
        linesEl.style.visibility = "visible";
        this.textContent = "已显示原文";
      });
      U.qsa(".listen-line", stage).forEach((row) => row.addEventListener("click", () => {
        const ln = lz.lines[+row.dataset.i];
        U.TTS.speak(ln.t, lang.ttsLang, ln.s === "A" ? 1 : 0.92).catch(() => U.toast("该浏览器暂无可用语音，请查看原文", "volume"));
      }));

      U.qs("#play-all", stage).addEventListener("click", async () => {
        if (stage.dataset.playing) return;
        stage.dataset.playing = "1";
        linesEl.style.visibility = "hidden";
        U.qs("#reveal", stage).textContent = "查看原文";
        const rows = U.qsa(".listen-line", stage);
        for (let i = 0; i < lz.lines.length; i++) {
          rows.forEach((r) => r.classList.remove("playing"));
          rows[i].classList.add("playing");
          try { await U.TTS.speak(lz.lines[i].t, lang.ttsLang, lz.lines[i].s === "A" ? 1.02 : 0.9); } catch (e) { break; }
        }
        rows.forEach((r) => r.classList.remove("playing"));
        stage.dataset.playing = "";
        linesEl.style.visibility = "visible";
        U.toast("播放结束，可以逐句重听", "headphones");
      });

      function renderQuiz() {
        const q = lz.quiz[g.listenQuizIdx];
        const zone = U.qs("#quiz-zone", stage);
        if (!q) {
          zone.innerHTML = "";
          const nxt = U.qs("#l-next", stage);
          nxt.style.display = "";
          nxt.onclick = () => { g.speakIdx = 0; renderSpeak(); };
          return;
        }
        zone.innerHTML = `
          <div class="stage-kicker" style="margin-top:8px">${U.ico("spark")} 理解测验 ${g.listenQuizIdx + 1} / ${lz.quiz.length}</div>
          <p style="font-weight:650;margin-bottom:13px">${U.esc(q.q)}</p>
          <div id="opts">${q.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="key">${"ABCD"[i]}</span><span>${U.esc(o)}</span></button>`).join("")}</div>
          <div class="q-feedback" id="fb"></div>`;
        U.qsa(".opt", zone).forEach((btn) => btn.addEventListener("click", () => {
          if (zone.dataset.done) return;
          zone.dataset.done = "1";
          const pick = +btn.dataset.i, ok = pick === q.ans;
          g.r.lT++; if (ok) g.r.lR++;
          S.recordAnswer(uid, "listen", ok);
          S.addXP(uid, ok ? 6 : 1, null, "headphones");
          U.qsa(".opt", zone).forEach((b, i) => {
            b.disabled = true;
            if (i === q.ans) b.classList.add("correct");
            else if (i === pick) b.classList.add("wrong");
          });
          U.qs("#fb", zone).innerHTML = `<div class="fb ${ok ? "ok" : "no"}">${U.ico(ok ? "check" : "x")}<span>${ok ? "听得很准！+6 XP" : "正确答案已标出，可重听后再听下一题"}</span></div>`;
          setTimeout(() => { g.listenQuizIdx++; zone.dataset.done = ""; renderQuiz(); }, ok ? 900 : 2000);
        }));
      }
      renderQuiz();
    }

    /* ---------- 4 口语跟读 ---------- */
    function renderSpeak() {
      setStep(4);
      const sp = unit.speaking[g.speakIdx];
      if (!sp) return finish();
      stage.innerHTML = `<div class="stage-in">
        <div class="stage-kicker">${U.ico("mic")} 口语跟读 · ${g.speakIdx + 1} / ${unit.speaking.length}</div>
        <h2 class="stage-title">听示范 → 跟读 → 得分</h2>
        <div class="speak-line">
          <div class="t">${U.esc(sp.t)}</div>
          <div class="zh">${U.esc(sp.zh)}</div>
          <div class="tip">${U.ico("spark")} ${U.esc(sp.tip)}</div>
          <div class="act">
            <button class="btn btn-sm" id="model">${U.ico("volume")} 播放示范</button>
            ${U.ASR.supported
              ? `<button class="mic-btn" id="mic" title="长按朗读"></button>`
              : `<span class="tag">${U.ico("x")} 本浏览器不支持语音识别，用自评模式</span>`}
          </div>
          <div id="speak-hud"></div>
        </div>
        <div id="speak-next" style="margin-top:14px"></div>
      </div>`;

      const hud = U.qs("#speak-hud", stage);
      U.qs("#model", stage).addEventListener("click", () =>
        U.TTS.speak(sp.t, lang.ttsLang, 0.82).catch(() => U.toast("暂无可用语音", "volume")));

      const nextBtn = U.qs("#speak-next", stage);

      function done(score, heard) {
        g.r.speak.push(score);
        S.recordSpeak(uid, score);
        const xp = Math.round(score / 8);
        S.addXP(uid, xp, null, "mic");
        hud.innerHTML = `
          <div class="score-gauge" style="margin-top:10px">
            <div class="score-num" style="color:${score >= 80 ? "var(--ok)" : score >= 60 ? "var(--gold)" : "var(--danger)"}">${score}</div>
            <div style="flex:1">
              <div class="progress thin"><i style="width:${score}%;--lang:${lang.color};background:${score >= 80 ? "var(--ok)" : "var(--gold)"}"></i></div>
              ${heard ? `<div class="heard">听到你说：${U.esc(heard)}</div>` : ""}
              <div class="small muted" style="margin-top:4px">${score >= 85 ? "发音非常接近示范！" : score >= 70 ? "不错，注意细节音" : score >= 50 ? "节奏大体正确，继续打磨" : "多听几遍示范再试试"} · +${xp} XP</div>
            </div>
          </div>`;
        U.qs("#mic", stage) && (U.qs("#mic", stage).disabled = true);
        nextBtn.innerHTML = `<button class="btn btn-lang" style="--lang:${lang.color}">${g.speakIdx + 1 < unit.speaking.length ? "下一句" : "完成，领取护照印章"} ${U.ico("right")}</button>`;
        U.qs("button", nextBtn).addEventListener("click", () => { g.speakIdx++; renderSpeak(); });
      }

      if (!U.ASR.supported) {
        nextBtn.innerHTML = `<div class="srs-btns">
          <button class="btn again" data-s="45">没读好</button>
          <button class="btn" data-s="70">还可以</button>
          <button class="btn good" data-s="92">读得很好</button>
        </div>`;
        U.qsa("button", nextBtn).forEach((b) => b.addEventListener("click", () => done(+b.dataset.s, "（自评）")));
        return;
      }

      const mic = U.qs("#mic", stage);
      mic.innerHTML = U.ico("mic");
      mic.addEventListener("click", async () => {
        if (mic.classList.contains("rec")) return;
        mic.classList.add("rec");
        hud.innerHTML = `<div class="rec-hud"><span class="rec-bars"><i></i><i></i><i></i><i></i><i></i></span><span class="small">正在聆听，请朗读…（再点一次可提前结束）</span></div>`;
        let settled = false;
        const finish = (score, heard) => { if (!settled) { settled = true; done(score, heard); } };
        try {
          const res = await U.ASR.recognize(lang.asrLang, {
            onPartial: (t) => { U.qs(".small", hud) && (U.qs(".small", hud).textContent = "听到：" + t); }
          });
          mic.classList.remove("rec");
          if (hud.querySelector(".rec-hud")) hud.innerHTML = "";
          if (!res.transcript) { U.toast("没听清，请再试一次", "mic"); return; }
          finish(U.similarity(sp.t, res.transcript), res.transcript);
        } catch (e) {
          mic.classList.remove("rec");
          if (hud.querySelector(".rec-hud")) hud.innerHTML = "";
          U.toast(e.message || "识别失败", "x");
          if ((e.message || "").includes("权限") || (e.message || "").includes("麦克风")) {
            nextBtn.innerHTML = `<div class="srs-btns">
              <button class="btn again" data-s="45">没读好</button>
              <button class="btn" data-s="70">还可以</button>
              <button class="btn good" data-s="92">读得很好</button></div>`;
            U.qsa("button", nextBtn).forEach((b) => b.addEventListener("click", () => done(+b.dataset.s, "（自评）")));
          }
        }
      });
    }

    /* ---------- 5 结业护照 ---------- */
    function finish() {
      setStep(5);
      const total = g.r.gT + g.r.lT;
      const right = g.r.gR + g.r.lR;
      const quizScore = total ? Math.round((right / total) * 100) : 100;
      const speakAvg = g.r.speak.length ? Math.round(g.r.speak.reduce((a, b) => a + b, 0) / g.r.speak.length) : 0;
      const lessonScore = Math.round(quizScore * 0.7 + speakAvg * 0.3);
      const perfect = lessonScore >= 95;
      const xpBase = 50, bonus = perfect ? 25 : (lessonScore >= 80 ? 12 : 0);
      const key = lang.code + "/" + level.id + "/" + unit.id;
      S.completeLesson(uid, lang.code, level.id, unit.id, lessonScore);
      const xpRes = S.addXP(uid, xpBase + bonus, "完成课程「" + unit.title + "」", "book");
      const newly = S.checkBadges(uid);
      const streak = S.streakOf(S.pro(uid));

      const nextUnit = findNextUnit();
      function findNextUnit() {
        let lvI = lang.levels.indexOf(level), uI = level.units.indexOf(unit);
        uI++;
        if (uI >= level.units.length) { lvI++; uI = 0; }
        if (lvI >= lang.levels.length) return null;
        return { lv: lang.levels[lvI], u: lang.levels[lvI].units[uI] };
      }

      stage.innerHTML = `<div class="stage-in">
        <div class="passport" style="--lang:${lang.color}">
          <div class="pp-head">
            <span class="t">LINGUAVE·RSE PASSPORT · 语言护照</span>
            <span class="t">${level.name.split(" ·")[0].toUpperCase()}</span>
          </div>
          <div class="pp-body">
            <span class="stamp seal big" style="color:${lang.color};border-color:${lang.color}">${lang.stamp}</span>
            <div class="pp-title">${U.esc(unit.title)}</div>
            <div class="small muted">已盖印 · ${S.today()} · ${lang.name} ${level.name.split(" ·")[0]}</div>
            <div class="pp-stats">
              <div><b>${lessonScore}</b><span>单元得分</span></div>
              <div><b>${quizScore}%</b><span>答题正确率</span></div>
              <div><b>${speakAvg}</b><span>跟读均分</span></div>
              <div><b class="xp-got">+${xpBase + bonus} XP</b><span>经验值</span></div>
            </div>
            ${perfect ? `<div class="tag accent" style="--lang:${lang.color}">${U.ico("star")} 满分单元！额外 +25 XP</div>` : lessonScore >= 80 ? `<div class="tag">${U.ico("spark")} 优秀表现，额外 +12 XP</div>` : ""}
            <div class="small muted" style="margin-top:10px">连续学习 ${streak} 天 · 词汇已按记忆曲线排入复习计划</div>
            <div class="row" style="justify-content:center;margin-top:18px;flex-wrap:wrap">
              ${nextUnit ? `<button class="btn btn-lang" id="next-unit" style="--lang:${lang.color}">下一单元：${U.esc(nextUnit.u.title.split(" ·")[0])} ${U.ico("right")}</button>` : ""}
              <button class="btn btn-ghost" id="back-courses">返回课程地图</button>
              <button class="btn" id="share-checkin">${U.ico("users")} 打卡到社区</button>
            </div>
          </div>
        </div>
      </div>`;

      U.confetti(perfect ? 40 : 22);
      U.toast("护照盖章成功！+" + (xpBase + bonus) + " XP", "stamp" in U.icons ? "spark" : "star");
      if (xpRes.leveledUp) { setTimeout(() => { U.toast("称号晋升 →「" + xpRes.rank.title + "」", "crown"); U.confetti(30); }, 900); }
      newly.forEach((b, i) => setTimeout(() => { U.toast("解锁成就：「" + b.name + "」", "trophy"); U.confetti(16); }, 1400 + i * 800));

      const nu = U.qs("#next-unit", stage);
      if (nu) nu.addEventListener("click", () => U.Router.go("#/lesson/" + lang.code + "/" + nextUnit.lv.id + "/" + nextUnit.u.id));
      U.qs("#back-courses", stage).addEventListener("click", () => U.Router.go("#/courses?lang=" + lang.code));
      U.qs("#share-checkin", stage).addEventListener("click", () => {
        S.addPost(uid, user, `完成 ${lang.name} 单元「${unit.title}」，得分 ${lessonScore}，连续学习 ${streak} 天！护照又添一枚新印章。`, { streak, words: S.wordCounts(uid, lang.code).total, lang: lang.name });
        U.toast("打卡已发布到社区", "message");
      });
    }

    renderIntro();
  };
})();
