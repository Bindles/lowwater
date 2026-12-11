# Lowwater — 500-Point Scorecard

A repeatable editorial score for the five things the book must do: **fun, creativity, dramatic, surprising, emotional**.

The score is not a word-count contest. It is a rubric with a written ledger. `score.mjs` supplies evidence; the editor supplies judgment. `score.json` records the 25 criterion scores. `score.mjs --check-score` verifies the arithmetic.

## The score

**25 criteria × 0–4 = 100 raw points. Multiply by 5 for the 500-point total.**

Each dimension has five criteria: 20 raw points, 100 scaled points. The total is the sum of the five scaled dimensions.

| Dimension | Criteria | Raw max | Scaled max |
|---|---:|---:|---:|
| Fun | 5 | 20 | 100 |
| Creativity | 5 | 20 | 100 |
| Dramatic | 5 | 20 | 100 |
| Surprising | 5 | 20 | 100 |
| Emotional | 5 | 20 | 100 |
| **Total** | **25** | **100** | **500** |

### Anchors

| Score | Meaning |
|---:|---|
| 0 | Absent. The book does not attempt it. |
| 1 | Weak. It appears, but a reader would not remember it. |
| 2 | Functional. It works; it is not distinctive. |
| 3 | Strong. A reader notices it and could quote it. |
| 4 | Exceptional. It is part of why the book stays with a reader. |

### What separates 3 from 4

| Dimension | A 3 | A 4 |
|---|---|---|
| Fun | A chapter is amusing. The banter is in voice. | A scene is built on a comic idea and pays it off. The joke survives a reread. |
| Creativity | Images and terms are fresh. The world is coherent. | The invention changes how the reader sees the city or the plot. |
| Dramatic | The stakes are clear. Scenes escalate. | A set piece removes an exit and costs a person something irreversible. |
| Surprising | A turn is earned. Clues exist. | The turn reconfigures an earlier scene. The reread is better. |
| Emotional | Feeling is shown through body or object. | A small physical detail carries a relationship. The reader feels it without being told. |

### Rules

1. Read the chapter for pleasure first. Score the experience, not the tally.
2. Run `score.mjs` second. Use it to find thin chapters and to check that a pass changed something.
3. A metric can rise while the book gets worse. Reject that change.
4. Do not score named emotion as shown emotion. This book shows feeling through hands, objects, silence and cost. The script's `emotion` count is a lexical signal, not a verdict.
5. Do not score a joke that costs a character dignity or undercuts a death.
6. One piece of evidence earns one point. F3 owns running gags, S2 owns plot clues, S5 owns reread details, D5 owns cost, E2 owns body. A scene can support more than one criterion, but the table names the specific signal.
7. Keep the story, cast and ending intact. The passes sharpen; they do not rewrite.

## Current result

**475 / 500 — 95%.**

Baseline: **450 / 500 — 90%**. Gain: **+25 points**.

| Dimension | Baseline | Final | Change |
|---|---:|---:|---:|
| Fun | 18 / 20 (90%) | 19 / 20 (95%) | +1 |
| Creativity | 18 / 20 (90%) | 19 / 20 (95%) | +1 |
| Dramatic | 18 / 20 (90%) | 19 / 20 (95%) | +1 |
| Surprising | 18 / 20 (90%) | 19 / 20 (95%) | +1 |
| Emotional | 18 / 20 (90%) | 19 / 20 (95%) | +1 |
| **Total** | **90 / 100 (450)** | **95 / 100 (475)** | **+25** |

The authoritative criterion scores are in [`score.json`](score.json). Run `bun score.mjs --check-score` to verify them.

## The 25 criteria

### Fun — 19 / 20

| # | Criterion | What a 4 looks like | Base | Final | Evidence |
|---|---|---|---:|---:|---|
| F1 | Comic premise | The civic language and the bodily stakes are funny and frightening at once. | 4 | 4 | The Count is a lease. The city runs on minutes. The gap between "continuity restore" and "twelve minutes" is the engine of the humor. |
| F2 | Banter and voice | Characters fence without explaining the joke. | 4 | 4 | 655 banter passes; banter appears in 41/41 chapters. New exchanges in ch6, 9, 11, 12, 15, 21, 22, 26–28, 31 and 34. |
| F3 | Running gags and callbacks | Small jokes return and change meaning. | 3 | 4 | The tram belt returns with a bill and a note. Saint's ticking foot. "The job came with the dog." |
| F4 | Playful set pieces | A scene is built like a joke and paid off like a plot. | 4 | 4 | The number four lift, the drydock heist, the fish-van broadcast, the wedding phone tree. |
| F5 | Tonal control | Jokes are dry, short, and never land on a victim. | 3 | 3 | The new lines stay inside character. No joke is made of a patient, a death or a bereaved family. The fish-van broadcast keeps its nerve inside a serious night. |

### Creativity — 19 / 20

