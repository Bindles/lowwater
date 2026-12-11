import PDFDocument from 'pdfkit';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const MS = path.join(ROOT, 'manuscript');
const FINAL_OUT = path.join(ROOT, '..', 'Lowwater - The Twelve-Minute City.pdf');
const TEMP_OUT = path.join(ROOT, '.build-pass.pdf');
const OUT = TEMP_OUT;
const COVER = path.join(ROOT, 'assets', 'cover.jpg');

const PAGE_W = 396, PAGE_H = 612;
const M = { top: 54, bottom: 56, left: 52, right: 52 };
const TEXT_W = PAGE_W - M.left - M.right;
const BOTTOM = PAGE_H - M.bottom;

const BODY = Number(process.env.BODY || 11.0);
const LEAD = Number(process.env.LEAD || 15.25);
const CH_TOP = Number(process.env.CH_TOP || 54);
const TARGET_PAGES = process.env.PAGES ? Number(process.env.PAGES) : null;
const OPENER = { label: 18, title: 5, date: 8, rule: 14 };
const SCENE = { before: 5, after: 7 };
const HEADER_Y = 30;
const FOLIO_Y = PAGE_H - 40;
const PART_TOP = 150;

const F = {
  regular: 'C:/Windows/Fonts/georgia.ttf',
  bold: 'C:/Windows/Fonts/georgiab.ttf',
  italic: 'C:/Windows/Fonts/georgiai.ttf',
  bolditalic: 'C:/Windows/Fonts/georgiaz.ttf',
};
for (const p of Object.values(F)) if (!fs.existsSync(p)) { console.error('Missing font', p); process.exit(1); }

const INK = '#1b1a17';
const GREY = '#6f6a60';
const GOLD = '#9a7a35';

// ---------- content ----------
const files = fs.readdirSync(MS).filter(f => f.endsWith('.md')).sort();
let raw = '';
for (const f of files) raw += fs.readFileSync(path.join(MS, f), 'utf8') + '\n';

const parts = [];
let part = null, ch = null;
const pushCh = () => { if (ch) { part.chapters.push(ch); ch = null; } };
const pushPart = () => { pushCh(); if (part) parts.push(part); part = null; };

for (const block of raw.split(/\n\s*\n/)) {
  const b = block.trim();
  if (!b) continue;
  if (b.startsWith('%%PART|')) {
    pushPart();
    const [, numeral, title, sub] = b.split('|');
    part = { numeral, title, sub: sub || '', chapters: [] };
  } else if (b.startsWith('%%CH|')) {
    pushCh();
    const [, num, title, pov, where] = b.split('|');
    if (!part) { part = { numeral: '', title: '', sub: '', chapters: [] }; }
    ch = { num: Number(num), title, pov, where: where || '', blocks: [] };
  } else if (part && ch) {
    if (b === '* * *') ch.blocks.push({ t: 'break' });
    else if (b.startsWith('> ')) ch.blocks.push({ t: 'quote', text: b.split('\n').map(l => l.replace(/^>\s?/, '')).join(' ') });
    else ch.blocks.push({ t: 'p', text: b.replace(/\n/g, ' ') });
  } else if (b.startsWith('%%NOTE|')) {
    if (!part) { part = { numeral: '', title: '', sub: '', chapters: [] }; }
    ch = { num: -1, title: '', pov: '', where: '', blocks: [{ t: 'p', text: b.slice(7) }] };
  }
}
pushPart();

const bodyChapters = parts.flatMap(p => p.chapters);
const words = bodyChapters.reduce((n, c) => n + c.blocks.filter(x => x.t !== 'break').reduce((m, x) => m + x.text.split(/\s+/).filter(Boolean).length, 0), 0);
const countedChapters = bodyChapters.filter(c => c.num >= 0).length;

// ---------- document ----------
const doc = new PDFDocument({
  size: [PAGE_W, PAGE_H],
  margins: M,
  autoFirstPage: false,
  bufferPages: true,
  info: {
    Title: 'Lowwater: The Twelve-Minute City',
    Author: 'A novel of Lowwater',
    Subject: 'A drama of the city at the end of the rift',
    Keywords: 'Lowwater, Fortnite, fan fiction, drama',
  },
});

const pages = [];
let meta = { type: 'front' };
doc.on('pageAdded', () => {
  pages.push({ ...meta });
  meta.chapterStart = false;
});

