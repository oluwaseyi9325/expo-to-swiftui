#!/usr/bin/env node
/* Checks content files: schema, preview HTML, links, and compiles every Swift snippet
   with the same settings as a new Xcode 27 iOS app project.

   Usage:
     node tools/check.js content/inputs.js            check one file
     node tools/check.js content/inputs.js slider     check one page in that file
     node tools/check.js --all                        check every content file
     add --no-compile to skip the Swift compiler (fast schema-only pass)
*/
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const os = require("os");
const { execFile } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const NO_COMPILE = args.includes("--no-compile");
const ALL = args.includes("--all");
const positional = args.filter((a) => !a.startsWith("--"));

const indexHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const SECTIONS = [...indexHtml.matchAll(/\{ key: "([a-z]+)"/g)].map((m) => m[1]);
const CSS = (indexHtml.match(/<style>([\s\S]*?)<\/style>/) || [, ""])[1];
const CSS_CLASSES = new Set([...CSS.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]));
const iconCtx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "icons.js"), "utf8"), iconCtx);
const ICONS = new Set(Object.keys(iconCtx.window.ICONS));
const CONTENT_FILES = [...indexHtml.matchAll(/<script src="(content\/[a-z0-9-]+\.js)"><\/script>/g)].map((m) => m[1]);

const RESERVED = new Set(["home", "settings", "sidebar", "customize", "upgrade", "downloads"]);
const BLOCKS = new Set(["h", "h3", "p", "list", "steps", "tip", "warn", "rn", "code", "compare", "preview", "map", "table", "exercise", "quiz"]);
const LANGS = new Set(["swift", "tsx", "ts", "js", "jsx", "bash", "sh", "json", "xml", "plist", "text"]);
const CHECKS = new Set(["ios", "view", "run", "none", "error"]);
const VOID = new Set(["br", "hr", "img", "input", "meta", "link", "source", "wbr", "col", "area", "base", "embed", "param", "track"]);

const SWIFT_FLAGS = ["-swift-version", "5", "-default-isolation", "MainActor",
  "-enable-upcoming-feature", "NonisolatedNonsendingByDefault",
  "-enable-upcoming-feature", "InferIsolatedConformances",
  "-enable-upcoming-feature", "MemberImportVisibility"];
const IOS = ["--sdk", "iphonesimulator", "swiftc", "-typecheck", "-parse-as-library", "-target", "arm64-apple-ios27.0-simulator", ...SWIFT_FLAGS];

function loadFile(rel) {
  const pages = [];
  const ctx = { GUIDE: { add: (p) => pages.push(p) }, window: {}, console };
  ctx.window.GUIDE = ctx.GUIDE;
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  vm.runInNewContext(src, ctx, { filename: rel });
  return pages;
}

// ---------- gather ids across every file (for uniqueness and links) ----------
const allIds = new Map();
for (const f of CONTENT_FILES) {
  if (!fs.existsSync(path.join(ROOT, f))) continue;
  try { for (const p of loadFile(f)) if (p && p.id) allIds.set(p.id, (allIds.get(p.id) || []).concat(f)); } catch (e) { /* reported below */ }
}

const errors = [];
const warnings = [];
const jobs = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const isStr = (v) => typeof v === "string" && v.trim().length > 0;

