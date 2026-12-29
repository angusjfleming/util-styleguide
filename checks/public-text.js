#!/usr/bin/env node
// Stops private names and private conversation before they reach a public repository. See "Checks" in the README.
//
//   check-public-text <file>...   checks files, such as the draft of a pull request
//   check-public-text --push      checks the commits in a push, as a Git pre-push hook
//
// The private names are not in this repository. They come from the file that PRIVATE_NAMES_FILE names, one on
// each line. A report shows the names it finds, so do not run this check in public CI.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const NAMES_FILE = process.env.PRIVATE_NAMES_FILE ?? '/mnt/project-files/public-text/private-names.txt';

/** Words that report a private conversation. They are only wrong in messages, so files are not checked for them. */
const CONVERSATION = [
  /\bas (you |we |they )?(agreed|approved|discussed|requested|asked|instructed)\b/i,
  /\b(agreed|approved|requested|confirmed|asked for|signed off) (by|with) (?!the (user|browser|person)\b)[\w@*]+/i,
  /\b(another|other|separate|previous|this) (thread|chat|conversation|session)\b/i,
  /\b(you|the owner|the user) (asked|told me|said|wanted|agreed|approved)\b/i,
  /\b(your|their|his|her) (PC|laptop|computer|machine)\b/i,
];

/** Lines that name the requester on purpose. */
const ATTRIBUTION = /^.*(claude-projects-attribution|_Requested by \*\*|Claude-Session:|Co-Authored-By:).*$/gim;

const names = existsSync(NAMES_FILE)
  ? readFileSync(NAMES_FILE, 'utf8').split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
  : null;

const findNames = (text) =>
  (names ?? []).filter((name) =>
    new RegExp(`(?<![\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`, 'i').test(text));

const problemsIn = (label, text, isMessage) => {
  const checked = text.replace(ATTRIBUTION, '');
  const phrases = isMessage ? CONVERSATION.flatMap((pattern) => checked.match(pattern)?.[0] ?? []) : [];
  return [
    ...findNames(checked).map((name) => `${label}: names "${name}", which is private`),
    ...phrases.map((phrase) => `${label}: "${phrase}" reports a private conversation`),
  ];
};

/** The commits that a push makes public: their messages, and the lines they add. */
function problemsInPush() {
  // Git writes a line for each branch: local name, local commit, remote name, remote commit.
  const commits = readFileSync(0, 'utf8').split('\n').map((line) => line.split(' ')[1]).filter((id) => id && !/^0+$/.test(id));
  if (commits.length === 0) return [];
  const log = (...options) => {
    const run = spawnSync('git', ['log', ...options, ...commits, '--not', '--remotes'], { encoding: 'utf8', maxBuffer: 1e9 });
    if (run.status !== 0) throw new Error(run.stderr);
    return run.stdout;
  };
  const added = log('-p', '--no-color', '--format=').split('\n').filter((line) => line.startsWith('+')).join('\n');
  return [...problemsIn('A commit message', log('--format=%B'), true), ...problemsIn('A committed file', added, false)];
}

const report = (problems) =>
  `This text is about to become public, and it must change first:\n${problems.map((problem) => `- ${problem}`).join('\n')}\n` +
  'Say what changed and why it matters to a reader of the repository.';

if (process.argv.includes('--push')) {
  const problems = problemsInPush();
  if (!names) console.error(`The list of private names is missing (${NAMES_FILE}). The push was checked for private conversation only.`);
  if (problems.length) {
    console.error(report(problems));
    process.exitCode = 1;
  }
} else {
  const problems = process.argv.slice(2).flatMap((file) => problemsIn(file, readFileSync(file, 'utf8'), true));
  if (!names) console.log(`The list of private names is missing (${NAMES_FILE}).`);
  console.log(problems.length ? report(problems) : 'No private text found.');
  process.exitCode = problems.length || !names ? 1 : 0;
}