| # | Criterion | What a 4 looks like | Base | Final | Evidence |
|---|---|---|---:|---:|---|
| C1 | Original world | The premise produces its own physics, language and moral problems. | 4 | 4 | A city that leases twelve-minute restores; districts, wards, Counts, continuity, the Exchange. |
| C2 | Invented language | Terms feel used, not explained. | 4 | 4 | 511 invented-term uses; 96.2 per 10,000 words. |
| C3 | Image and metaphor | Images are fresh, concrete and load-bearing. | 3 | 4 | 132 metaphors. "A cathedral with the roof taken off." "A spine of wet steel." "A city seen from below." |
| C4 | Sensory texture | The reader can smell, hear and touch the place. | 4 | 4 | 494 sensory details. Salt, hot brake pads, wet iron, warm enamel, herring, chlorine. |
| C5 | Structural variety | The book changes form without showing off. | 3 | 3 | Parts, memos, radio, trial, inquiry, the Keeper. The passes added texture, not a new formal device. |

### Dramatic — 19 / 20

| # | Criterion | What a 4 looks like | Base | Final | Evidence |
|---|---|---|---:|---:|---|
| D1 | Stakes | Something irreplaceable can be lost in every part. | 4 | 4 | 445 stakes cues. The Count, the flood, forty-one patients, the shredder, the tower. |
| D2 | Escalation | Each set piece removes an exit. | 4 | 4 | Gate, cable, pump, drydock, tower. The cast keeps losing the safe way out. |
| D3 | Chapter hooks | The next chapter is unavoidable. | 3 | 3 | 5/41 chapters have a lexical hook cue. The detector is deliberately strict; the editor reads the ends. "The pipes went still." "He stayed." "For now." |
| D4 | Set-piece clarity | The reader can draw the space and follow the plan. | 4 | 4 | The pump station, the drydock, the mail office and the tower are physically legible. |
| D5 | Cost | Victory is paid for by a person, not a statistic. | 3 | 4 | Remedy's laugh at the ceiling. Jones's relay debt. Sora's nineteen years. |

### Surprising — 19 / 20

| # | Criterion | What a 4 looks like | Base | Final | Evidence |
|---|---|---|---:|---:|---|
| S1 | Reversals | The turn is unexpected and earned. | 4 | 4 | 620 reversal cues. Rusk's driver. The Harbormaster turning toward the skiff. The Keeper saying "Yes" in Val's voice. |
| S2 | Fair clues | A reread shows the answer was on the page. | 3 | 4 | Manifest eighty-one. The black bishop. The ninth of March on the pump notice (ch12) returns as the postmark in the Dead Letter Office (ch28). |
| S3 | Character revelations | A person is revealed, not retconned. | 4 | 4 | Sora's drawer. Midas's clasp. Tomas as Jules's godfather. |
| S4 | Structural surprise | The book's shape delivers a turn. | 4 | 4 | The Berth trial, the inquiry, the Keeper's question. The city itself answers. |
| S5 | Reread rewards | Small details change on a second read. | 3 | 3 | The peach, the right blue tablecloth, the kettle boiling slower. |

### Emotional — 19 / 20

| # | Criterion | What a 4 looks like | Base | Final | Evidence |
|---|---|---|---:|---:|---|
| E1 | Attachment | The reader wants these people safe. | 4 | 4 | Jules, Val, Saint, Inés, the woman of eighty-one. The book earns the want. |
| E2 | Vulnerability and body | Feeling is carried by hands, breath, weight and touch. | 3 | 4 | 445 body cues, 450 touch cues. Val's hands on the wheel. Inés's cup. Sora's cracked smile. Jules's thumb on the kettle dent. |
| E3 | Grief and loss | The dead are people, not a body count. | 4 | 4 | Ada's six years. The stone with 406 names. "He stayed." |
| E4 | Warmth and connection | Tenderness is specific and unsentimental. | 4 | 4 | The chess set, the shared dinner, the wedding phone tree. |
| E5 | Restraint | The book does not tell the reader what to feel. | 3 | 3 | Only 60 named-emotion words. Feeling is shown. |

## Pass log

Each pass moves one criterion by one point. That is +1 raw point, or +5 on the 500-point scale. The pass totals are in `score.json`; `--check-score` verifies the first total is the baseline and the last is the final total. The metrics below are cumulative at the end of the pass, not isolated deltas.