function checkProse(where, s) {
  if (typeof s !== "string") return;
  if (s.includes("—")) err(where, "uses an em dash (—). Split it into two sentences or use a comma.");
  for (const m of s.matchAll(/\]\((#[^)]*)\)/g)) {
    const id = m[1].slice(1);
    if (!/^[a-z0-9-]+$/.test(id)) err(where, `bad link target "${m[1]}"`);
    else if (!allIds.has(id) && id !== "home") warn(where, `link to #${id}, which no content file defines yet`);
  }
  const ticks = (s.match(/`/g) || []).length;
  if (ticks % 2) err(where, "has an odd number of backticks");
}

function checkHtml(where, html) {
  if (!isStr(html)) return err(where, "preview needs html");
  if (/<script/i.test(html)) err(where, "preview html must not contain <script>");
  if (/\son[a-z]+\s*=/i.test(html)) err(where, "preview html must not use on* event attributes; use the data-* hooks in SCHEMA.md");
  if (/(src|href)\s*=\s*["']?(https?:|\/\/|javascript:)/i.test(html)) err(where, "preview html must not load or link external URLs");
  if (html.includes("—")) err(where, "preview html uses an em dash (—)");
  // balanced tags
  const stack = [];
  const re = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g;
  let m;
  while ((m = re.exec(html))) {
    const tag = m[1].toLowerCase();
    const closing = m[0].startsWith("</");
    if (VOID.has(tag) || m[2] === "/") continue;
    if (!closing) stack.push(tag);
    else {
      const top = stack.pop();
      if (top !== tag) { err(where, `preview html: </${tag}> closes <${top || "nothing"}>`); return; }
    }
  }
  if (stack.length) err(where, `preview html: unclosed <${stack.join(">, <")}>`);
  for (const cm of html.matchAll(/(?:^|\s)class="([^"]*)"/g)) {
    for (const c of cm[1].split(/\s+/).filter(Boolean)) if (!CSS_CLASSES.has(c)) err(where, `preview html uses unknown class "${c}" (see SCHEMA.md for the kit)`);
  }
  for (const sm of html.matchAll(/data-s="([^"]*)"/g)) {
    const name = sm[1].replace(/\.fill$/, "");
    if (!ICONS.has(name)) err(where, `unknown icon "${sm[1]}". Available: see icons.js`);
  }
  for (const im of html.matchAll(/<i\b[^>]*class="[^"]*\bsym\b[^"]*"[^>]*>/g)) if (!/data-s=/.test(im[0])) err(where, "an <i class=\"sym\"> needs data-s");
}

function swiftJob(where, code, mode, extra = {}) {
  if (!CHECKS.has(mode)) return err(where, `check must be one of ${[...CHECKS].join(", ")}`);
  if (mode === "none") { if (!isStr(extra.why)) err(where, 'check "none" needs a "why" explaining why it is not compiled'); return; }
  if (!isStr(code)) return err(where, "empty Swift code");
  if (/\t/.test(code)) warn(where, "uses tab characters; use 4 spaces");
  if (!extra.legacy) for (const [re, use] of OUTDATED) if (re.test(code)) err(where, `uses an outdated API (${re.source.replace(/\\/g, "")}). Use ${use} instead, or set legacy: true on a block that shows the old way on purpose.`);
  jobs.push({ where, code, mode, ...extra });
}
// Soft-deprecated APIs: the compiler does not warn about these, but new code should not use them.
const OUTDATED = [
  [/\bNavigationView\b/, "NavigationStack (or NavigationSplitView)"],
  [/\.foregroundColor\(/, ".foregroundStyle(...)"],
  [/\.cornerRadius\(/, ".clipShape(.rect(cornerRadius: ...))"],
  [/\bObservableObject\b/, "an @Observable class"],
  [/@Published\b/, "a plain var in an @Observable class"],
  [/@StateObject\b/, "@State with an @Observable class"],
  [/@ObservedObject\b/, "a plain let/var of an @Observable class, or @Bindable"],
  [/@EnvironmentObject\b/, "@Environment(MyModel.self)"],
  [/\.environmentObject\(/, ".environment(model)"],
  [/\.tabItem\b/, "Tab(\"Title\", systemImage:) { ... } inside TabView"],
  [/\.navigationBarTitle\(/, ".navigationTitle(...)"],
  [/\.navigationBarItems\(/, ".toolbar { ToolbarItem { ... } }"],
  [/isActive:/, "NavigationLink(value:) with .navigationDestination"],
  [/\.accentColor\(/, ".tint(...)"],
  [/PreviewProvider\b/, "the #Preview macro"],
  [/\.edgesIgnoringSafeArea\(/, ".ignoresSafeArea()"],
  [/\.actionSheet\(/, ".confirmationDialog(...)"],
  [/\bAlert\(title:/, ".alert(\"Title\", isPresented:) { buttons } message: { ... }"],
  [/\.autocapitalization\(/, ".textInputAutocapitalization(...)"],
  [/UIScreen\.main/, "GeometryReader or containerRelativeFrame"],
  [/\.onAppear\s*\{\s*Task\s*\{/, ".task { ... }"]
];

function validatePage(p, file) {
  const W = `${file} > ${p && p.id ? p.id : "(no id)"}`;
  if (!p || typeof p !== "object") return err(W, "GUIDE.add needs an object");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id || "")) err(W, "id must be lowercase letters, digits and hyphens");
  if (RESERVED.has(p.id) || /^comment-/.test(p.id || "")) err(W, `id "${p.id}" is reserved`);
  if ((allIds.get(p.id) || []).length > 1) err(W, `id "${p.id}" is used in ${allIds.get(p.id).join(" and ")}`);
  if (!SECTIONS.includes(p.section)) err(W, `section must be one of ${SECTIONS.join(", ")}`);
  if (typeof p.order !== "number") err(W, "order must be a number");
  if (!isStr(p.title)) err(W, "missing title");
  if (!isStr(p.summary)) err(W, "missing summary");
  checkProse(W + " summary", p.summary); checkProse(W + " title", p.title);
  for (const k of ["rn", "swift"]) if (p[k] !== undefined && !(Array.isArray(p[k]) && p[k].every(isStr))) err(W, `${k} must be an array of strings`);
  if (typeof p.minutes !== "number") err(W, "minutes must be a number");
  if (!Array.isArray(p.blocks) || !p.blocks.length) return err(W, "blocks must be a non-empty array");
  let h2 = 0, ex = 0, quiz = 0, swiftBlocks = 0;
  p.blocks.forEach((b, i) => {
    const B = `${W} block ${i + 1} (${b && b.t})`;
    if (!b || !BLOCKS.has(b.t)) return err(B, `unknown block type. Use one of ${[...BLOCKS].join(", ")}`);
    switch (b.t) {
      case "h": case "h3": if (!isStr(b.text)) err(B, "needs text"); checkProse(B, b.text); if (b.t === "h") h2++; break;
      case "p": case "tip": case "warn": case "rn": if (!isStr(b.text)) err(B, "needs text"); checkProse(B, b.text); checkProse(B, b.title); break;
      case "list": case "steps": if (!Array.isArray(b.items) || !b.items.length || !b.items.every(isStr)) err(B, "needs items: [strings]"); else b.items.forEach((s) => checkProse(B, s)); break;
      case "code": {
        const lang = b.lang || "swift";
        if (!LANGS.has(lang)) err(B, `lang must be one of ${[...LANGS].join(", ")}`);
        if (!isStr(b.code)) err(B, "needs code");
        checkProse(B, b.note);
        if (lang === "swift") { swiftBlocks++; swiftJob(B, b.code, b.check, { why: b.why, output: b.output, expect: b.expect, ctx: b.ctx, legacy: b.legacy }); }
        if (b.output !== undefined && b.check !== "run") err(B, 'output is only allowed with check: "run"');
        break;
      }
      case "compare":
        if (!isStr(b.rn) || !isStr(b.swift)) err(B, "needs rn and swift code");
        checkProse(B, b.note); checkProse(B, b.title);
        swiftBlocks++;
        swiftJob(B + " swift", b.swift, b.check, { why: b.why, ctx: b.ctx, legacy: b.legacy });
        break;
      case "preview":
        checkHtml(B, b.html); checkProse(B, b.caption);
        if (b.frame && !["phone", "bare"].includes(b.frame)) err(B, 'frame must be "phone" or "bare"');
        if (b.height !== undefined && (typeof b.height !== "number" || b.height < 200 || b.height > 1400)) err(B, "height must be a number between 200 and 1400");
        break;
      case "map":
        if (!Array.isArray(b.rows) || !b.rows.length) err(B, "needs rows");
        else b.rows.forEach((r, j) => { if (!Array.isArray(r) || r.length < 2 || r.length > 3 || !r.every((c) => typeof c === "string")) err(B, `row ${j + 1} must be [rn, swiftui, note?]`); else r.forEach((c) => checkProse(B, c)); });
        checkProse(B, b.title);
        break;
      case "table":
        if (!Array.isArray(b.head) || !Array.isArray(b.rows)) err(B, "needs head and rows");
        else b.rows.forEach((r, j) => { if (!Array.isArray(r) || r.length !== b.head.length) err(B, `row ${j + 1} has ${r && r.length} cells, head has ${b.head.length}`); else r.forEach((c) => checkProse(B, c)); });
        break;
      case "exercise":
        ex++;
        if (!isStr(b.title) || !isStr(b.prompt) || !isStr(b.solution)) err(B, "needs title, prompt and solution");
        checkProse(B, b.prompt); checkProse(B, b.hint); checkProse(B, b.explain);
        if ((b.lang || "swift") === "swift") swiftJob(B + " solution", b.solution, b.check, { why: b.why, output: b.output, ctx: b.ctx, legacy: b.legacy });
        break;
      case "quiz":
        quiz++;
        if (!isStr(b.q) || !Array.isArray(b.options) || b.options.length < 2 || b.options.length > 5) err(B, "needs q and 2 to 5 options");
        else if (!Number.isInteger(b.answer) || b.answer < 0 || b.answer >= b.options.length) err(B, "answer must be the index of the right option");
        if (!isStr(b.why)) err(B, "needs why");
        checkProse(B, b.q); checkProse(B, b.why); (b.options || []).forEach((o) => checkProse(B, o));
        break;
    }
  });
  if (h2 < 2) warn(W, "has fewer than 2 headings (h); the On this page menu needs at least 2");
  if (!ex) warn(W, "has no exercise");
  if (!quiz) warn(W, "has no quiz");
}

// ---------- compile ----------
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "e2s-check-"));
function run(cmd, argv, opts = {}) {
  return new Promise((resolve) => {
    execFile(cmd, argv, { timeout: opts.timeout || 120000, maxBuffer: 8 << 20, cwd: opts.cwd }, (error, stdout, stderr) => {
      resolve({ code: error ? (typeof error.code === "number" ? error.code : 1) : 0, stdout: String(stdout), stderr: String(stderr), killed: error && error.killed });
    });
  });
}
function source(job) {
  if (job.mode === "view") {
    return `import SwiftUI\n\nstruct __Snippet: View {\n${job.ctx || ""}\n    var body: some View {\n${job.code}\n    }\n}\n`;
  }
  const hasImport = /^\s*import\s+\w+/m.test(job.code);
  if (job.mode === "run") return job.code + "\n";
  return (hasImport ? "" : "import SwiftUI\n\n") + (job.ctx ? job.ctx + "\n\n" : "") + job.code + "\n";
}
function trimDiag(s, file) {
  return s.split("\n").filter((l) => l.trim()).map((l) => l.replace(file, "snippet.swift")).slice(0, 14).join("\n      ");
}
let n = 0;
async function compile(job) {
  const dir = path.join(TMP, String(++n));
  fs.mkdirSync(dir);
  const file = path.join(dir, "snippet.swift");
  fs.writeFileSync(file, source(job));
  if (job.mode === "run") {
    const bin = path.join(dir, "snippet");
    const c = await run("xcrun", ["swiftc", ...SWIFT_FLAGS, file, "-o", bin]);
    if (c.code) return err(job.where, "does not compile:\n      " + trimDiag(c.stderr, file));
    if (/deprecated/.test(c.stderr)) err(job.where, "uses a deprecated API:\n      " + trimDiag(c.stderr, file));
    const r = await run(bin, [], { timeout: 15000, cwd: dir });
    if (r.code) return err(job.where, `crashed or exited with code ${r.code}:\n      ` + trimDiag(r.stderr || r.stdout, file));
    if (job.output !== undefined) {
      const want = String(job.output).replace(/\s+$/, ""), got = r.stdout.replace(/\s+$/, "");
      if (want !== got) err(job.where, `output does not match.\n      expected:\n        ${want.split("\n").join("\n        ")}\n      actual:\n        ${got.split("\n").join("\n        ")}`);
    }
    return;
  }
  const c = await run("xcrun", [...IOS, file]);
  if (job.mode === "error") {
    if (!c.code) return err(job.where, 'is marked check: "error" but it compiles');
    if (job.expect && !c.stderr.includes(job.expect)) err(job.where, `fails, but the error does not mention "${job.expect}":\n      ` + trimDiag(c.stderr, file));
    return;
  }
  if (c.code) return err(job.where, "does not compile:\n      " + trimDiag(c.stderr, file));
  if (/deprecated/.test(c.stderr)) err(job.where, "uses a deprecated API:\n      " + trimDiag(c.stderr, file));
}
async function pool(items, size, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: size }, async () => { while (i < items.length) await fn(items[i++]); }));
}

(async () => {
  let files;
  let only = null;
  if (ALL) files = CONTENT_FILES.filter((f) => fs.existsSync(path.join(ROOT, f)));
  else if (positional[0]) { files = [path.relative(ROOT, path.resolve(positional[0]))]; only = positional[1] || null; }
  else { console.log("Usage: node tools/check.js content/<file>.js [page-id] | --all [--no-compile]"); process.exit(2); }

  let pageCount = 0;
  for (const f of files) {
    if (!CONTENT_FILES.includes(f)) warn(f, "is not listed in index.html, so the site will not load it");
    let pages;
    try { pages = loadFile(f); } catch (e) { err(f, "does not load: " + e.message); continue; }
    for (const p of pages) { if (only && p.id !== only) continue; pageCount++; validatePage(p, f); }
  }
  if (only && !pageCount) err(files[0], `no page with id "${only}"`);
  const t0 = Date.now();
  if (!NO_COMPILE && jobs.length) {
    process.stdout.write(`Compiling ${jobs.length} Swift snippets from ${pageCount} page(s)... `);
    await pool(jobs, Math.max(2, Math.min(6, os.cpus().length - 2)), compile);
    console.log(`done in ${Math.round((Date.now() - t0) / 1000)}s`);
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  if (warnings.length) console.log("\nWarnings:\n  " + warnings.join("\n  "));
  if (errors.length) { console.log(`\nFAILED with ${errors.length} problem(s):\n  ` + errors.join("\n  ")); process.exit(1); }
  console.log(`\nOK: ${pageCount} page(s), ${jobs.length} Swift snippet(s)${NO_COMPILE ? " (not compiled)" : " compiled"}.`);
})();
