import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const MS = process.env.MS_DIR || path.join(ROOT, 'manuscript');
const files = fs.readdirSync(MS).filter(f => f.endsWith('.md')).sort();
let raw = '';
for (const f of files) raw += fs.readFileSync(path.join(MS, f), 'utf8') + '\n';

const chapters = [];
let cur = null;
for (const block of raw.split(/\n\s*\n/)) {
  const b = block.trim();
  if (!b) continue;
  if (b.startsWith('%%CH|')) {
    const [, num, title, pov] = b.split('|');
    cur = { num: Number(num), title, pov, paras: [] };
    chapters.push(cur);
  } else if (b.startsWith('%%PART|')) {
    cur = null;
  } else if (cur && !b.startsWith('%%')) {
    cur.paras.push(b.replace(/\n/g, ' '));
  }
}

const wordsOf = s => s.match(/[\p{L}\p{N}’'-]+/gu) || [];
const countMatches = (s, re) => (s.match(re) || []).length;
const sentenceSegmenter = new Intl.Segmenter('en', { granularity: 'sentence' });
const sentencesOf = text => [...sentenceSegmenter.segment(text)].map(s => s.segment.trim()).filter(Boolean);

const humorRe = /\b(laugh(?:s|ed|ing)?|grin(?:s|ned|ning)?|smil(?:e|es|ed|ing)|joke(?:s|d|ing)?|funny|absurd|ridiculous|deadpan|dryly|teas(?:e|es|ed|ing)|wry|sardonic|chuckle(?:s|d|ing)?|giggle(?:s|d)?|snort(?:s|ed)?|quipped|deadpanned)\b/gi;
const metaphorRe = /\b(?:like|as if|as though)\b/gi;
const sensoryRe = /\b(smell(?:s|ed|ing)?|scent(?:s|ed)?|taste(?:s|d)?|salt(?:y)?|sweet|bitter|sour|wet|damp|dry|cold|warm|hot|rough|smooth|soft|hard|bright|dark|blue|gold|green|grey|gray|red|white|black|sound(?:s|ed)?|quiet|loud|hum(?:s|med|ming)?|ring(?:s|ing)?|echo(?:es|ed)?)\b/gi;
const inventedRe = /\b(relay(?:s)?|Count|rift(?:s)?|Conductor(?:s)?|Exchange|Quiet|snapshot(?:s)?|technique(?:s)?|core(?:s)?|buffer|continuity|lease(?:s)?|restore(?:s|d)?|drift|Mutual|River Guard|Berth|Spillway|Glass Mile|Mercy Quay|Crown Anchorage|twelve minutes)\b/gi;
const stakesRe = /\b(die(?:s|d)?|death|kill(?:s|ed)?|bleed(?:s|ing)?|drown(?:s|ed|ing)?|lost|lose(?:s|ing)?|must|refuse(?:s|d)?|threat(?:s|ened)?|clock|minutes|deadline|water|fire|gun|knife|door|lock(?:ed)?|escape|arrest(?:ed)?|betray(?:s|ed)?|confess(?:es|ed)?)\b/gi;
const reversalRe = /\b(but|yet|instead|only|never|not|wrong|impossible|unexpected|suddenly|turned out|truth|secret|betray(?:s|ed)?|reveal(?:s|ed)?)\b/gi;
const emotionRe = /\b(love(?:s|d)?|grief|griev(?:e|ed|ing)|guilt(?:y)?|shame(?:d)?|fear(?:s|ed)?|afraid|hope(?:s|d)?|joy|anger|angry|lonely|alone|forgiv(?:e|es|en|ing)|tender(?:ness)?|ache(?:s|d|ing)?|tears|weep(?:s|ing)?|cry(?:s|ing)?|sorrow|relief(?:ed)?|proud|pride|hurt(?:s|ing)?|wound(?:s|ed)?)\b/gi;
const bodyRe = /\b(breath(?:e|es|ed|ing)?|hands?|fingers?|throat|chest|stomach|shoulders?|face|eyes?|mouth|jaw|knees?|wrist|pulse|heart|skin|blood|tears|voice)\b/gi;
const touchRe = /\b(hold|held|holding|touch(?:es|ed|ing)?|hand(?:s|ed)?|arm(?:s|ed)?|hug(?:s|ged|ging)?|lean(?:s|ed|ing)?|kiss(?:es|ed|ing)?|shoulder|wrist|palm|embrace(?:s|d)?|reach(?:es|ed|ing)?)\b/gi;
const playfulRe = /\b(peach|clothespins?|tram belt|kettle|shoe|chess|bishop|pawn|orange|mullet|fish|toast|coffee|candle|mop|boot|dog|Saint|biscuit|sandwich|umbrella|hat|coat|button|thimble|spoon|cup|plate|radio|tram|bicycles?|bike|skiff|hatch|grease)\b/gi;
const stopWords = /^(the|and|that|with|from|this|have|were|they|their|there|what|when|which|would|could|should|about|into|over|than|then|them|these|those|been|because|after|before|where|while|your|you|she|her|his|him|was|are|for|not|but|had|has|its|out|all|one|two|who|how|why|will|can|did|does|just|like)$/i;
const isContent = w => w.length > 3 && !stopWords.test(w);
const SIGNALS = ['humor', 'banter', 'shortDialogue', 'metaphors', 'sensory', 'invented', 'stakes', 'reversals', 'emotion', 'body', 'touch', 'playful'];

function metrics(c) {
  const text = c.paras.join('\n');
  const words = wordsOf(text);
  const sentences = sentencesOf(text);
  const dialogue = c.paras.reduce((rows, p, index) => {
    if (/^[“"']/.test(p.trim())) rows.push({ index, words: wordsOf(p).length });
    return rows;
  }, []);
  const shortDialogue = dialogue.filter(d => d.words <= 14).length;
  const humor = countMatches(text, humorRe);
  const banter = dialogue.reduce((n, d, i) => {
    if (i === 0) return n;
    const prev = dialogue[i - 1];
    return n + (prev.index === d.index - 1 && prev.words <= 14 && d.words <= 14 ? 1 : 0);
  }, 0);
  const metaphors = countMatches(text, metaphorRe);
  const sensory = countMatches(text, sensoryRe);
  const invented = countMatches(text, inventedRe);
  const stakes = countMatches(text, stakesRe);
  const reversals = countMatches(text, reversalRe);
  const emotion = countMatches(text, emotionRe);
  const body = countMatches(text, bodyRe);
  const touch = countMatches(text, touchRe);
  const playful = countMatches(text, playfulRe);
  const last = sentences.at(-1) || '';
  const lastClean = last.replace(/[*_`]/g, '').trim();
  const hook = /\?["'”’]?$/.test(lastClean) || /\b(but|yet|instead|until|unless|only|never|still|wrong|truth|secret|choice|question|waiting|ask)\b/i.test(lastClean);
  return {
    num: c.num, title: c.title, pov: c.pov, words: words.length,
    humor, banter, shortDialogue, metaphors, sensory, invented, stakes,
    reversals, emotion, body, touch, playful,
    hook, last: last.slice(0, 180),
  };
}

const rows = chapters.map(metrics);
const total = {
  chapters: rows.length,
  words: rows.reduce((n, r) => n + r.words, 0),
};
for (const k of SIGNALS) total[k] = rows.reduce((n, r) => n + r[k], 0);

const allContent = wordsOf(chapters.map(c => c.paras.join('\n')).join('\n')).filter(isContent).map(w => w.toLowerCase());
const freq = new Map();
for (const w of allContent) freq.set(w, (freq.get(w) || 0) + 1);
total.uniqueContent = [...freq.values()].filter(n => n === 1).length;
total.humorChapters = rows.filter(r => r.humor >= 2).length;
total.hookedChapters = rows.filter(r => r.hook).length;
total.banterChapters = rows.filter(r => r.banter >= 3).length;
const per10k = n => +(n / total.words * 10000).toFixed(1);

function checkScore() {
  const sheetPath = path.join(ROOT, 'score.json');
  if (!fs.existsSync(sheetPath)) {
    console.error('FAIL: score.json is missing.');
    process.exit(1);
  }
  const sheet = JSON.parse(fs.readFileSync(sheetPath, 'utf8'));
  const dims = Array.isArray(sheet.dimensions) ? sheet.dimensions : [];
  const scale = sheet.scale || {};
  let ok = true;
  const fail = msg => { console.error(`FAIL: ${msg}`); ok = false; };
  if (dims.length !== 5) fail('score.json must have five dimensions.');
  const criteriaCount = dims.reduce((n, d) => n + (d.criteria || []).length, 0);
  if (criteriaCount !== scale.criteria) fail(`criteria count ${criteriaCount} does not match scale.criteria ${scale.criteria}.`);
  if (scale.rawMax !== criteriaCount * scale.maxPerCriterion) fail('scale.rawMax does not match criteria × maxPerCriterion.');
  if (scale.scaledMax !== scale.rawMax * scale.multiplier) fail('scale.scaledMax does not match rawMax × multiplier.');
  let rawBaseline = 0;
  let rawFinal = 0;
  for (const d of dims) {
    if ((d.criteria || []).length !== 5) fail(`${d.name}: must have five criteria.`);
    const cb = (d.criteria || []).reduce((n, c) => n + Number(c.baseline || 0), 0);
    const cf = (d.criteria || []).reduce((n, c) => n + Number(c.final || 0), 0);
    if (cb !== d.baseline) fail(`${d.name}: criteria baseline ${cb} does not match dimension ${d.baseline}.`);
    if (cf !== d.final) fail(`${d.name}: criteria final ${cf} does not match dimension ${d.final}.`);
    for (const c of d.criteria || []) {
      if (!Number.isInteger(c.baseline) || !Number.isInteger(c.final) || c.baseline < 0 || c.baseline > 4 || c.final < 0 || c.final > 4) fail(`${c.id}: score must be an integer from 0 to 4.`);
      rawBaseline += Number(c.baseline || 0);
      rawFinal += Number(c.final || 0);
    }
  }
  if (rawBaseline !== sheet.baselineRaw) fail(`baseline raw ${rawBaseline} does not match ${sheet.baselineRaw}.`);
  if (rawFinal !== sheet.finalRaw) fail(`final raw ${rawFinal} does not match ${sheet.finalRaw}.`);
  if (sheet.baselineTotal !== rawBaseline * scale.multiplier) fail('baseline total does not equal raw × multiplier.');
  if (sheet.finalTotal !== rawFinal * scale.multiplier) fail('final total does not equal raw × multiplier.');
  const passes = sheet.passes || [];
  if (!passes.length) {
    fail('score.json must have a pass log.');
  } else {
    if (passes[0].total !== sheet.baselineTotal) fail('first pass total does not match baseline total.');
    for (let i = 0; i < passes.length; i++) {
      if (passes[i].pass !== i) fail(`pass ${i} is numbered ${passes[i].pass}.`);
      if (i > 0 && passes[i].total - passes[i - 1].total !== scale.multiplier) fail(`pass ${passes[i].pass} must add ${scale.multiplier} points.`);
    }
    if (passes.at(-1).total !== sheet.finalTotal) fail('last pass total does not match final total.');
  }
  if (ok) console.log(`OK: ${sheet.baselineTotal}/${scale.scaledMax} baseline -> ${sheet.finalTotal}/${scale.scaledMax} final; ${dims.length} dimensions, ${criteriaCount} criteria, ${rawFinal} raw points.`);
  process.exit(ok ? 0 : 1);
}

function markdown() {
  console.log('| Signal | Count | Per 10k |');
  console.log('|---|---:|---:|');
  for (const k of SIGNALS) {
    console.log(`| ${k} | ${total[k]} | ${per10k(total[k])} |`);
  }
  console.log(`| uniqueContent | ${total.uniqueContent} | — |`);
  console.log(`| chapters | ${total.chapters} | — |`);
  console.log(`| humorChapters | ${total.humorChapters} | — |`);
  console.log(`| banterChapters | ${total.banterChapters} | — |`);
  console.log(`| hookedChapters | ${total.hookedChapters} | — |`);
}

if (process.argv.includes('--check-score')) {
  checkScore();
} else if (process.argv.includes('--markdown')) {
  markdown();
} else if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ total, rows }, null, 2));
} else {
  console.log(`Chapters ${total.chapters}; words ${total.words}`);
  console.log(`humor ${total.humor} (${per10k(total.humor)}/10k), banter ${total.banter}, short dialogue ${total.shortDialogue}`);
  console.log(`metaphors ${total.metaphors} (${per10k(total.metaphors)}/10k), sensory ${total.sensory} (${per10k(total.sensory)}/10k), invented ${total.invented} (${per10k(total.invented)}/10k)`);
  console.log(`stakes ${total.stakes} (${per10k(total.stakes)}/10k), reversals ${total.reversals} (${per10k(total.reversals)}/10k)`);
  console.log(`emotion ${total.emotion} (${per10k(total.emotion)}/10k), body ${total.body} (${per10k(total.body)}/10k), touch ${total.touch} (${per10k(total.touch)}/10k)`);
  console.log(`playful ${total.playful} (${per10k(total.playful)}/10k), unique content ${total.uniqueContent}`);
  console.log(`coverage: humor ${total.humorChapters}/${total.chapters}, banter ${total.banterChapters}/${total.chapters}, hook-cue chapters ${total.hookedChapters}/${total.chapters}`);
  console.log('\nLowest humor chapters:');
  for (const r of [...rows].sort((a, b) => a.humor - b.humor).slice(0, 12)) console.log(`${String(r.num).padStart(2)} ${r.title}: humor ${r.humor}, banter ${r.banter}, words ${r.words}`);
  if (process.argv.includes('--ends')) {
    console.log('\nChapter ends:');
    for (const r of rows) console.log(`${String(r.num).padStart(2)} ${r.hook ? 'HOOK' : '----'} ${r.title}: ${r.last}`);
  }
}