const stream = fs.createWriteStream(OUT);
doc.pipe(stream);

const addPage = (m) => { meta = m; doc.addPage(); };

function center(text, opts = {}) {
  const { font = 'regular', size = 12, color = INK, y = doc.y, spacing = 0, width = TEXT_W, x = M.left } = opts;
  doc.font(F[font]).fontSize(size).fillColor(color);
  doc.text(smart(text), x, y, { width, align: 'center', lineGap: 2, characterSpacing: spacing });
  return doc.y;
}

function rule(y, w = 46, color = GOLD) {
  doc.save().strokeColor(color).lineWidth(0.6)
    .moveTo(PAGE_W / 2 - w / 2, y).lineTo(PAGE_W / 2 + w / 2, y).stroke().restore();
}

const NUMWORDS = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN',
  'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN', 'TWENTY',
  'TWENTY-ONE', 'TWENTY-TWO', 'TWENTY-THREE', 'TWENTY-FOUR', 'TWENTY-FIVE', 'TWENTY-SIX', 'TWENTY-SEVEN', 'TWENTY-EIGHT', 'TWENTY-NINE', 'THIRTY',
  'THIRTY-ONE', 'THIRTY-TWO', 'THIRTY-THREE', 'THIRTY-FOUR', 'THIRTY-FIVE', 'THIRTY-SIX', 'THIRTY-SEVEN', 'THIRTY-EIGHT', 'THIRTY-NINE', 'FORTY'];

// ---------- cover ----------
if (fs.existsSync(COVER)) {
  addPage({ type: 'cover' });
  doc.page.margins = { top: 0, bottom: 0, left: 0, right: 0 };
  const imgW = 612 * (832 / 1248);
  doc.image(COVER, (PAGE_W - imgW) / 2, 0, { height: PAGE_H });
  doc.save();
  doc.fillOpacity(0.8).rect(0, 0, PAGE_W, 192).fill('#0a1114');
  doc.restore();
  doc.save().strokeColor('#c9a961').lineWidth(0.6).moveTo(0, 192).lineTo(PAGE_W, 192).stroke().restore();
  doc.font(F.bold).fontSize(40).fillColor('#f2e6cd')
    .text('LOWWATER', 0, 52, { width: PAGE_W, align: 'center', characterSpacing: 7, lineBreak: false });
  doc.font(F.regular).fontSize(9).fillColor('#c9a961')
    .text('THE TWELVE-MINUTE CITY', 0, 106, { width: PAGE_W, align: 'center', characterSpacing: 3.4, lineBreak: false });
  doc.save().strokeColor('#c9a961').lineWidth(0.7).moveTo(PAGE_W / 2 - 24, 128).lineTo(PAGE_W / 2 + 24, 128).stroke().restore();
  doc.font(F.italic).fontSize(8.4).fillColor('#e8ddc8')
    .text('A novel of the city at the end of the rift', 0, 140, { width: PAGE_W, align: 'center', lineBreak: false });
  doc.font(F.regular).fontSize(7.2).fillColor('#c9a961')
    .text('A NOVEL', 0, 164, { width: PAGE_W, align: 'center', characterSpacing: 4, lineBreak: false });
  doc.page.margins = { ...M };
}

let titlePageIndex = -1;

// ---------- front matter ----------
addPage({ type: 'front' });
doc.y = 210;
center('LOWWATER', { size: 34, spacing: 8, color: INK });
rule(doc.y + 16, 60);
doc.y += 44;
center('THE TWELVE-MINUTE CITY', { size: 11, spacing: 3.4, color: GREY });
doc.y += 26;
center('A NOVEL', { size: 8.5, spacing: 3, color: GOLD });

addPage({ type: 'front' });
titlePageIndex = pages.length - 1;
doc.y = 150;
  center('LOWWATER', { size: 38, spacing: 8 });
doc.y += 26;
center('THE TWELVE-MINUTE CITY', { size: 12.5, spacing: 4, color: GREY });
rule(doc.y + 26, 70);
doc.y += 54;
center('A NOVEL OF THE CITY AT THE END OF THE RIFT', { size: 8, spacing: 2.4, color: GOLD });
doc.y = 430;
  center('Lowwater is a work of fan fiction.\nFortnite and its characters belong to Epic\u00A0Games.\nThe city, its districts, its crimes and its residents\nare original to this story.\nNo affiliation or endorsement is implied.', { size: 8.2, color: GREY });
