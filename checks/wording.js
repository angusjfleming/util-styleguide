#!/usr/bin/env node
// Checks the words in a util against ASD-STE100, with OneRead. See "Checks" in the README.
// Usage: check-wording [--accept] [folder or Markdown file]...
import { spawnSync } from 'node:child_process';
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import { parseSync } from 'vite';

const ACCEPTED = 'wording-accepted.txt';
/** Attributes that hold code, not words. */
const CODE_ATTRIBUTES = new Set(['className', 'id', 'key', 'type', 'href', 'storageKey', 'data-theme']);

const lineOf = (source, offset) => source.slice(0, offset).split('\n').length;
const tidy = (text) => text.replace(/\s+/g, ' ').trim();

/** The words a person reads in a source file. X stands for each value that the code fills in. */
export function textsInCode(file, source) {
  const texts = [];
  const add = (text, start) => {
    text = tidy(text);
    if (/[a-z].* .*[a-z]/i.test(text)) texts.push({ file, line: lineOf(source, start), text });
  };
  const isBlock = (node) => node.type === 'JSXElement' && !/^(a|b|code|em|strong|span)$/.test(node.openingElement.name.name ?? '');

  /** Joins text with the inline elements in it, so that a sentence stays whole. */
  const inline = (children) =>
    children
      .map((child) => {
        if (child.type === 'JSXText') return child.value;
        if (child.type === 'JSXExpressionContainer') {
          if (child.expression.type === 'JSXEmptyExpression') return '';
          return child.expression.type === 'Literal' ? String(child.expression.value) : ' X ';
        }
        return child.type === 'JSXElement' && !isBlock(child) ? inline(child.children) : '\n\n';
      })
      .join('');

  const visit = (node, isInline = false) => {
    if (Array.isArray(node)) return node.forEach((child) => visit(child, isInline));
    if (!node || typeof node.type !== 'string') return;
    if (node.type.startsWith('Import') || (node.type.startsWith('TS') && !node.expression)) return;
    if (node.type === 'JSXAttribute' && CODE_ATTRIBUTES.has(node.name.name)) return;
    if (node.type === 'JSXElement' || node.type === 'JSXFragment') {
      if (!isInline) inline(node.children).split('\n\n').forEach((text) => add(text, node.start));
      if (node.openingElement) visit(node.openingElement.attributes);
      for (const child of node.children) visit(child, child.type === 'JSXElement' && !isBlock(child));
      return;
    }
    if (node.type === 'Literal' && typeof node.value === 'string') return add(node.value, node.start);
    if (node.type === 'TemplateLiteral') {
      add(node.quasis.map((part) => part.value.cooked).join('X'), node.start);
      return visit(node.expressions);
    }
    for (const value of Object.values(node)) if (value && typeof value === 'object') visit(value);
  };
  const { program, errors } = parseSync(file, source);
  if (errors.length > 0) throw new Error(`${file}: ${errors[0].message}`);
  visit(program);
  return texts;
}

/** Each paragraph, list item or table row of a Markdown file. */
export function textsInMarkdown(file, source) {
  const withoutCode = source.replace(/```.*?```/gs, (code) => code.replace(/[^\n]/g, ''));
  return withoutCode.split('\n').flatMap((text, index) =>
    /^\s*(#|\|?[-| ]+$)/.test(text) ? [] : [{ file, line: index + 1, text: tidy(text.replace(/^\s*([-*]|\d+\.)\s/, '')) }]);
}

const LINT = `
import json, sys
from oneread.lint import findings
print(json.dumps([[f for f in findings(t, "descriptive") if f["key"] != "synonym_rotation"] for t in json.load(sys.stdin)]))
`;

function lint(texts) {
  const run = spawnSync('python3', ['-c', LINT], { input: JSON.stringify(texts), encoding: 'utf8', maxBuffer: 1e8 });
  if (run.status !== 0) {
    console.error(run.stderr || run.error);
    console.error('OneRead did not run. Install it as "Checks" in the util-styleguide README says.');
    process.exit(2);
  }
  return JSON.parse(run.stdout);
}

const paths = process.argv.slice(2).filter((argument) => !argument.startsWith('--'));
const files = (paths.length ? paths : ['src', 'README.md']).flatMap((path) =>
  path.endsWith('.md') ? path : globSync(`${path}/**/*.{ts,tsx}`));
const texts = files.flatMap((file) =>
  (file.endsWith('.md') ? textsInMarkdown : textsInCode)(file, readFileSync(file, 'utf8')));
const found = lint(texts.map(({ text }) => text)).flatMap((hits, index) => (hits.length ? [{ ...texts[index], hits }] : []));

if (process.argv.includes('--accept')) {
  writeFileSync(ACCEPTED, [...new Set(found.map(({ text }) => text))].sort().join('\n') + '\n');
  console.log(`Saved ${found.length} accepted texts in ${ACCEPTED}.`);
} else {
  const accepted = new Set(existsSync(ACCEPTED) ? readFileSync(ACCEPTED, 'utf8').split('\n') : []);
  const fresh = found.filter(({ text }) => !accepted.has(text));
  for (const { file, line, text, hits } of fresh) {
    console.log(`${file}:${line}: ${text}`);
    for (const { rule, key, text: match } of hits) console.log(`    ${key.replaceAll('_', ' ')} (rule ${rule}): ${match}`);
  }
  console.log(`Checked ${texts.length} texts. ${fresh.length} need a change, and ${found.length - fresh.length} are accepted.`);
  process.exitCode = fresh.length ? 1 : 0;
}
