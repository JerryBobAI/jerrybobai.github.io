#!/usr/bin/env node
// Weekly-log draft generator — the material collector for the weekly log
// card (90 天方案「系统即内容」周更线). Reads local git facts only, writes
// a draft JSON into drafts/ (staging) — never touches src/data/weekly-logs
// .json. The real card (highlight/shipped/note prose) is human/agent
// distilled from these materials, then merged into the official file.
//
// Usage:
//   node scripts/weekly-log-draft.mjs [--from YYYY-MM-DD] [--to YYYY-MM-DD]
//        [--out path]
// Defaults: window = this week's Monday..Sunday; out = drafts/<id>-draft.json
// with <id> = last card id + 1 (read from src/data/weekly-logs.json).

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const SITE_ROOT = new URL('..', import.meta.url).pathname;
const CREATION = join(homedir(), 'Workspace', 'Creation');
const ROOTS = [join(homedir(), 'Projects'), CREATION];
const SHIP_KEYWORDS = ['送审', '上线', '发布', 'release', '立项', 'deploy', 'ship:', 'milestone:'];

// ---- args ----
const arg = (name) => {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const mondayOf = (d) => {
  const x = new Date(d);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x.toISOString().slice(0, 10);
};
const today = new Date().toISOString().slice(0, 10);
const from = arg('from') ?? mondayOf(today);
const to = arg('to') ?? (() => {
  const x = new Date(from);
  x.setDate(x.getDate() + 6);
  return x.toISOString().slice(0, 10);
})();

// ---- git helpers ----
function git(repoPath, args) {
  return spawnSync('git', ['-C', repoPath, ...args], { encoding: 'utf-8', timeout: 15_000 }).stdout ?? '';
}
function listRepos() {
  const repos = [];
  const seenCommon = new Set();
  for (const root of ROOTS) {
    if (!existsSync(root)) continue;
    for (const name of readdirSync(root)) {
      if (name.startsWith('.') || name === 'refs') continue;
      const dir = join(root, name);
      if (!existsSync(join(dir, '.git'))) continue;
      // worktree 与主仓是同一仓库（worktree 的 .git 是指回主仓的文件）：按 git-common-dir 去重，提交只数一次
      const common = git(dir, ['rev-parse', '--git-common-dir']).trim();
      if (!common) continue;
      const key = common.startsWith('/') ? common : join(dir, common);
      if (seenCommon.has(key)) continue;
      seenCommon.add(key);
      repos.push({ name, dir });
    }
  }
  return repos;
}
// 只认本人提交：~/Projects 里有 clone/fork 的外部仓库（haru、ai-job-search 等），
// fetch 带进来的远端历史 author 是别人，不过滤会被当成「本周提交」误采
// （2026-12-16 实锤：haru 的 release merge、ai-job-search 的三个 PR 都进了草稿）。按 name 过滤，
// 两个常用 email（gmail/xiaomi）同属 name baoxiehao
const AUTHOR = 'baoxiehao';

function commitsIn(dir) {
  const out = git(dir, ['log', '--author=' + AUTHOR, '--since=' + from + 'T00:00:00', '--until=' + to + 'T23:59:59', '--pretty=%h%x09%ad%x09%s', '--date=short']);
  return out.split('\n').filter(Boolean).map((line) => {
    const [hash, date, ...rest] = line.split('\t');
    return { hash, date, subject: rest.join('\t') };
  });
}

// ---- collect ----
const repos = listRepos();
const byRepo = [];
const shipEvents = [];
for (const { name, dir } of repos) {
  const commits = commitsIn(dir);
  if (commits.length === 0) continue;
  byRepo.push({ repo: name, count: commits.length, subjects: commits.slice(0, 10).map((c) => c.subject) });
  for (const c of commits) {
    const kw = SHIP_KEYWORDS.find((k) => c.subject.toLowerCase().includes(k.toLowerCase()));
    if (kw) shipEvents.push({ repo: name, hash: c.hash, date: c.date, keyword: kw, subject: c.subject });
  }
}
byRepo.sort((a, b) => b.count - a.count);

// status.md rows added inside the window (the user's own registry habit).
// Note: uncommitted working-tree edits are invisible here — the draft hint
// reminds the human to eyeball them before shipping the card.
const statusPatch = git(CREATION, ['log', '--author=' + AUTHOR, '--since=' + from + 'T00:00:00', '--until=' + to + 'T23:59:59', '-p', '--', 'status.md']);
const statusChanges = [...new Set(statusPatch.split('\n').filter((l) => l.startsWith('+| ') && !l.includes('+| 项目 |')))]
  .map((l) => l.slice(1));

// ---- draft id: last card + 1 ----
let nextId = '???';
try {
  const logs = JSON.parse(readFileSync(join(SITE_ROOT, 'src', 'data', 'weekly-logs.json'), 'utf8')).logs;
  const last = logs[logs.length - 1]?.id ?? '000';
  nextId = String(Number(last) + 1).padStart(3, '0');
} catch { /* no official file yet */ }

// ---- stats items mirror the #001 format ----
const substantive = byRepo.filter((r) => r.count >= 3);
const statsItems = substantive.slice(0, 8).map((r) => `${r.repo} · ${r.count}`);

const draft = {
  id: nextId,
  window: `${from} ~ ${to}`,
  generatedAt: new Date().toISOString(),
  hint: '素材包，非成品卡——highlight/shipped/note 需从 shipEvents/commitsByRepo/statusChanges 提炼后并入 src/data/weekly-logs.json（字段参照 #001）。status.md 的未提交改动此处抓不到，发卡前人工补看',
  stats: {
    text: substantive.length > 0
      ? `收录的作品里，${substantive.length} 个本周有实质提交（≥3 commits；另有 ${byRepo.length - substantive.length} 个零星小改）`
      : '本周暂无实质提交',
    items: statsItems,
  },
  shipEvents,
  commitsByRepo: byRepo,
  statusChanges,
};

const outPath = arg('out') ?? join(SITE_ROOT, 'drafts', `weekly-log-${nextId}-draft.json`);
mkdirSync(join(SITE_ROOT, 'drafts'), { recursive: true });
writeFileSync(outPath, JSON.stringify(draft, null, 2) + '\n');
console.log(`draft -> ${outPath}`);
console.log(`window ${from} ~ ${to} · repos with commits: ${byRepo.length} · ship events: ${shipEvents.length} · status rows: ${statusChanges.length}`);
