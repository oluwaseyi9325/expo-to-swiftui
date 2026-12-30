#!/usr/bin/env node
// Builds a standalone copy of the site in dist/ for any static host (Vercel, Netlify, GitHub Pages).
// The artifact host adds the <!doctype>/<head>/<body> wrapper itself; a normal host needs it in the file.
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");

const page = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="A Swift and SwiftUI study guide for React Native and Expo developers, with side-by-side code, iPhone previews, exercises and quizzes.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230A7EA4'/%3E%3Cpath d='M32 0v32H0z' fill='%23E8492C'/%3E%3C/svg%3E">
<style>:root{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
</head>
<body>
`;
const html = head + page + "\n</body>\n</html>\n";

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, "content"), { recursive: true });
fs.writeFileSync(path.join(DIST, "index.html"), html);
for (const f of ["app.js", "icons.js"]) fs.copyFileSync(path.join(ROOT, f), path.join(DIST, f));
const scripts = [...page.matchAll(/<script src="(content\/[a-z0-9-]+\.js)"><\/script>/g)].map((m) => m[1]);
for (const s of scripts) fs.copyFileSync(path.join(ROOT, s), path.join(DIST, s));
const size = [path.join(DIST, "index.html"), path.join(DIST, "app.js"), path.join(DIST, "icons.js"), ...scripts.map((s) => path.join(DIST, s))]
  .reduce((n, f) => n + fs.statSync(f).size, 0);
console.log(`Built dist/ with index.html, app.js, icons.js and ${scripts.length} content files (${(size / 1024 / 1024).toFixed(2)} MB).`);