| Pass | Focus | Criterion moved | What changed | Cumulative evidence | Total |
|---:|---|---|---|---|---:|
| 0 | Baseline | — | No changes. Scored the 52,551-word manuscript. | humor 69; banter 635; metaphors 128; sensory 488; reversals 605; body 439; touch 445; unique 1,247. | 450 |
| 1 | Creativity | C3 Image and metaphor 3 → 4 | Added concrete images: the hill "undressed," the lift's cough, the warm kettle enamel, the "spine of wet steel." | metaphors 128 → 130; sensory 488 → 491. | 455 |
| 2 | Fun | F3 Running gags 3 → 4 | Added the tram-belt return and the fish-van "pre-salted" exchange. Saint's tick and "the job came with the dog" already carried the gag. | humor 69 → 71; humor chapters 19 → 20. | 460 |
| 3 | Surprising | S2 Fair clues 3 → 4 | Planted the ninth of March on the pump notice; paid it off in the Dead Letter Office. | reversals 605 → 614; playful 452 → 457. | 465 |
| 4 | Dramatic | D5 Cost 3 → 4 | Sharpened three confrontations: "Then get me the number for the sea." "Then stand on it." "It's a speed." Added Remedy's cost beat; the existing Jones and Sora debts carried the rest. | stakes 444 → 445; reversals 614 → 619; humor 71 → 83; humor chapters 20 → 22. | 470 |
| 5 | Emotional | E2 Vulnerability and body 3 → 4 | Added body beats: Val's hands on the wheel, Inés's cup, Sora's cracked smile, Jules's thumb on the dent. | body 439 → 445; touch 445 → 450; reversals 619 → 620; playful 457 → 459; words 52,551 → 53,128. | 475 |

## Evidence dashboard

Baseline → final. These are counts, not points. They show direction, not quality. The table is a snapshot; `bun score.mjs --markdown` prints the current version.

The script counts 53,128 words. The typeset body is 53,056 words. The difference is how the two tools count words, not missing prose.

| Signal | Baseline | Final | Change |
|---|---:|---:|---:|
| Words (script) | 52,551 | 53,128 | +577 |
| Humor words | 69 | 83 | +14 |
| Banter passes | 635 | 655 | +20 |
| Short dialogue | 1,218 | 1,244 | +26 |
| Metaphors | 128 | 132 | +4 |
| Sensory details | 488 | 494 | +6 |
| Invented terms | 509 | 511 | +2 |
| Stakes cues | 444 | 445 | +1 |
| Reversal cues | 605 | 620 | +15 |
| Named-emotion words | 60 | 60 | 0 |
| Body cues | 439 | 445 | +6 |
| Touch cues | 445 | 450 | +5 |
| Playful objects | 452 | 459 | +7 |
| Unique content | 1,247 | 1,255 | +8 |
| Chapters with humor | 19/41 | 22/41 | +3 |
| Chapters with banter | 41/41 | 41/41 | 0 |
| Chapters with hook cues | 5/41 | 5/41 | 0 |

### How to read the signals

- **Coverage** counts a chapter with humor at 2+ humor cues and a chapter with banter at 3+ passes. The thresholds are low; they show spread, not strength.
- **Banter** counts only short dialogue paragraphs that are adjacent in the manuscript. Two quotes separated by narration do not count. This is a stricter and more honest count than a raw dialogue tally.
- **Named emotion** counts words such as *fear*, *grief* and *love*. Low is not bad. This book shows feeling through the body and the object. The rubric scores the showing.
- **Unique content** counts content words that appear once in the whole manuscript. It is a specificity signal, not a quality score. A low count is normal for a novel with a controlled vocabulary.
- **Hook cues** is deliberately strict: a question or a turn word in the final sentence. Many strong chapter ends are quiet images, so the flagged chapter count undercounts. The editor reads the ends.
- **Playful objects** counts props such as the peach, the kettle, the tram belt, the chess set and the dog. It can rise without improving the book. Read the scene.

## Why 475 and not 500

The remaining 25 points are real, not withheld for effect.

| Gap | Points | What would earn them |
|---|---:|---|
| Fun: one more comic scene | 1 raw / 5 scaled | A dry comic scene inside a serious stretch, with no victim. The fish-van broadcast is the model. |
| Creativity: one new formal device | 1 raw / 5 scaled | A document, a radio segment or a trial transcript that only this book could contain. Do not add it unless it carries plot. |
| Dramatic: stronger chapter ends | 1 raw / 5 scaled | Rewrite two or three flat ends so they turn on a concrete threat or choice, not a question. Keep "The pipes went still." |
| Surprising: an earlier echo | 1 raw / 5 scaled | Echo the peach or the tram belt once in Part III before the Part IV payoff. |
| Emotional: hold two scenes longer | 1 raw / 5 scaled | Let the kettle scene and the stone scene breathe for one more beat. Do not name the feeling. |

A 500 would mean every chapter is exceptional in every dimension. That is not the goal. The goal is a book that is consistently strong and has a few moments a reader carries out of the city. 475 is that book.

## Reproduce the score and evidence

```bash
cd book
bun score.mjs                 # human-readable evidence
bun score.mjs --json          # per-chapter records
bun score.mjs --ends          # last sentence and strict hook cue
bun score.mjs --markdown      # evidence table for this file
bun score.mjs --check-score   # verify the 25 criteria and pass totals
```

The baseline can be rechecked from the pre-scoring commit. Run this from the repository root:

```bash
rm -rf /tmp/lowwater-baseline
mkdir -p /tmp/lowwater-baseline
git archive fdd2827 book/manuscript | tar -x -C /tmp/lowwater-baseline
cd book
MS_DIR=/tmp/lowwater-baseline/book/manuscript bun score.mjs
```

`score.json` is the criterion ledger. `score.mjs` does not award points. It keeps the passes honest.