doc.y = 520;
center('First edition · December 2026', { size: 8, color: GREY });

addPage({ type: 'front' });
doc.y = 252;
center('For the night staff.', { font: 'italic', size: 10.5, color: INK });
doc.y += 10;
center('And for everyone who holds the door.', { font: 'italic', size: 10.5, color: INK });

addPage({ type: 'front' });
doc.y = 150;
doc.font(F.italic).fontSize(11).fillColor(GREY)
  .text('A city that cannot afford to be generous is not a city. It is a ledger.', M.left + 40, doc.y, { width: TEXT_W - 80, align: 'center', lineGap: 4 });
doc.y += 18;
center('— Midas, at the seawall anniversary', { size: 8.5, color: GOLD });
doc.y = 300;
doc.font(F.italic).fontSize(11).fillColor(GREY)
  .text('Every door in this town opens twice.\nOnce for the people who pay.\nOnce for the people who hold it.', M.left + 40, doc.y, { width: TEXT_W - 80, align: 'center', lineGap: 4 });
doc.y += 18;
center('— Val Reyes, night ambulance 04', { size: 8.5, color: GOLD });

// Contents
// Page numbers are only known after layout. The first pass writes toc.json;
// the build then runs itself again with TOC_READ=1 to print the numbers.
const TOC_JSON = path.join(ROOT, 'toc.json');
let TOC_MAP = {};
if (process.env.TOC_READ) {
  if (!fs.existsSync(TOC_JSON)) {
    console.error('toc.json not found. Run once without TOC_READ first.');
    process.exit(1);
  }
  try {
    TOC_MAP = JSON.parse(fs.readFileSync(TOC_JSON, 'utf8'));
  } catch {
    console.error('toc.json is not valid JSON. Delete it and run again.');
    process.exit(1);
  }
  const missing = bodyChapters.filter(c => !TOC_MAP[c.num]);
  if (missing.length) {
    console.error(`toc.json is missing ${missing.length} chapters. Run once without TOC_READ first.`);
    process.exit(1);
  }
}

function tocRows() {
  const rows = [];
  for (const p of parts) {
    if (!p.chapters.length) continue;
    if (!p.numeral || p.numeral === 'PROLOGUE') {
      for (const c of p.chapters) rows.push({ part: false, num: c.num, title: c.title });
    } else {
      rows.push({ part: true, label: 'PART ' + p.numeral, title: p.title });
      for (const c of p.chapters) rows.push({ part: false, num: c.num, title: c.title });
    }
  }
  return rows;
}

function drawTOC() {
  const rows = tocRows();
  addPage({ type: 'front' });
  doc.y = 78;
  center('CONTENTS', { size: 9, spacing: 3.4, color: GOLD });
  const per = Math.ceil(rows.length / 2);
  const xs = [M.left + 4, M.left + 152];
  const colW = 136;
  const ys = [112, 112];
  rows.forEach((r, i) => {
    const col = i < per ? 0 : 1;
    const x = xs[col];
    const y = ys[col];
    if (r.part) {
      doc.font(F.bold).fontSize(5.8).fillColor(GOLD)
        .text(r.label, x, y, { width: colW, lineBreak: false, characterSpacing: 1.1 });
      doc.font(F.bold).fontSize(7.4).fillColor(INK)
        .text(smart(r.title), x, y + 8, { width: colW, lineBreak: false });
      ys[col] += 21;
    } else {
      const label = r.num === 0 ? 'P' : String(r.num);
      doc.font(F.regular).fontSize(7.6).fillColor(GREY)
        .text(label, x, y, { width: 14, lineBreak: false });
      doc.font(F.regular).fontSize(7.6).fillColor(INK)
        .text(smart(r.title), x + 16, y, { width: colW - 30, lineBreak: false });
      const page = TOC_MAP[r.num];
      if (page) {
        doc.font(F.regular).fontSize(7.6).fillColor(GREY)
          .text(String(page), x + colW - 14, y, { width: 14, align: 'right', lineBreak: false });
      }
      ys[col] += 12.2;
    }
  });
}

drawTOC();

