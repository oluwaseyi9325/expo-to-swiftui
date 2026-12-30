/* Expo to SwiftUI: renderer, router, progress and iPhone-preview interactions. */
(() => {
  "use strict";
  const G = window.GUIDE;
  const ICONS = window.ICONS || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  // ---------- data ----------
  const secIndex = Object.fromEntries(G.sections.map((s, i) => [s.key, i]));
  const pages = G.pages
    .filter((p) => p && p.id && secIndex[p.section] !== undefined)
    .sort((a, b) => secIndex[a.section] - secIndex[b.section] || (a.order ?? 99) - (b.order ?? 99));
  const byId = Object.fromEntries(pages.map((p) => [p.id, p]));
  const sectionPages = (key) => pages.filter((p) => p.section === key);

  // ---------- inline markdown ----------
  function md(s) {
    const codes = [];
    let out = esc(s).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s.,;:!?)]|$)/g, "$1<em>$2</em>");
    out = out.replace(/\[([^\]]+)\]\((#[a-z0-9-]+|https:\/\/[^\s)]+)\)/g, (_, t, h) =>
      h.startsWith("#") ? `<a href="${h}">${t}</a>` : `<a href="${h}" target="_blank" rel="noopener">${t}</a>`);
    return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
  }
  const paras = (s) => String(s ?? "").split(/\n\s*\n/).map((p) => `<p>${md(p.trim())}</p>`).join("");

  // ---------- syntax highlighting ----------
  const LANG = { swift: "swift", tsx: "typescript", ts: "typescript", js: "javascript", jsx: "javascript", bash: "bash", sh: "bash", json: "json", xml: "xml", plist: "xml", text: "plaintext" };
  function hl(code, lang) {
    const l = LANG[lang] || "plaintext";
    if (window.hljs && l !== "plaintext" && hljs.getLanguage(l)) {
      try { return hljs.highlight(code, { language: l, ignoreIllegals: true }).value; } catch (e) { /* fall through */ }
    }
    return esc(code);
  }
  const LABEL = { swift: "SwiftUI", tsx: "React Native", ts: "TypeScript", js: "JavaScript", jsx: "React Native", bash: "Terminal", sh: "Terminal", json: "JSON", xml: "XML", plist: "Info.plist", text: "Text" };
  const COMPILED = new Set(["ios", "view", "run"]);

  function pane({ code, lang, label, file, checked, kind }) {
    const k = kind || (lang === "swift" ? "sw" : ["tsx", "jsx", "ts", "js"].includes(lang) ? "rn" : "");
    return `<div class="pane ${k}">
      <div class="pane-head"><span class="pane-label">${esc(label || LABEL[lang] || lang)}</span>${file ? `<span class="pane-file">${esc(file)}</span>` : ""}${checked ? `<span class="pane-ok" title="Checked with the Swift compiler for iOS 27">${CHECK_SVG}Compiles</span>` : ""}<button class="copy" type="button">Copy</button></div>
      <pre><code>${hl(String(code).replace(/\s+$/, ""), lang)}</code></pre></div>`;
  }

  // ---------- iPhone preview ----------
  const STATUS = `<div class="status"><span>9:41</span><span class="si">
    <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg>
    <svg viewBox="0 0 16 12"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.3 10.3 0 0 0 8 .4 10.3 10.3 0 0 0 .8 3.3L2 4.6a8.5 8.5 0 0 1 6-2.4zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3A6.6 6.6 0 0 0 8 4a6.6 6.6 0 0 0-4.7 1.8l1.3 1.3C5.5 6.3 6.7 5.8 8 5.8zm0 3.5c-.4 0-.8.1-1.1.4L8 11.6l1.1-1.9c-.3-.3-.7-.4-1.1-.4z"/></svg>
    <svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="18" height="8" rx="2"/><path d="M25 4v4c.8-.3 1.3-1.1 1.3-2S25.8 4.3 25 4z" opacity=".5"/></svg></span></div>`;
  function previewHTML(b) {
    const cap = b.caption ? `<figcaption>${md(b.caption)}</figcaption>` : "";
    if ((b.frame || "phone") === "bare") return `<figure class="preview"><div class="canvas ios ${b.plain ? "plain" : ""}">${b.html}</div>${cap}</figure>`;
    return `<figure class="preview"><div class="phone ios ${b.screen === "lock" ? "lock" : ""}" style="--h:${Number(b.height) || 760}px"><div class="screen ${b.plain ? "plain" : ""}">${STATUS}<div class="island"></div><div class="phone-body">${b.html}</div><div class="home-ind"></div></div></div>${cap}</figure>`;
  }

  function symbols(root) {
    $$("i.sym[data-s]", root).forEach((el) => {
      if (el.firstChild) return;
      const name = el.dataset.s;
      const base = name.replace(/\.fill$/, "");
      const path = ICONS[name] || ICONS[base] || ICONS["circle"];
      el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
      if (name.endsWith(".fill")) el.classList.add("fill");
    });
  }

  function setBound(ph, key, value) {
    $$(`[data-out="${key}"]`, ph).forEach((o) => { o.textContent = value === "" ? (o.dataset.empty || "") : value; });
  }
  function showWhen(ph, key, on) {
    $$(`[data-show="${key}"]`, ph).forEach((o) => { o.hidden = !on; });
    $$(`[data-hide="${key}"]`, ph).forEach((o) => { o.hidden = on; });
  }
  function rangeText(r) {
    const step = String(r.step || "1");
    const dec = step.includes(".") ? step.split(".")[1].length : 0;
    return Number(r.value).toFixed(dec) + (r.dataset.suffix || "");
  }
  function paintRange(r) {
    const min = +r.min || 0, max = r.max === "" ? 100 : +r.max;
    r.style.setProperty("--p", ((+r.value - min) / (max - min || 1)) * 100 + "%");
  }
  function openLayer(layer) {
    if (!layer) return;
    layer.classList.add("open");
    const ms = +layer.dataset.autoclose;
    if (ms) { clearTimeout(layer._t); layer._t = setTimeout(() => layer.classList.remove("open"), ms); }
  }

  function wirePhone(ph) {
    if (ph._wired) return; ph._wired = true;
    $$("input.ios-slider", ph).forEach((r) => { paintRange(r); if (r.dataset.bind) setBound(ph, r.dataset.bind, rangeText(r)); });
    const screens = $$(".ios-screen", ph);
    if (screens.length) { const first = screens.find((s) => s.classList.contains("top")) || screens[0]; screens.forEach((s) => s.classList.toggle("top", s === first)); ph._stack = [first]; }
    const auto = $$(".ios-layer[data-autoclose]", ph);
    if (auto.length && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { auto.forEach((l) => l.classList.contains("open") && openLayer(l)); io.disconnect(); } }), { threshold: .4 });
      io.observe(ph);
    } else auto.forEach((l) => l.classList.contains("open") && openLayer(l));

    ph.addEventListener("click", (e) => {
      const t = e.target;
      if (t.closest("a[href='#']")) e.preventDefault();
      const tog = t.closest(".ios-toggle");
      if (tog && !tog.disabled) {
        const on = tog.getAttribute("aria-checked") !== "true";
        tog.setAttribute("aria-checked", String(on));
        if (tog.dataset.bind) { setBound(ph, tog.dataset.bind, on ? (tog.dataset.on || "On") : (tog.dataset.off || "Off")); showWhen(ph, tog.dataset.bind, on); }
      }
      const segBtn = t.closest(".ios-seg button");
      if (segBtn) {
        const seg = segBtn.closest(".ios-seg");
        $$("button", seg).forEach((b) => b.setAttribute("aria-pressed", String(b === segBtn)));
        if (seg.dataset.bind) { setBound(ph, seg.dataset.bind, segBtn.dataset.value || segBtn.textContent.trim()); $$(`[data-case^="${seg.dataset.bind}:"]`, ph).forEach((o) => { o.hidden = o.dataset.case !== seg.dataset.bind + ":" + (segBtn.dataset.value || segBtn.textContent.trim()); }); }
      }
      const tab = t.closest("[data-tab]");
      if (tab) {
        // Keep every tab bar in this phone in sync, even when the tap came from a button outside the bar.
        $$(".ios-tabbar [data-tab]", ph).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab.dataset.tab)));
        $$("[data-pane]", ph).forEach((p) => { p.hidden = p.dataset.pane !== tab.dataset.tab; });
      }
      const go = t.closest("[data-go]");
      if (go && ph._stack) {
        const id = go.dataset.go;
        let target, back = false;
        if (id === "back") { if (ph._stack.length > 1) { ph._stack.pop(); back = true; } target = ph._stack[ph._stack.length - 1]; }
        else if (id === "root") { ph._stack = ph._stack.slice(0, 1); back = true; target = ph._stack[0]; }
        else { target = $(`.ios-screen[data-screen="${id}"]`, ph); if (target) ph._stack.push(target); }
        if (target) {
          $$(".ios-screen", ph).forEach((s) => s.classList.remove("top", "popped", "anim"));
          void target.offsetWidth;
          target.classList.add("top", "anim"); if (back) target.classList.add("popped");
          const body = target.closest(".phone-body"); if (body) body.scrollTop = 0;
        }
      }
      const opener = t.closest("[data-open]");
      if (opener) openLayer($(`.ios-layer[data-layer="${opener.dataset.open}"]`, ph));
      const closer = t.closest("[data-close]");
      if (closer) {
        const name = closer.dataset.close;
        const layer = name ? $(`.ios-layer[data-layer="${name}"]`, ph) : closer.closest(".ios-layer");
        if (layer) layer.classList.remove("open");
      }
      if (t.classList.contains("ios-layer") && !t.classList.contains("notif") && !t.classList.contains("splash")) t.classList.remove("open");
      const inc = t.closest("[data-inc],[data-dec]");
      if (inc) {
        const key = inc.dataset.inc || inc.dataset.dec;
        const out = $(`[data-out="${key}"]`, ph);
        if (out) {
          const step = +(inc.dataset.step || 1);
          let v = (parseFloat(out.textContent) || 0) + (inc.dataset.inc ? step : -step);
          if (out.dataset.min !== undefined) v = Math.max(+out.dataset.min, v);
          if (out.dataset.max !== undefined) v = Math.min(+out.dataset.max, v);
          out.textContent = String(+v.toFixed(2));
        }
      }
      const sw = t.closest("[data-swap]");
      if (sw) {
        const [a, b] = sw.dataset.swap.split("|");
        const lab = sw.querySelector("[data-swap-label]") || sw;
        const on = !sw.classList.contains("swapped");
        sw.classList.toggle("swapped", on);
        lab.textContent = on ? b : a;
        if (sw.dataset.swapClass) { const [ca, cb] = sw.dataset.swapClass.split("|"); if (ca) sw.classList.toggle(ca, !on); if (cb) sw.classList.toggle(cb, on); }
      }
      const chk = t.closest("[data-check]");
      if (chk) { const box = chk.querySelector(".ios-check") || chk; box.classList.toggle("on"); const s = box.querySelector(".sym"); if (s) s.hidden = !box.classList.contains("on"); }
    });
    ph.addEventListener("input", (e) => {
      const t = e.target;
      if (t.matches("input.ios-slider")) { paintRange(t); if (t.dataset.bind) setBound(ph, t.dataset.bind, rangeText(t)); }
      else if (t.dataset && t.dataset.bind) setBound(ph, t.dataset.bind, t.value);
    });
    ph.addEventListener("submit", (e) => e.preventDefault());
  }
  function wire(root) {
    symbols(root);
    $$(".phone, .canvas", root).forEach(wirePhone);
    $$(".copy", root).forEach((btn) => btn.addEventListener("click", async () => {
      const code = btn.closest(".pane, .code").querySelector("pre").innerText;
      try { await navigator.clipboard.writeText(code); btn.textContent = "Copied"; }
      catch (e) { const r = document.createRange(); r.selectNodeContents(btn.closest(".pane").querySelector("pre")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = "Selected"; }
      setTimeout(() => (btn.textContent = "Copy"), 1600);
    }));
    $$(".quiz", root).forEach((q) => {
      const answer = +q.dataset.answer;
      $$(".quiz-opts button", q).forEach((b, i) => b.addEventListener("click", () => {
        $$(".quiz-opts button", q).forEach((x, j) => { x.disabled = true; if (j === answer) x.classList.add("right"); });
        if (i !== answer) b.classList.add("wrong");
        const why = $(".quiz-why", q); why.hidden = false;
        why.firstElementChild.textContent = i === answer ? "Correct." : "Not quite.";
      }));
    });
  }

  // ---------- blocks ----------
  const ICON = {
    tip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    rn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>'
  };
  const R = {
    h: (b, ctx) => { const id = ctx.uid(b.text); ctx.toc.push({ id, text: b.text }); return `<h2 id="${id}">${md(b.text)}</h2>`; },
    h3: (b) => `<h3>${md(b.text)}</h3>`,
    p: (b) => paras(b.text),
    list: (b) => `<ul>${b.items.map((i) => `<li>${md(i)}</li>`).join("")}</ul>`,
    steps: (b) => `<ol class="steps">${b.items.map((i) => `<li><div>${md(i)}</div></li>`).join("")}</ol>`,
    tip: (b) => `<div class="callout tip"><b>${ICON.tip}${esc(b.title || "Tip")}</b>${paras(b.text)}</div>`,
    warn: (b) => `<div class="callout warn"><b>${ICON.warn}${esc(b.title || "Watch out")}</b>${paras(b.text)}</div>`,
    rn: (b) => `<div class="callout rn"><b>${ICON.rn}${esc(b.title || "Coming from React Native")}</b>${paras(b.text)}</div>`,
    code: (b) => {
      const out = b.output ? `<div class="output"><div class="pane-head">Output</div><pre>${esc(b.output)}</pre></div>` : "";
      const p = pane({ code: b.code, lang: b.lang || "swift", file: b.file, label: b.label, checked: (b.lang || "swift") === "swift" && COMPILED.has(b.check) });
      return `<div class="code-block">${out ? p.replace(/<\/div>\s*$/, out + "</div>") : p}${b.note ? `<p class="code-note">${md(b.note)}</p>` : ""}</div>`;
    },
    compare: (b) => `<div class="compare">${b.title ? `<div class="compare-title">${md(b.title)}</div>` : ""}<div class="panes">${pane({ code: b.rn, lang: b.rnLang || "tsx", file: b.rnFile })}${pane({ code: b.swift, lang: "swift", file: b.swiftFile, checked: COMPILED.has(b.check) })}</div>${b.note ? `<p class="compare-note">${md(b.note)}</p>` : ""}</div>`,
    preview: (b) => previewHTML(b),
    map: (b) => `${b.title ? `<div class="table-title">${md(b.title)}</div>` : ""}<div class="map-wrap"><table class="map"><thead><tr><th>React Native</th><th>SwiftUI</th><th>Notes</th></tr></thead><tbody>${b.rows.map((r) => `<tr><td>${md(r[0])}</td><td>${md(r[1])}</td><td>${md(r[2] || "")}</td></tr>`).join("")}</tbody></table></div>`,
    table: (b) => `${b.title ? `<div class="table-title">${md(b.title)}</div>` : ""}<div class="table-wrap"><table><thead><tr>${b.head.map((h) => `<th>${md(h)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${md(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`,
    exercise: (b) => `<div class="exercise"><div class="ex-label">Try it</div><h3>${md(b.title)}</h3>${paras(b.prompt)}${b.hint ? `<details class="reveal"><summary>Show a hint</summary>${paras(b.hint)}</details>` : ""}<details class="reveal"><summary>Show the solution</summary>${pane({ code: b.solution, lang: b.lang || "swift", checked: COMPILED.has(b.check) })}${b.explain ? paras(b.explain) : ""}</details></div>`,
    quiz: (b) => `<div class="quiz" data-answer="${b.answer}"><div class="quiz-label">Quick check</div><p class="quiz-q">${md(b.q)}</p><div class="quiz-opts">${b.options.map((o) => `<button type="button">${md(o)}</button>`).join("")}</div><div class="quiz-why" hidden><b></b> ${md(b.why || "")}</div></div>`
  };
  // Wide blocks escape the 720px reading column.
  const WIDE = new Set(["compare", "preview", "map"]);

  // ---------- progress (local, synced to db when available) ----------
  const LS = "expo-to-swiftui-progress-v1";
  let done = new Set();
  try { done = new Set(JSON.parse(localStorage.getItem(LS) || "[]")); } catch (e) { /* storage blocked */ }
  let remote = null, remoteReady = false, syncState = "local";
  const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify([...done])); } catch (e) { /* ignore */ } };
  function pushRemote() {
    if (!remote || !remoteReady) return;
    remote.set({ done: [...done].filter((id) => byId[id]), updatedAt: new Date().toISOString() }).catch(() => {});
  }
  function setDone(id, on) { on ? done.add(id) : done.delete(id); saveLocal(); pushRemote(); paintProgress(); }
  async function initSync() {
    try {
      if (!window.claude || !window.claude.use) return;
      const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      if (!db || !user) return;
      const uid = await user.id();
      if (!uid) return;
      remote = db.doc("data/users/" + uid + "/progress");
      remote.onSnapshot((snap) => {
        const cached = snap.metadata && snap.metadata.fromCache;
        const theirs = snap.exists ? (snap.data().done || []) : [];
        if (!remoteReady) {
          if (cached) return; // wait for the server's answer before merging
          remoteReady = true; syncState = "synced";
          const merged = new Set([...done, ...theirs]);
          const changed = merged.size !== theirs.length;
          done = merged; saveLocal();
          if (changed) pushRemote();
        } else {
          done = new Set(theirs); saveLocal();
        }
        paintProgress();
      }, () => { syncState = "local"; paintProgress(); });
    } catch (e) { /* stay local */ }
  }

  // ---------- nav ----------
  let query = "";
  function pageText(p) {
    return [p.title, p.summary, ...(p.rn || []), ...(p.swift || []), ...(p.blocks || []).filter((b) => b.t === "h").map((b) => b.text)].join(" ").toLowerCase();
  }
  const searchIndex = Object.fromEntries(pages.map((p) => [p.id, pageText(p)]));
  function renderNav() {
    const cur = currentId();
    const q = query.trim().toLowerCase();
    let html = "";
    let any = false;
    G.sections.forEach((s) => {
      const list = sectionPages(s.key).filter((p) => !q || q.split(/\s+/).every((w) => searchIndex[p.id].includes(w)));
      if (!list.length) return;
      any = true;
      const d = list.filter((p) => done.has(p.id)).length;
      html += `<div class="nav-sec"><div class="nav-sec-title"><span>${esc(s.title)}</span><span>${d}/${list.length}</span></div>`;
      html += list.map((p) => `<a class="nav-item ${done.has(p.id) ? "done" : ""}" href="#${p.id}" ${p.id === cur ? 'aria-current="page"' : ""}><span class="dot"></span><span>${esc(p.navTitle || p.title)}${p.rn && p.rn.length ? `<span class="rnname">${esc(p.rn.slice(0, 3).join(", "))}</span>` : ""}</span></a>`).join("");
      html += `</div>`;
    });
    $("#navList").innerHTML = any ? html : `<p class="nav-empty">Nothing matches "${esc(query)}". Try a React Native name like FlatList or Switch.</p>`;
  }
  function paintProgress() {
    const n = pages.length, d = pages.filter((p) => done.has(p.id)).length;
    $("#overallText").textContent = `${d} of ${n} pages done`;
    $("#overallBar").style.width = n ? (d / n) * 100 + "%" : "0";
    renderNav();
    const btn = $("#doneBtn");
    if (btn) { const on = done.has(btn.dataset.id); btn.setAttribute("aria-pressed", String(on)); $(".lbl", btn).textContent = on ? "Done" : "Mark as done"; }
    const note = $("#syncNote");
    if (note) note.textContent = syncState === "synced" ? "Your progress is saved to your Claude account." : "Your progress is saved in this browser.";
    $$(".sec-card[data-sec]").forEach((c) => {
      const list = sectionPages(c.dataset.sec); const dd = list.filter((p) => done.has(p.id)).length;
      $(".bar i", c).style.width = list.length ? (dd / list.length) * 100 + "%" : "0";
      $(".pages", c).textContent = `${dd} of ${list.length} pages done`;
    });
  }

  // ---------- pages ----------
  function currentId() { const h = decodeURIComponent(location.hash.slice(1)); return byId[h] ? h : "home"; }

  function renderPage(p) {
    const used = new Set();
    const ctx = { toc: [], uid: (t) => { let id = slug(t) || "section"; while (used.has(id) || byId[id] || id === "home") id += "-x"; used.add(id); return id; } };
    const sec = G.sections[secIndex[p.section]];
    const i = pages.indexOf(p), prev = pages[i - 1], next = pages[i + 1];
    let html = `<div class="crumbs"><a href="#home">Guide</a><span>/</span><span>${esc(sec.title)}</span></div>
      <h1>${md(p.title)}</h1><p class="lede">${md(p.summary || "")}</p>
      <div class="meta">${(p.rn || []).map((n) => `<span class="chip rn">${esc(n)}</span>`).join("")}${p.rn && p.rn.length && p.swift && p.swift.length ? '<span class="arrow" aria-hidden="true">→</span>' : ""}${(p.swift || []).map((n) => `<span class="chip sw">${esc(n)}</span>`).join("")}${p.minutes ? `<span class="chip time">${p.minutes} min</span>` : ""}</div>`;
    (p.blocks || []).forEach((b) => {
      const fn = R[b.t];
      if (!fn) return;
      const out = fn(b, ctx);
      html += WIDE.has(b.t) ? out : out;
    });
    html += `<div class="page-end"><button class="done-btn" id="doneBtn" data-id="${p.id}" type="button" aria-pressed="false"><span class="box">${CHECK_SVG}</span><span class="lbl">Mark as done</span></button><p class="sync-note" id="syncNote"></p>
      <div class="pager">${prev ? `<a class="prev" href="#${prev.id}"><small>Previous</small><span>${esc(prev.navTitle || prev.title)}</span></a>` : ""}${next ? `<a class="next" href="#${next.id}"><small>Next</small><span>${esc(next.navTitle || next.title)}</span></a>` : ""}</div></div>`;
    const doc = $("#doc");
    doc.innerHTML = html;
    // mark wide wrappers so the reading column can let them out
    $$(".compare, .preview", doc).forEach((el) => el.classList.add("wide"));
    $$(".map-wrap", doc).forEach((el) => el.classList.add("wide"));
    wire(doc);
    $("#doneBtn").addEventListener("click", (e) => setDone(p.id, !done.has(p.id)));
    renderToc(ctx.toc);
    document.title = `${p.navTitle || p.title.replace(/<[^>]+>/g, "")} · Expo to SwiftUI`;
  }

  let spy = null;
  function renderToc(items) {
    const app = $("#app"), toc = $("#toc");
    if (spy) { spy.disconnect(); spy = null; }
    if (items.length < 2) { app.classList.remove("has-toc"); toc.innerHTML = ""; return; }
    app.classList.add("has-toc");
    toc.innerHTML = `<h4>On this page</h4>` + items.map((t) => `<a href="#${t.id}" data-to="${t.id}">${md(t.text)}</a>`).join("");
    $$("a", toc).forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); const el = document.getElementById(a.dataset.to); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }));
    const links = Object.fromEntries($$("a", toc).map((a) => [a.dataset.to, a]));
    spy = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { $$("a", toc).forEach((a) => a.classList.remove("on")); const l = links[en.target.id]; if (l) l.classList.add("on"); } });
    }, { rootMargin: "0px 0px -70% 0px" });
    items.forEach((t) => { const el = document.getElementById(t.id); if (el) spy.observe(el); });
  }

  // ---------- home ----------
  // Line-by-line translation. Each line is [text, group]; hovering a group lights it up on both sides.
  const T_RN = [
    ["export function ProfileCard() {", 1],
    ["  const [following, setFollowing] = useState(false);", 2],
    ["", 0],
    ["  return (", 3],
    ["    <View style={styles.card}>", 4],
    ["      <Image source={avatar} style={styles.avatar} />", 5],
    ["      <Text style={styles.name}>Ada Lovelace</Text>", 6],
    ["      <Pressable", 7],
    ["        style={styles.button}", 8],
    ["        onPress={() => setFollowing(!following)}>", 9],
    ["        <Text>{following ? \"Following\" : \"Follow\"}</Text>", 7],
    ["      </Pressable>", 7],
    ["    </View>", 4],
    ["  );", 3],
    ["}", 1],
    ["", 0],
    ["const styles = StyleSheet.create({", 10],
    ["  card: { alignItems: \"center\", gap: 8, padding: 16 },", 4],
    ["  avatar: { width: 72, height: 72, borderRadius: 36 },", 5],
    ["  name: { fontSize: 17, fontWeight: \"600\" },", 6],
    ["  button: { backgroundColor: \"#007AFF\", borderRadius: 99 },", 8],
    ["});", 10]
  ];
  const T_SW = [
    ["struct ProfileCard: View {", 1],
    ["    @State private var following = false", 2],
    ["", 0],
    ["    var body: some View {", 3],
    ["        VStack(spacing: 8) {", 4],
    ["            Image(\"avatar\")", 5],
    ["                .resizable()", 5],
    ["                .frame(width: 72, height: 72)", 5],
    ["                .clipShape(.circle)", 5],
    ["            Text(\"Ada Lovelace\")", 6],
    ["                .font(.headline)", 6],
    ["            Button(following ? \"Following\" : \"Follow\") {", 7],
    ["                following.toggle()", 9],
    ["            }", 7],
    ["            .buttonStyle(.borderedProminent)", 8],
    ["        }", 4],
    ["        .padding(16)", 4],
    ["    }", 3],
    ["}", 1]
  ];
  const T_NOTE = {
    1: "<b>A component is a struct.</b> <code>function ProfileCard()</code> becomes <code>struct ProfileCard: View</code>. The <code>: View</code> part is a protocol, a bit like a TypeScript interface the struct promises to follow.",
    2: "<b>useState becomes @State.</b> You get one variable instead of a value and a setter. Change it directly and SwiftUI redraws the screen.",
    3: "<b>The return becomes <code>body</code>.</b> SwiftUI calls <code>body</code> to get the UI, the same way React calls your function to get JSX.",
    4: "<b>View with flex column becomes VStack.</b> Spacing and padding are arguments and modifiers on the view, not a separate style object.",
    5: "<b>Style props become modifiers.</b> <code>width</code>, <code>height</code> and <code>borderRadius</code> turn into <code>.frame()</code> and <code>.clipShape(.circle)</code>, chained right under the view.",
    6: "<b>Text works almost the same.</b> Instead of <code>fontSize</code> and <code>fontWeight</code>, you pick a text style like <code>.headline</code>, which also scales with the user's font size setting.",
    7: "<b>Pressable becomes Button.</b> The label goes first and the action goes in the trailing <code>{ }</code> block, like an <code>onPress</code> function.",
    8: "<b>Button styling is built in.</b> <code>.borderedProminent</code> gives you the standard filled iOS button, so there is no colour or radius to set by hand.",
    9: "<b>No setter needed.</b> <code>setFollowing(!following)</code> becomes <code>following.toggle()</code>, which flips a Bool in place.",
    10: "<b>No StyleSheet at all.</b> In SwiftUI the styles live on the views themselves. To reuse a style you write a view modifier or a small view."
  };

  function translatorPane(lines, kind) {
    const lang = kind === "rn" ? "tsx" : "swift";
    const body = lines.map(([text, g]) => `<span class="tl ${g ? "g" : ""}" data-g="${g}" ${g ? 'tabindex="0"' : ""}>${text ? hl(text, lang) : " "}</span>`).join("");
    return `<div class="pane ${kind}"><div class="pane-head"><span class="pane-label">${kind === "rn" ? "React Native" : "SwiftUI"}</span><span class="pane-file">${kind === "rn" ? "ProfileCard.tsx" : "ProfileCard.swift"}</span>${kind === "sw" ? `<span class="pane-ok">${CHECK_SVG}Compiles</span>` : ""}</div><pre><code>${body}</code></pre></div>`;
  }

  const SHIFTS = [
    ["Components are structs", "Each screen or piece of UI is a small <code>struct</code> with a <code>body</code>. They are cheap, so you make lots of them."],
    ["Styles are modifiers, and order matters", "<code>.padding().background(.blue)</code> and <code>.background(.blue).padding()</code> look different. Read modifiers top to bottom, like wrapping layers."],
    ["No flexbox", "Layout is <code>VStack</code>, <code>HStack</code>, <code>ZStack</code>, <code>Spacer</code> and <code>.frame()</code>. A parent offers space, the child picks its size."],
    ["State is a property wrapper", "<code>@State</code>, <code>@Binding</code>, <code>@Observable</code> and <code>@Environment</code> replace <code>useState</code>, prop callbacks, stores and Context."],
    ["You get the native look for free", "Lists, forms, toggles, sheets, tabs and navigation look and feel like iOS without extra libraries."],
    ["Swift is strict, and that helps", "Types are checked when you build. Optionals (<code>String?</code>) replace <code>undefined</code> checks, and the compiler catches most mistakes before you run."],
    ["Previews replace Fast Refresh", "The <code>#Preview</code> canvas in Xcode updates as you type, and you can preview many states side by side."],
    ["No over-the-air updates", "There is no EAS Update for a native Swift app. Every change ships as a new build through TestFlight and the App Store."]
  ];

  function renderHome() {
    const doc = $("#doc");
    const phone = previewHTML({ height: 470, html: `
      <div class="ios-nav"><div class="large">Profile</div></div>
      <div class="pad-h"><div class="ios-card vstack" style="--gap:8px;padding:16px">
        <div class="ios-avatar lg" style="--img:linear-gradient(135deg,#F6D365,#FDA085)">AL</div>
        <div class="t-headline">Ada Lovelace</div>
        <button class="ios-btn prominent" data-swap="Follow|Following" data-swap-class="prominent|gray"><span data-swap-label>Follow</span></button>
      </div></div>` });
    doc.innerHTML = `
      <section class="hero">
        <div class="hero-eyebrow"><span class="rn">React Native</span><span aria-hidden="true">→</span><span class="sw">SwiftUI</span><span aria-hidden="true">·</span><span>${pages.length} pages · iOS 27 · Xcode 27</span></div>
        <h1>You already build apps. Now build them <em>natively</em>.</h1>
        <p class="lede">A SwiftUI guide written for Expo and React Native developers. Every topic shows the React Native code you know next to the SwiftUI code that does the same job, with an iPhone preview of the result.</p>
        <div class="hero-actions"><a class="btn primary" href="#${(pages[0] || {}).id || "home"}">Start with setup</a><a class="btn" href="#cheatsheet">Open the cheat sheet</a></div>
      </section>
      <h2 id="read-one-component">Read one component in both languages</h2>
      <p>Tap or hover any line. The matching line on the other side lights up, and the note explains the change. The phone shows what the SwiftUI code draws. Try the Follow button.</p>
      <div class="translator wide">
        ${translatorPane(T_RN, "rn")}
        ${translatorPane(T_SW, "sw")}
        <div class="tl-side">${phone.replace('<figure class="preview">', '<figure class="preview" style="margin:0!important">')}<div class="tl-note" id="tlNote">Pick a line to see how it translates.</div></div>
      </div>
      <h2 id="eight-big-changes">Eight big changes in how you think</h2>
      <div class="shifts wide">${SHIFTS.map(([t, d]) => `<div class="shift"><b>${t}</b><p>${d}</p></div>`).join("")}</div>
      <h2 id="what-is-inside">What is inside</h2>
      <div class="sec-grid wide">${G.sections.map((s, i) => { const list = sectionPages(s.key); const first = list[0]; return `<a class="sec-card" data-sec="${s.key}" href="#${first ? first.id : "home"}"><span class="n"><span>${String(i + 1).padStart(2, "0")}</span><span>${list.length} pages</span></span><b>${esc(s.title)}</b><p>${esc(s.blurb)}</p><p class="pages"></p><span class="bar"><i></i></span></a>`; }).join("")}</div>
      <h2 id="how-to-use">How to use this guide</h2>
      <ol class="steps"><li><div>Install Xcode and make one empty project first. The <a href="#setup">setup page</a> walks you through it.</div></li><li><div>Read a page, then type the SwiftUI code into your own project. Typing it yourself is how it sticks.</div></li><li><div>Do the <b>Try it</b> exercise at the end of each page before you open the solution.</div></li><li><div>Press <b>Mark as done</b>. Your progress shows in the menu.</div></li><li><div>Lost? Search the menu for the React Native name you know, like <code>FlatList</code> or <code>Switch</code>.</div></li></ol>
      <p class="sync-note" id="syncNote"></p>`;
    $$(".translator .wide, .shifts, .sec-grid", doc).forEach((el) => el.classList.add("wide"));
    wire(doc);
    const note = $("#tlNote");
    const lightUp = (g) => {
      $$(".tl", doc).forEach((l) => l.classList.toggle("hot", g > 0 && +l.dataset.g === g));
      note.innerHTML = T_NOTE[g] || "Pick a line to see how it translates.";
    };
    $$(".tl.g", doc).forEach((l) => {
      l.addEventListener("mouseenter", () => lightUp(+l.dataset.g));
      l.addEventListener("focus", () => lightUp(+l.dataset.g));
      l.addEventListener("click", () => lightUp(+l.dataset.g));
    });
    renderToc([]);
    document.title = "Expo to SwiftUI";
  }

  // ---------- router ----------
  function route() {
    const id = currentId();
    closeNav();
    if (id === "home") renderHome(); else renderPage(byId[id]);
    paintProgress();
    window.scrollTo(0, 0);
  }

  // ---------- mobile nav ----------
  const app = $("#app");
  function closeNav() { app.classList.remove("nav-open"); $("#menuBtn").setAttribute("aria-expanded", "false"); }
  $("#menuBtn").addEventListener("click", () => { const open = !app.classList.contains("nav-open"); app.classList.toggle("nav-open", open); $("#menuBtn").setAttribute("aria-expanded", String(open)); });
  $("#scrim").addEventListener("click", closeNav);
  $("#navList").addEventListener("click", (e) => { if (e.target.closest("a")) closeNav(); });

  // ---------- search ----------
  const search = $("#search");
  search.addEventListener("input", () => { query = search.value; renderNav(); });
  search.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const first = $("#navList a.nav-item"); if (first) { location.hash = first.getAttribute("href"); search.blur(); } }
    if (e.key === "Escape") { search.value = ""; query = ""; renderNav(); search.blur(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); if (innerWidth <= 900) app.classList.add("nav-open"); search.focus(); }
  });

  window.addEventListener("hashchange", route);
  route();
  initSync();
})();
