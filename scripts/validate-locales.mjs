import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const localeInputDir = process.env.WISHSKY_LOCALE_DIR
  ? path.resolve(process.env.WISHSKY_LOCALE_DIR)
  : path.join(root, 'locales');
const starterLocaleCodes = ['en', 'ar', 'es', 'fr', 'de', 'pt', 'zh', 'hi', 'tr', 'ja'];
const localeCodePattern = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/u;
const requiredCanonicalKeys = ['toastLocaleFailed', 'toastLanguageListFailed'];
const metadata = new Set(['locale', 'direction', 'languageName']);
const templatedTextKeys = new Set(['focusStarLabel', 'removeStarLabel']);
const maxTextLength = 500;
const maxLanguageNameLength = 80;
const maxPromptLength = 120;
const badMarkup = /[<>]/u;
const controlCharacter = /\p{Cc}/u;

function fail(message) {
  console.error(`Locale validation failed: ${message}`);
  process.exitCode = 1;
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    fail(`${path.relative(root, file)}: ${error.message}`);
    return null;
  }
}

const canonical = await readJson(path.join(root, 'locales', 'en.json'));
const profanityList = await readJson(path.join(root, 'scripts', 'profanity-list.json'));
if (!canonical || !profanityList) process.exit(1);
for (const key of requiredCanonicalKeys) {
  if (!Object.hasOwn(canonical, key)) fail(`en.json is missing required key ${key}`);
}

const manifest = await readJson(path.join(localeInputDir, 'manifest.json'));
if (!manifest || !Array.isArray(manifest.languages)) {
  fail('locales/manifest.json must contain a languages array');
  process.exit(1);
}
const manifestCodes = [];
for (const entry of manifest.languages) {
  if (!entry || typeof entry.code !== 'string' || !localeCodePattern.test(entry.code) ||
      typeof entry.name !== 'string' || !entry.name.trim() || [...entry.name].length > maxLanguageNameLength ||
      badMarkup.test(entry.name) || controlCharacter.test(entry.name)) {
    fail('every manifest language must have a valid code and nonempty name');
    continue;
  }
  if (manifestCodes.includes(entry.code)) fail(`locales/manifest.json contains duplicate code ${entry.code}`);
  manifestCodes.push(entry.code);
}
if (!starterLocaleCodes.every((code) => manifestCodes.includes(code))) {
  fail(`locales/manifest.json must include the starter languages: ${starterLocaleCodes.join(', ')}`);
}
if (!manifestCodes.includes('en')) fail('locales/manifest.json must include en');

const localeFiles = await readdir(localeInputDir, { withFileTypes: true });
const fileCodes = localeFiles
  .filter((entry) => entry.isFile() && entry.name.endsWith('.json') && entry.name !== 'manifest.json')
  .map((entry) => entry.name.slice(0, -5))
  .sort();
if (fileCodes.length !== manifestCodes.length || fileCodes.some((code) => !manifestCodes.includes(code))) {
  fail('locales/manifest.json must list every locale JSON file exactly once');
}

if (!Array.isArray(profanityList) || profanityList.some((word) => typeof word !== 'string' || !word.trim())) {
  fail('scripts/profanity-list.json must contain only nonempty strings');
  process.exit(1);
}

const expectedKeys = Object.keys(canonical).sort();
const profanityTerms = profanityList.map((word) => word.normalize('NFKC').toLocaleLowerCase());
const profanityPattern = profanityTerms
  .filter((term) => !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(term))
  .map((term) => `(?<![\\p{L}\\p{N}\\p{M}])${term.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}(?![\\p{L}\\p{N}\\p{M}])`)
  .join('|');
const profanityRegex = profanityPattern ? new RegExp(profanityPattern, 'iu') : null;

// This denylist is only a lightweight prefilter; native-speaker review is still required.
function hasProfanity(text) {
  const normalized = text.normalize('NFKC').toLocaleLowerCase();
  return profanityTerms.some((term) => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(term) && normalized.includes(term))
    || Boolean(profanityRegex?.test(normalized));
}

for (const code of manifestCodes) {
  if (!localeCodePattern.test(code)) continue;
  const locale = code === 'en'
    ? canonical
    : await readJson(path.join(localeInputDir, `${code}.json`));
  if (!locale) continue;
  const keys = Object.keys(locale).sort();
  if (keys.length !== expectedKeys.length || keys.some((key, index) => key !== expectedKeys[index])) {
    fail(`${code}.json keys must exactly match en.json (missing: ${expectedKeys.filter((key) => !keys.includes(key)).join(', ') || 'none'}; extra: ${keys.filter((key) => !expectedKeys.includes(key)).join(', ') || 'none'})`);
  }
  if (locale.locale !== code) fail(`${code}.json locale must be "${code}"`);
  if (!['ltr', 'rtl'].includes(locale.direction) || (code === 'en' && locale.direction !== 'ltr')) {
    fail(`${code}.json direction is invalid`);
  }
  if (typeof locale.languageName !== 'string' || !locale.languageName.trim()) fail(`${code}.json languageName must be a nonempty string`);
  const manifestName = manifest.languages.find((entry) => entry?.code === code)?.name;
  if (locale.languageName !== manifestName) fail(`${code}.json languageName must match locales/manifest.json`);

  for (const [key, value] of Object.entries(locale)) {
    if (metadata.has(key)) {
      if (typeof value !== 'string' || !value.trim()) {
        fail(`${code}.json ${key} must be a nonempty string`);
        continue;
      }
      const maxLength = key === 'languageName' ? maxLanguageNameLength : maxTextLength;
      if ([...value].length > maxLength) fail(`${code}.json ${key} exceeds ${maxLength} characters`);
      if (badMarkup.test(value) || controlCharacter.test(value)) fail(`${code}.json ${key} contains HTML or a control character`);
      if (key === 'languageName' && hasProfanity(value)) fail(`${code}.json ${key} matched the profanity prefilter`);
      continue;
    }
    if (key === 'prompts') {
      if (!Array.isArray(value) || value.length !== 6) {
        fail(`${code}.json prompts must be an array of exactly 6 strings`);
        continue;
      }
      value.forEach((prompt, index) => {
        if (typeof prompt !== 'string' || !prompt.trim()) {
          fail(`${code}.json prompts[${index}] must be a nonempty string`);
          return;
        }
        if ([...prompt].length > maxPromptLength) fail(`${code}.json prompts[${index}] exceeds ${maxPromptLength} characters`);
        if (badMarkup.test(prompt) || controlCharacter.test(prompt)) fail(`${code}.json prompts[${index}] contains HTML or a control character`);
        if (hasProfanity(prompt)) fail(`${code}.json prompts[${index}] matched the profanity prefilter`);
      });
      continue;
    }
    if (typeof value !== 'string' || !value.trim()) {
      fail(`${code}.json ${key} must be a nonempty string`);
      continue;
    }
    if (templatedTextKeys.has(key) && value.match(/\{text\}/gu)?.length !== 1) {
      fail(`${code}.json ${key} must contain exactly one {text} placeholder`);
    }
    if ([...value].length > maxTextLength) fail(`${code}.json ${key} exceeds ${maxTextLength} characters`);
    if (badMarkup.test(value) || controlCharacter.test(value)) fail(`${code}.json ${key} contains HTML or a control character`);
    // Every locale text value is checked, including the new UI labels; the denylist itself is never scanned.
    if (hasProfanity(value)) fail(`${code}.json ${key} matched the profanity prefilter`);
  }
}

if (!process.exitCode) console.log(`Validated ${manifestCodes.length} locale packs. Automated checks do not prove translation correctness; native-speaker review is required.`);