// The City
addPage({ type: 'front' });
doc.y = 96;
center('THE CITY', { size: 9, spacing: 3.2, color: GOLD });
doc.y += 20;
center('Lowwater', { font: 'bold', size: 22 });
doc.y += 24;
rule(doc.y, 40);
doc.y += 26;
doc.font(F.regular).fontSize(9.6).fillColor(INK).text(
  'Lowwater sits on the far side of a minor rift, an hour by ferry from anywhere the Island remembers. It was built by people who got out: loopers, escapees, snapshots, and the ordinary stubborn who came for the fishing and stayed for the rent.\n\nAt its centre is the Exchange, which owns the leases on the relays every citizen wears, and the twelve-minute buffer that makes death negotiable. Around it: Mercy Quay, where the clinic, the ferry and the radio market share a seawall. The Glass\u00A0Mile, where showrooms sit below an elevated tram and the hurricane barrier keeps the company dry. The Spillway, where the pumps, the implant stalls and the impound racetrack keep the city honest. And Crown Anchorage, where a shipyard chapel faces a dry dock, and a gold-plated manual switch sits below the ceremonial one.\n\nFour districts. One tide. One clock, stopped at 6:40.',
  M.left + 10, doc.y, { width: TEXT_W - 20, align: 'left', lineGap: 4.6 });
doc.y += 18;
center('· · ·', { size: 9, color: GOLD });

// The Cast
const cast = [
  ['Jules', 'engineer of the number four lift; daughter of Midas'],
  ['Jones', 'field agent, retired badly; remembers every address'],
  ['Midas', 'chair of the Exchange; the golden touch; her father'],
  ['Val Reyes', 'night ambulance 04; the dog in the footwell'],
  ['Inés Reyes', 'dispatch; keeper of the paper ledger'],
  ['Celia Orta', 'fleet inspector; owner of the blue coupe'],
  ['Imani', 'host of Lowwater Calling; the last tower standing'],
  ['Tomas Rill', 'crane operator; manifest 81; a brass thumb'],
  ['Remedy', 'the clinic; triage with the lights off'],
  ['Sora', 'independent engineer; the first relay'],
  ['Slone', 'IO auditor; a cheque and a fleet offshore'],
  ['Lynx', 'infiltrator; takes the jobs Celia cannot sign'],
  ['Evie', 'decoder; the count that came out wrong'],
  ['Skye & Ollie', 'scout, owl, ferry rigging'],
  ['Sparkplug', 'the garage; asks who owns the tools'],
  ['Valkyrie', 'gantry chief; the dry dock'],
  ['Mizuki', 'River Guard; gives up the bridge'],
  ['Power Chord', 'the stage; the gala; the distraction'],
  ['Shade', 'the impound loop; a rematch owed'],
  ['Crustina', 'the night counter; toppings as evidence'],
  ['Willow', 'the memory exchange; one erasure'],
  ['Tarana', 'reads the tide; admits when she guessed'],
  ['Sunbird', 'ferry windows by the stars'],
  ['Sabina', 'intel broker; one true detail too many'],
  ['Brite Bomber', 'evacuation trails; children who learn them'],
  ['Calamity', 'volunteer patrol; a sidearm on the wall'],
  ['Luca', 'seven years old; three taps, a pause, three'],
  ['Saint', 'cyber-dog; waits at the signal'],
];
addPage({ type: 'front' });
doc.y = 92;
center('THE CAST', { size: 9, spacing: 3.2, color: GOLD });
const castTop = 118;
const colX = [M.left, M.left + 148];
const colW = 132;
let col = 0;
let cy = castTop;
for (const [name, desc] of cast) {
  if (cy > BOTTOM - 44 && col === 0) { col = 1; cy = castTop; }
  doc.font(F.bold).fontSize(8.4).fillColor(INK).text(name, colX[col], cy, { width: colW, lineBreak: false });
  const h = doc.font(F.regular).fontSize(7.6).heightOfString(desc, { width: colW, lineGap: 1.4 });
  doc.font(F.regular).fontSize(7.6).fillColor(GREY).text(desc, colX[col], cy + 10, { width: colW, lineGap: 1.4 });
  cy += 10 + h + 4.4;
}
doc.y = cy;

