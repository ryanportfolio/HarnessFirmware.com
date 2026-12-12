# Source ledger: independent review

The case is [HarnessFirmware.com PR #24](https://github.com/ryanportfolio/HarnessFirmware.com/pull/24), not a composite. Website paths below are at `0fc5f7b485a93addd772d4f14208ffa030205907`. History references use `git show -s --format=%B 4b7700b5` (the [merge message](https://github.com/ryanportfolio/HarnessFirmware.com/commit/4b7700b51a4c95153dc78a92cc0d7c67bf7c6411)). Template paths are in [Harness-Firmware at 7a0ec5d](https://github.com/ryanportfolio/Harness-Firmware/tree/7a0ec5db5c0785eb53814ca162ca75ef9abac8aa).

| Fact | Screen material and limits | Source |
|---|---|---|
| Subject | Harness Firmware, harnessfirmware.com. Repository files that give Claude Code and Codex workflows including independent code review. | [Homepage](https://harnessfirmware.com/), `site/index.html:7-8,74,179-189` |
| Roles | Claude Opus co-authored the reel. A Codex full review found the card bug. Show the roles as Claude Code / Codex or Claude Opus / Codex, never invented dialogue, private thoughts or a claim that one model approved the broken version. | PR #24 message lines 1-49,137-146,164; `docs/skill-reel/facts.md:26-47` |
| Independence | A fresh reviewer gets the change, scope and checks, without the author's conversation. A second model family reviews the code. A finding must stand up against the code. | `site/index.html:134-135,179-189`; template `.agents/skills/impartial-review/SKILL.md:50-59,79-83`, `.claude/skills/impartial-review/SKILL.md:110-125` |
| Failure | Resize. A scene throws during repaint. `paint` clears `c.scene` and keeps the poster. The loop then tried to read `c.scene.period`, throwing before scheduling the next frame. All nine animations stopped. | PR #24 message lines 137-142; `site/skill-reel/cards.mjs:114-126,315,322-335` |
| Repair | `cards.mjs` · `c.scene = null;` · `for (const c of playing) {` · `if (!c.scene) continue;` · `c.t = (c.t + dt) % c.scene.period;` Skip just the unavailable scene. | `site/skill-reel/cards.mjs:123,332-335` |
| Evidence | Before and after the fix, deliberately make the merge scene fail during resize. Recorded result: “0 of 9 canvases moving before, 8 of 9 after, merge keeps its poster”. These are moving canvases, not tests passed. The film restages the result, not a recording or live benchmark. | PR #24 message lines 139-142 |
| Iteration | Check the finding, fix it, repeat relevant checks, re-review the revised change. In the merge workflow, a change invalidates earlier approval. This is a process, not a claim that any specific PR had zero remaining issues. | `site/index.html:89,94,179-184`; template `.agents/skills/merge/SKILL.md:68-73,106-129` |
| Follow-up, if needed | A later Codex review caught Pause being ignored while the reel loaded. After the fix, another Codex review caught the button still offering Play while a press cancelled loading. These were separate defects and fixes, not results of the nine-card test. | Commits `a7cf7028` and `862038fb`, `site/skill-reel/player.mjs:113-119,192-205` |
| Nine animations | Nine looping animations on the Skills page. Re-stage them with wholly new motion studies, not the original drawings, layout, or film. The failed card falls back to a still. | [Skills](https://harnessfirmware.com/skills), `site/skills.html:1`, `site/skill-reel/cards.mjs:1-16`, PR #24 Summary and Codex review |
| Mark and palette | Four H paths from `site/assets/harness-mark.svg:1`; ink `#0f1210`, paper `#f3f3ec`, green `#53db76`, muted `#b2b5ab`, amber `#efc87e` for the fault. | `site/styles.css:2-14`, `site/about.css:3-4`, `site/skill-reel/kit.mjs:14-22` |
| Type | Lineal 781 display, Fraunces 600 italic emphasis, Departure Mono 400 cues, Harness Text 500 supporting text. Include all four licenses in a portable copy. | `site/fonts.css:12-18,33-48`; `site/PROVENANCE.md:9-14` |

Keep the films distinct: the About film uses a particle lens over a synthetic diff. The skill reel uses a nine-instrument bench. Here the failure and the test are the subject. Do not reuse the nine original artworks. Avoid reusing those films' reveals, instruments as reviewer stand-ins or their end sequences.

## Direct evidence for the handoff

- [Original build 32ec872](https://github.com/ryanportfolio/HarnessFirmware.com/commit/32ec87220dedfb3f55c445bdbaa7d7aec14df4b6) credits Claude Opus 5.5. [PR #24, Codex review](https://github.com/ryanportfolio/HarnessFirmware.com/pull/24) identifies `/codex-fullreview`, a Codex manager and five sub-reviewers with `fork_turns none`. One had the brief. Five fresh contexts, **not** five different models. The reviewers did not inherit the builder's chat.
- [Fix b5f9099](https://github.com/ryanportfolio/HarnessFirmware.com/commit/b5f909942730660ba43f907d95104db552ae9d65) adds one executable guard in `cards.mjs` and separately fixes an unrelated poster script. The PR author reports the failure-injection check. Do not present it as run by the read-only reviewer.
- The same PR body records `/codex-review` inspecting the revised diff through `b5f9099`. It did not check GPU behavior. The later player change is outside that review. Avoid any “all clear” for the final PR.

## Caption and cue sheet

Narrative lines paraphrase the sources above. The birds, folds, page copies, animation positions and corner pull are visual explanations, not a claim about the original design. PR #24 is a link to the real incident, not a claim that its scene art is shown here.

| Display or cue | Grounding |
|---|---|
| Codex caught this in review / One animation failed / Why did all nine freeze? / RESIZE / PR #24 · REENACTMENT | Failure, Evidence |
| Claude Opus / CO-AUTHOR / Codex / `/codex-fullreview` / cards.mjs / 5 fresh reviewers / Reviewers never see this chat / Harness Firmware asks a second model | Roles, Independence, PR #24 Codex review |
| CODEX FINDING / One error stopped the loop all nine shared / ON FAILURE / NEXT STEP / c.scene = null; / c.scene.period | Failure, Repair |
| Reproduce the bug on resize / RESIZE TEST / BEFORE / 0 of 9 moving | Evidence |
| Skip just the failed animation / if (!c.scene) continue; / cards.mjs / + | Repair; diff notation as in b5f9099 |
| Repeat the same test / AFTER / 8 of 9 moving / Still image | Evidence |
| One fresh review checks the fix / `/codex-review` / No findings at / b5f9099 | PR #24, Codex review: single external-review pass over 2d740a9..b5f9099, no spawned agents and no findings on that revision only |
| You decide whether to merge | `site/index.html:90,135,184` and template `.agents/skills/merge/SKILL.md:14-24` (a human decision, not a software-enforced restriction) |
| Harness Firmware / Skills for Claude Code and Codex / Review with another model, retest, then review again / harnessfirmware.com | Subject, Roles, Iteration, Evidence |
