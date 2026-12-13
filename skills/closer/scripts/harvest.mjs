#!/usr/bin/env node
/**
 * Closer's voice harvester. Zero dependencies, Node 18+. Collects text the WRITER wrote, so
 * check.mjs can measure it and the skill can pick examples from it. Prints the text; nothing
 * leaves the machine.
 *
 *   node harvest.mjs chats [--max 400] [--min 40]
 *       The person's own messages to Claude Code (~/.claude/projects/<project>/<session>.jsonl,
 *       user turns only). Skips tool results, commands, system text, pasted blocks, code and
 *       subagent prompts. Chat is instructions, not copy: good for words, casing, punctuation,
 *       emoji and the languages they mix; weak for how they sell. Run it only when they ask.
 *
 *   node harvest.mjs x <tweets.js | note-tweet.js>     X archive (Settings → Download an archive)
 *   node harvest.mjs linkedin <Shares.csv>             LinkedIn export ("Get a copy of your data")
 *   node harvest.mjs files <file...>                   any .txt/.md/.html they say they wrote
 *
 * Output: one piece per block, separated by a line "---", newest first. Add --out <file> to
 * write it instead of printing.
 */

import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";

function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) { const k = a.slice(2); const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true; o[k] = v; }
    else o._.push(a);
  }
  return o;
}

const strip = (t) => t
  .replace(/<pasted_content[\s\S]*?<\/pasted_content[^>]*>/g, " ")
  .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, " ")
  .replace(/```[\s\S]*?```/g, " ")
  .replace(/\[Image[^\]]*\]/g, " ")
  .replace(/https?:\/\/\S+/g, "")
  .trim();

function looksLikeCode(t) {
  const sym = (t.match(/[{}();=<>$\\|]/g) || []).length;
  return sym / Math.max(t.length, 1) > 0.04 || /^\s*(\$|npm |git |cd |node |import |const |function )/m.test(t);
}

function chats(o) {
  const root = path.join(os.homedir(), ".claude", "projects");
  if (!existsSync(root)) return [];
  const files = [];
  for (const d of readdirSync(root)) {
    const dir = path.join(root, d);
    try { if (!statSync(dir).isDirectory()) continue; } catch { continue; }
    for (const f of readdirSync(dir)) if (f.endsWith(".jsonl")) files.push(path.join(dir, f)); // top level only: subagents' prompts live deeper
  }
  const out = [];
  const seen = new Set();
  for (const f of files) {
    let lines;
    try { lines = readFileSync(f, "utf8").split("\n"); } catch { continue; }
    for (const l of lines) {
      if (!l.includes('"type":"user"')) continue;
      let m;
      try { m = JSON.parse(l); } catch { continue; }
      if (m.type !== "user" || m.isMeta || m.isSidechain || m.message?.role !== "user") continue;
      const c = m.message.content;
      const parts = typeof c === "string" ? [c] : Array.isArray(c) ? c.filter((x) => x?.type === "text").map((x) => x.text) : [];
      for (const p of parts) {
        if (!p || /^\s*</.test(p) || /^Caveat:|\[Request interrupted|^This session is being continued/.test(p)) continue;
        const t = strip(p);
        if (t.length < (+o.min || 40) || looksLikeCode(t)) continue;
        const key = t.slice(0, 120);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ t, at: Date.parse(m.timestamp || 0) || 0 });
      }
    }
  }
  return out.sort((a, b) => b.at - a.at).slice(0, +o.max || 400).map((x) => x.t);
}

function xArchive(file) {
  const raw = readFileSync(file, "utf8").replace(/^[^=[]*=\s*/, "");
  const data = JSON.parse(raw);
  return data.map((x) => x.tweet || x.noteTweet || x)
    .filter((t) => t && (t.full_text || t.core?.text) && !(t.full_text || "").startsWith("RT @"))
    .map((t) => ({ t: strip((t.full_text || t.core.text).replace(/^(@\w+\s+)+/, "")), at: Date.parse(t.created_at || t.createdAt || 0) || 0 }))
    .filter((x) => x.t.length >= 20)
    .sort((a, b) => b.at - a.at).map((x) => x.t);
}

function csvRows(text) {
  const rows = []; let row = []; let cell = ""; let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function linkedin(file) {
  const rows = csvRows(readFileSync(file, "utf8"));
  const head = rows.shift().map((h) => h.trim().toLowerCase());
  const ti = head.findIndex((h) => h === "sharecommentary" || h.includes("commentary") || h === "text");
  const di = head.findIndex((h) => h === "date");
  return rows.map((r) => ({ t: strip(r[ti] || ""), at: Date.parse(r[di] || 0) || 0 })).filter((x) => x.t.length >= 20).sort((a, b) => b.at - a.at).map((x) => x.t);
}

function files(list) {
  return list.map((f) => strip(readFileSync(f, "utf8").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " "))).filter(Boolean);
}

const o = args(process.argv.slice(2));
const [cmd, ...rest] = o._;
let pieces;
if (cmd === "chats") pieces = chats(o);
else if (cmd === "x") pieces = rest.flatMap(xArchive);
else if (cmd === "linkedin") pieces = rest.flatMap(linkedin);
else if (cmd === "files") pieces = files(rest);
else {
  console.log("usage: node harvest.mjs chats | x <tweets.js> | linkedin <Shares.csv> | files <file...>  [--out file] [--max N]");
  process.exit(cmd ? 2 : 0);
}
const text = pieces.join("\n\n---\n\n");
const words = text.split(/\s+/).filter(Boolean).length;
if (o.out) {
  writeFileSync(o.out.replace(/^~(?=\/)/, os.homedir()), text + "\n");
  console.log(`${pieces.length} pieces, ${words} words → ${o.out}`);
} else {
  console.log(text);
  console.error(`\n(${pieces.length} pieces, ${words} words)`);
}