// ---------- typesetter ----------
function smart(s) {
  let out = '';
  const src = s.replace(/\.\.\./g, '…');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '"') {
      const prev = src[i - 1] || ' ';
      const next = src[i + 1] || ' ';
      const opening = /[\s(\[—–“‘]/.test(prev) && !/[\s.,;:!?)]/.test(next);
      out += opening ? '“' : '”';
    } else out += c;
  }
  out = out.replace(/(\w)'(\w)/g, '$1’$2');
  out = out.replace(/(^|[\s(\[—–])'/g, '$1‘');
  out = out.replace(/'/g, '’');
  return out;
}

function parseRuns(s) {
  return s.split(/(\*[^*]+\*)/g).filter(Boolean).map(p =>
    (p.startsWith('*') && p.endsWith('*')) ? { text: p.slice(1, -1), italic: true } : { text: p, italic: false });
}

function wordWidth(word, italic, size) {
  return doc.font(italic ? F.italic : F.regular).fontSize(size).widthOfString(word);
}

function drawPara(text, c, opts = {}) {
  const size = opts.size || BODY;
  const lead = opts.lead || LEAD;
  const indent = opts.indent || 0;
  const offX = opts.x || 0;
  const width = opts.width || (TEXT_W - offX);
  const allItalic = !!opts.italic;
  const color = opts.color || INK;

  const runs = parseRuns(smart(text));
  const tokens = [];
  let pending = false;
  for (const r of runs) {
    for (const part of r.text.split(/(\s+)/)) {
      if (part === '') continue;
      if (/^\s+$/.test(part)) { pending = true; continue; }
      tokens.push({ text: part, italic: r.italic || allItalic, space: pending || tokens.length === 0 });
      pending = false;
    }
  }
  if (!tokens.length) return;

  const spaceW = wordWidth(' ', allItalic, size);

  // Break the paragraph into lines first. Page breaks then keep at least
  // two lines of a paragraph at the bottom and top of a page.
  const lines = [];
  let line = [], lineW = 0, avail = width - indent;
  for (const t of tokens) {
    const w = wordWidth(t.text, t.italic, size);
    const sp = (line.length && t.space) ? spaceW : 0;
    if (line.length && lineW + sp + w > avail + 0.01) {
      lines.push({ items: line, used: lineW, avail, indent: lines.length === 0 });
      line = []; lineW = 0; avail = width;
    }
    const sp2 = (line.length && t.space) ? spaceW : 0;
    line.push({ ...t, w });
    lineW += sp2 + w;
  }
  if (line.length) lines.push({ items: line, used: lineW, avail, indent: lines.length === 0 });

  const drawLine = (l, isLast) => {
    const y = doc.y;
    let x = M.left + offX + (l.indent ? indent : 0);
    const gaps = l.items.reduce((n, t, i) => n + (i > 0 && t.space ? 1 : 0), 0);
    let extra = 0;
    if (!isLast && gaps > 0) {
      extra = (l.avail - l.used) / gaps;
      if (extra > 5.2) extra = 0;
    }
    for (let i = 0; i < l.items.length; i++) {
      const t = l.items[i];
      if (i > 0 && t.space) x += spaceW + extra;
      doc.font(t.italic ? F.italic : F.regular).fontSize(size).fillColor(color)
        .text(t.text, x, y, { lineBreak: false });
      x += t.w;
    }
    doc.y = y + lead;
  };

  let i = 0;
  while (i < lines.length) {
    const fit = Math.floor((BOTTOM - doc.y + 0.5) / lead);
    if (fit <= 0) { addPage({ type: 'body', chapter: c, chapterStart: false }); continue; }
    const left = lines.length - i;
    if (left <= fit) {
      for (let k = 0; k < left; k++) drawLine(lines[i + k], i + k === lines.length - 1);
      i += left;
      break;
    }
    if (fit === 1) { addPage({ type: 'body', chapter: c, chapterStart: false }); continue; }
    let take = fit;
    if (left - take === 1) take -= 1;
    if (take < 2) { addPage({ type: 'body', chapter: c, chapterStart: false }); continue; }
    for (let k = 0; k < take; k++) drawLine(lines[i + k], false);
    i += take;
    addPage({ type: 'body', chapter: c, chapterStart: false });
  }
  doc.y += opts.after || 0;
}

function drawBlocks(blocks, c) {
  let first = true;
  for (const b of blocks) {
    if (b.t === 'break') {
      doc.y += SCENE.before;
      doc.font(F.regular).fontSize(9).fillColor(GOLD)
        .text('·   ·   ·', M.left, doc.y, { width: TEXT_W, align: 'center', lineBreak: false });
      doc.y += SCENE.after;
      first = true;
      continue;
    }
    if (b.t === 'quote') {
      drawPara(b.text, c, { italic: true, size: 10.4, lead: 16.4, x: 24, width: TEXT_W - 24 });
      doc.y += 5;
      first = true;
      continue;
    }
    drawPara(b.text, c, { indent: first ? 0 : 15 });
    first = false;
  }
}

// ---------- body ----------
const PART_TITLE_LINES = {
  TWO: ['WHAT WE DID', 'TO STAY ALIVE'],
  THREE: ['THE RIGHT', 'TO REFUSE'],
};
const PLATES = {
  ONE: { file: 'plate-mercy-quay.jpg', label: 'PLATE I', caption: 'Mercy Quay, 6:40 a.m.' },
  TWO: { file: 'plate-glass-mile.jpg', label: 'PLATE II', caption: 'The Glass Mile, under the barrier.' },
  THREE: { file: 'plate-crown-anchorage.jpg', label: 'PLATE III', caption: 'Crown Anchorage, the gilt drydock.' },
  FOUR: { file: 'plate-exchange-tower.jpg', label: 'PLATE IV', caption: 'The Exchange tower, one evening.' },
};
const SPOTS = {
  1: { file: 'spot-lift.jpg', width: 196, height: 146, caption: 'The number four lift.' },
  37: { file: 'spot-kettle.jpg', width: 184, height: 137, caption: 'A kettle that boils.' },
  38: { file: 'spot-saint.jpg', width: 190, height: 141, caption: 'Saint, off duty.' },
};
for (const p of parts) {
  if (!p.chapters.length) continue;
  const isPrologue = p.numeral === 'PROLOGUE';
  if (!isPrologue) {
    if ((pages.length + 1) % 2 === 0) addPage({ type: 'blank' });
    addPage({ type: 'part', part: p });
    doc.y = PART_TOP;
    center(p.numeral, { size: 9, spacing: 4, color: GOLD });
    doc.y += 18;
    center((PART_TITLE_LINES[p.numeral] || [p.title]).join('\n'), { font: 'bold', size: 26, color: INK });
    doc.y += 14;
    rule(doc.y, 54);
    if (p.sub) {
      doc.y += 20;
      doc.font(F.italic).fontSize(10).fillColor(GREY)
        .text(p.sub, M.left + 36, doc.y, { width: TEXT_W - 72, align: 'center', lineGap: 4 });
    }
    const plate = PLATES[p.numeral];
    if (plate) {
      addPage({ type: 'plate', part: p });
      doc.image(path.join(ROOT, 'assets', 'illustrations', plate.file), (PAGE_W - 280) / 2, 64, { width: 280, height: 376 });
      doc.y = 500;
      center(plate.label, { size: 7.5, spacing: 2.2, color: GOLD });
      doc.y += 12;
      center(plate.caption, { font: 'italic', size: 9, color: GREY });
    }
  }

  for (const c of p.chapters) {
    addPage({ type: 'body', chapter: c, chapterStart: true });
    let cy = CH_TOP;
    if (c.num === 0) {
      doc.font(F.bold).fontSize(8.5).fillColor(GOLD);
      doc.text('PROLOGUE', M.left, cy, { width: TEXT_W, align: 'center', characterSpacing: 3 });
      cy += OPENER.label;
    } else if (c.num > 0) {
      doc.font(F.bold).fontSize(8.5).fillColor(GOLD);
      doc.text('CHAPTER ' + NUMWORDS[c.num], M.left, cy, { width: TEXT_W, align: 'center', characterSpacing: 3 });
      cy += OPENER.label;
    }
    doc.y = cy;
    center(c.title, { font: 'bold', size: 20, color: INK });
    doc.y += OPENER.title;
    if (c.where) {
      doc.font(F.italic).fontSize(8.8).fillColor(GREY)
        .text(c.where, M.left, doc.y, { width: TEXT_W, align: 'center', lineGap: 2 });
    }
    doc.y += OPENER.date;
    rule(doc.y, 34);
    doc.y += OPENER.rule;

    const spot = SPOTS[c.num];
    if (spot) {
      const sw = spot.width;
      const sh = spot.height;
      doc.image(path.join(ROOT, 'assets', 'illustrations', spot.file), (PAGE_W - sw) / 2, doc.y + 2, { width: sw });
      doc.y += sh + 12;
      rule(doc.y, 16);
      doc.y += 10;
      center(spot.caption, { font: 'italic', size: 7.8, color: GREY });
      doc.y += 10;
    }

    drawBlocks(c.blocks, c);
  }
}

// ---------- back matter ----------
addPage({ type: 'back' });
doc.y = 100;
center('A NOTE ON THE LORE', { size: 9, spacing: 3.2, color: GOLD });
doc.y += 26;
doc.font(F.regular).fontSize(9.8).fillColor(INK).text(
  'This story takes place in an unrecorded visit to the Island, after the events of Rise of Midas and after the Zero Crisis. The Loop, the Storm, the Zero Point, the Seven and the Imaginary Order are Epic’s. Agent Jones has already betrayed the Order and stood with the Foundation. Jules is an engineer, and Midas’s daughter. Midas has come back from the Underworld with a crew whose loyalty he questions, and a company he means to leave to somebody.\n\nLowwater is not on any map of the Island. It is reached through a minor rift, by ferry, and it keeps its own time. The city, its relay network, the twelve-minute buffer, the Exchange, the Mutual, the River Guard and every resident named here are inventions for this story. The Fortnite characters are used with affection and without permission. If you own the rights and you would like to talk, the blue coupe is parked outside.',
  M.left + 10, doc.y, { width: TEXT_W - 20, align: 'left', lineGap: 5 });
doc.y += 26;
center('· · ·', { size: 9, color: GOLD });

addPage({ type: 'back' });
doc.y = 96;
center('THE TWELVE', { size: 9, spacing: 3.2, color: GOLD });
doc.y += 18;
center('Rules of Continuity', { font: 'italic', size: 14 });
doc.y += 28;
const rules = [
  ['1', 'Every body carries a relay. The relay keeps the last twelve minutes.'],
  ['2', 'Die inside the window and you may be restored, if the lease is paid.'],
  ['3', 'A restore returns the body. It does not return the twelve minutes.'],
  ['4', 'The Count is a lease, not a life. It can be shortened by the Exchange.'],
  ['5', 'A technique is an overdraft. Spend blue and the city remembers it.'],
  ['6', 'The Quiet can mute a street, a district, or a city. It is legal.'],
  ['7', 'Snapshots have the same rights as originals. In law. In practice, see 4.'],
  ['8', 'A conductor may not be owned. Lowwater has been pretending otherwise for sixty years.'],
];
for (const [n, t] of rules) {
  if (doc.y > BOTTOM - 40) { addPage({ type: 'back' }); doc.y = 96; }
  const y0 = doc.y;
  doc.font(F.bold).fontSize(9).fillColor(GOLD).text(n, M.left + 20, y0, { width: 16, lineBreak: false });
  doc.font(F.regular).fontSize(9.6).fillColor(INK).text(t, M.left + 46, y0, { width: TEXT_W - 52, lineGap: 3.4 });
  doc.y = Math.max(doc.y, y0 + 16) + 8;
}

addPage({ type: 'back' });
doc.y = 120;
center('ACKNOWLEDGEMENTS', { size: 9, spacing: 3.2, color: GOLD });
doc.y += 26;
doc.font(F.regular).fontSize(9.8).fillColor(INK).text(
  'For everyone who has ever held a door for a stranger and waited to see if anybody else was coming.\n\nFor the night staff. For the dispatchers who keep a tape. For the mechanics who take the name off the design and put the override in anyway.\n\nAnd for the dog at the crossing,\nwho waited for the light.',
  M.left + 30, doc.y, { width: TEXT_W - 60, align: 'center', lineGap: 5 });
doc.y += 38;
rule(doc.y, 30);
doc.y += 38;
center('COLOPHON', { size: 8.5, spacing: 3, color: GOLD });
doc.y += 22;
doc.font(F.regular).fontSize(8.2).fillColor(GREY).text(
  `Set in Georgia. ${countedChapters} chapters.\n${bodyChapters.reduce((n, c) => n + c.blocks.filter(x => x.t === 'p').length, 0).toLocaleString('en-US')} paragraphs, ${words.toLocaleString('en-US')} words.\n${Object.keys(PLATES).length} plates and ${Object.keys(SPOTS).length} spot drawings.\nComposed as a print-ready book at 5.5 by 8.5 inches.\nLowwater, December 2026.`,
  M.left + 40, doc.y, { width: TEXT_W - 80, align: 'center', lineGap: 4 });

// ---------- headers, folios, outline ----------
const range = doc.bufferedPageRange();
const bodyStart = pages.findIndex(p => p.type === 'body');
const chapterPages = {};
for (const c of bodyChapters) {
  const idx = pages.findIndex(p => p.type === 'body' && p.chapter === c && p.chapterStart);
  if (idx >= 0) chapterPages[c.num] = idx;
}
const tocOut = {};
for (const c of bodyChapters) {
  if (chapterPages[c.num] != null) tocOut[c.num] = chapterPages[c.num] - bodyStart + 1;
}
fs.writeFileSync(TOC_JSON, JSON.stringify(tocOut));
for (let i = 0; i < range.count; i++) {
  const p = pages[i];
  doc.switchToPage(i);
  const savedMargins = { ...doc.page.margins };
  doc.page.margins = { top: 0, bottom: 0, left: 0, right: 0 };
  doc.y = 0;
  const folio = i - bodyStart + 1;
  if (p.type === 'body' && !p.chapterStart) {
    doc.font(F.regular).fontSize(7.2).fillColor(GREY);
    const title = (p.chapter && p.chapter.title) ? smart(p.chapter.title).toUpperCase() : 'LOWWATER';
    if ((i + 1) % 2 === 0) {
      doc.text('LOWWATER', M.left, HEADER_Y, { width: TEXT_W, align: 'left', characterSpacing: 1.6, lineBreak: false });
    } else {
      doc.text(title, M.left, HEADER_Y, { width: TEXT_W, align: 'right', characterSpacing: 1.6, lineBreak: false });
    }
  }
  // Number the back matter, but leave the final colophon page unnumbered.
  if (p.type === 'body' || (p.type === 'back' && i < range.count - 1)) {
    doc.font(F.regular).fontSize(8.6).fillColor(GREY)
      .text(String(folio), M.left, FOLIO_Y, { width: TEXT_W, align: 'center', lineBreak: false });
  }
  doc.page.margins = savedMargins;
  doc.y = 0;
}

doc.outline.addItem('Title Page', { pageNumber: titlePageIndex >= 0 ? titlePageIndex : 2 });
for (const p of parts) {
  if (!p.chapters.length) continue;
  let startPage = pages.findIndex(x => x.type === 'part' && x.part === p);
  if (startPage < 0 && p.chapters.length) startPage = pages.findIndex(x => x.type === 'body' && x.chapter === p.chapters[0] && x.chapterStart);
  const item = doc.outline.addItem(p.numeral === 'PROLOGUE' ? 'Prologue' : (p.title || p.numeral), { pageNumber: startPage });
  for (const c of p.chapters) {
    const cp = chapterPages[c.num];
    if (cp != null && c.title) item.addItem(c.num === 0 ? 'Prologue: ' + c.title : `${c.num}. ${c.title}`, { pageNumber: cp });
  }
}

doc.end();
await new Promise(r => stream.on('finish', r));

const pageCountOk = TARGET_PAGES == null || pages.length === TARGET_PAGES;
const mapComplete = bodyChapters.every(c => tocOut[c.num] != null);

if (!pageCountOk) {
  console.error(`Page count ${pages.length}; expected ${TARGET_PAGES}.`);
  fs.rmSync(TEMP_OUT, { force: true });
  process.exit(1);
}
if (!mapComplete) {
  console.error('Contents map is incomplete.');
  fs.rmSync(TEMP_OUT, { force: true });
  process.exit(1);
}

if (!process.env.TOC_READ) {
  console.log('First pass complete. Building the numbered PDF...');
  const r = spawnSync(process.execPath, [process.argv[1]], {
    stdio: 'inherit',
    env: { ...process.env, TOC_READ: '1' },
  });
  fs.rmSync(TEMP_OUT, { force: true });
  process.exit(r.status ?? 1);
}

if (JSON.stringify(tocOut) !== JSON.stringify(TOC_MAP)) {
  fs.writeFileSync(TOC_JSON, JSON.stringify(tocOut));
  console.error('Contents numbers changed. Run again.');
  fs.rmSync(TEMP_OUT, { force: true });
  process.exit(1);
}

try {
  fs.renameSync(TEMP_OUT, FINAL_OUT);
} catch (e) {
  console.error('Could not replace the final PDF:', e.message);
  fs.rmSync(TEMP_OUT, { force: true });
  process.exit(1);
}

console.log(JSON.stringify({
  chapters: countedChapters,
  words,
  pdfPages: pages.length,
  plates: Object.keys(PLATES).length,
  spots: Object.keys(SPOTS).length,
  bodyStart,
  out: FINAL_OUT,
}, null, 2));
