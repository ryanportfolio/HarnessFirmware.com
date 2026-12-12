# Wingbeat

Type: pitch + explainer

A developer should feel the relief of eight wings moving again and understand why Harness Firmware has a different model review a change, verifies the finding, then checks the repair.

Make a silent 16:9 JavaScript short for people who write software with AI. One real failure from [PR #24](https://github.com/ryanportfolio/HarnessFirmware.com/pull/24), with new artwork instead of the original scenes. Teach a habit the viewer can copy: send the code to a fresh reviewer, reproduce the failure, make the smallest useful change, then repeat the test and the review. Facts and limits: [source ledger](facts.md).

## Direction

Nine folded paper swallows live in separate animations inside a single window. Stillness itself is the bug. The fold of the broken bird becomes the crease of a sheet of source code. The same change crosses from Claude to Codex. Review copies spread apart, then converge on one read. Make the repair one visible line of paper. A repeated resize is the control in the experiment: same camera, same gesture, same bird, different outcome. Hold the failure long enough to feel uncomfortable before the corrected flock carries on.

The three director pitches gave us the wingbeat and repeated corner pull, the crop that leaves the conversation behind, and a short bypass around one failed scene. Keep the cast to birds and readable code. Do not add toys, a machine, a second example or a leaderboard. Reuse the site's type, palette and four-path mark, but no old film art. Let the eye register the result before the words explain it.

## Approved timing

| Time | Picture and action | What the viewer learns | Colour |
|---|---|---|---|
| 0–5 | Pull the window corner. The middle bird falls back to a poster. All wings lock in midair. | One failure froze nine animations | Paper, forest, amber |
| 5–11 | Open the middle sheet. The code leaves the builder's side and five independent reading copies fan out. | Codex reviewers start without Claude's chat | Paper, ink, green |
| 11–16 | Two excerpts align. The failed scene was cleared, then read again. | What Codex spotted | Ink, amber |
| 16–21 | Deliberately break the same animation on resize. Count the moving birds. | The failure can be reproduced | Forest, amber |
| 21–26 | Make room for the actual guard above the broken read. | One line skips just the failed animation | Paper, green |
| 26–32 | Repeat the corner pull. Eight birds keep flying. One stays a poster. | The same check distinguishes before from after | Forest, amber, green |
| 32–37 | Send the repaired code back to Codex. Leave the birds flying. | One reviewer rechecks the change and the person decides whether to merge | Green, paper |
| 37–42 | Eight birds fly out of the grid as the paper folds into the Harness mark. Hold the name, review habit and domain. | Where to get independent review | Ink, green, paper |

The opening previews the failure found by Codex. The second freeze is a deliberate test, repeated after the fix. The recheck reports only the reviewed revision, never a blanket approval.

The approved timing cut fixes the rhythm. Keep the second resize and the eight continuing wingbeats through revisions.

## Play the film

From the website repository with its existing esbuild dependency installed, run `node docs/review-film/pack.mjs wingbeat.html` and open the resulting file. It contains the original artwork, code, fonts and licenses. No server is required for the packed file. To edit the source without repacking, serve the repository root and visit `/docs/review-film/`. Space plays or pauses, the arrows move one second, and `[` and `]` jump to adjacent chapters. Append `?t=27.8` to open paused on the second resize. `window.renderAt(seconds)` and `window.__anim.seek(seconds)` both pause and draw immediately.
