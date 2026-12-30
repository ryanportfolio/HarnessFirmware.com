# Pitfalls

> Accumulated project-specific gotchas. Dated entries, newest at the bottom. If this file exceeds ~200 lines, split by area (`pitfalls-<area>.md`) and update the CLAUDE.md index.

## Starter safety

This starter must not ship maintainer-only checkout paths, private workflow
rules, secrets, or local-machine assumptions. Put those in untracked personal
instructions or in a private fork-specific memory file instead.

Worktree changes are isolated. Before claiming a template change is available
somewhere else, verify the exact branch or checkout the user asked about. Do not
merge, pull into another checkout, or touch paths outside the current workspace
unless the user explicitly asks in the current session.

## Local preview servers: stale or wrong site (2026-07-18)

Symptom: opening a local dev/preview server shows an outdated version of the
site, or a completely different project.

Root causes:

1. **Server reuse on a busy port.** Preview tooling (and manual servers) reuse
   whatever is already bound to the port. A server left over from a prior
   session serves old code; a different project on a shared default port
   (3000/5173/8080) serves the wrong site entirely.
2. **Worktree mismatch.** Server launched from the main checkout while edits
   live in a git worktree (or the reverse) — edits never appear no matter how
   often the page reloads.
3. **Stale build output.** Serving `dist/`/`build/` without rebuilding after
   source edits.
4. **Browser cache / service worker.** Old assets persist even after the
   server itself is current.

Prevention protocol (run every time before trusting a preview):

1. Before starting: check the port (`netstat -ano | findstr :<port>` on
   Windows, `lsof -i :<port>` on Unix). Port busy → inspect the owning PID's
   command line and cwd; if they don't match the current checkout, kill it or
   start on a fresh unique port. Never assume a reused server is the right one.
2. After loading: **sentinel check** — verify the page contains a string unique
   to the change just made (via page-text extraction, not a screenshot glance).
   No sentinel visible → server is stale or wrong; stop and diagnose before
   claiming anything works.
3. Static builds: rebuild before serving; confirm output mtime is newer than
   the edited sources.
4. Staleness persists after 1–2 → hard reload, unregister service workers, or
   use a fresh browser profile.

## Cross-cutting engineering gotchas (2026-08-18, from cursor-team-kit review)

1. **History rewrites: tree-hash check.** Before any agreed rebase/squash of a
   pushed branch, capture `ORIGINAL_TREE=$(git rev-parse origin/<branch>^{tree})`;
   after rewriting, compare with `git rev-parse HEAD^{tree}`. Do not push if the
   tree changed unintentionally — the rewrite was supposed to reshape history,
   not content.
2. **JSON embedded in `<script>` tags.** `JSON.stringify`/`json.dumps` output is
   not HTML-safe: a `</script>` inside a string terminates the tag early. Escape
   `<`, `>`, `&` as `\u003c`, `\u003e`, `\u0026` before embedding.
3. **Backgrounded dev servers: fixed port.** Background shells have no TTY, so
   server startup messages can sit buffered and unread — with port 0
   (auto-assign) you can never learn which port was chosen. Always pass an
   explicit port to servers started in the background.

## Headed Chrome steals the screen unless you place it (2026-08-23)

Visual verification runs headed on the real GPU, and a plain
`chromium.launch({ headless: false, channel: "chrome" })` drops that window on
top of whatever the operator is doing and takes the keyboard with it.

Minimizing does not solve it. Measured on Windows 10 with two displays: a window
minimized through CDP (`Browser.setWindowBounds`, `windowState: "minimized"`)
loses its compositor surface and requestAnimationFrame throttles to **1 Hz**,
with or without `--disable-features=CalculateNativeWinOcclusion`. Screenshots
still return fresh pixels at 1 Hz, so a static DOM check passes while every
frame timing, scroll narrative and animation reading is garbage.

Fix: ordinary checks use `connectSharedChrome()` (`scripts/lib/shared-browser.mjs`),
one offscreen, muted Chrome for all sessions. Work that needs its own browser
(frame timing, heavy 3D, special flags) uses `scripts/lib/launch-chrome.mjs` ->
`launchPlacedChrome()`. It places the window on a display that is not holding the foreground window, then hands the
foreground back to the window that had it. `CHROME_PLACE` picks the mode:
`other-monitor` (default), `offscreen` (parked at -2400,-2400, rendered but
never visible, and the fallback when only one display is attached), or `here`.
Both placed modes held 100.5 fps on a 100 Hz panel, same as an unplaced window.

Notes for `launchPlacedChrome()`: `--window-position` applies to the first window of a launch, so one
launch per run. Placement is Windows-only and degrades to a plain headed launch
elsewhere. The DIP-to-pixel mapping assumes both displays share a scale factor.

## Playwright MCP plugin browser is a single shared instance (2026-08-29)

The official playwright plugin launches `npx @playwright/mcp@latest` with a
persistent profile. Two MCP server processes (a main session plus a subagent
with its own connection) cannot share that profile: the second gets
"Browser is already in use ... use --isolated" and blocks. Observed as a
~10-minute deadlock between a verifier subagent and its main session.

Fixes: the template ships `.mcp.json` defining `playwright-iso`
(`@playwright/mcp@latest --isolated`, in-memory profile; one browser per session,
shared by its subagents, so one agent at a time). Parallel subagents share one
test Chrome through `connectSharedChrome()` (`scripts/lib/shared-browser.mjs`, needs
a repo-local `playwright-core`), each in its own `browser.newContext()`. Never point a verifier subagent and the main
session at the shared plugin browser at the same time.

Same shape, different tool (2026-09-09): the desktop app's Browser pane
(`mcp__Claude_Browser__*`, `preview_start`) is one Chrome per app. A second
session or subagent asking for it gets "Another task's Chrome owns browser
slot". `--isolated` does not apply there; that string comes from the app, not
from this repo. Use `connectSharedChrome()` or `playwright-iso`
(one agent at a time) instead.

## Playwright motion captures: three traps (2026-09-22)

Each cost a retry while verifying a WAAPI headline animation:

1. **`document.hidden` never turns true.** A second tab brought to front, a tab opened
   in the same window over CDP (`Target.createTarget`, `newWindow: false`) and a
   CDP-minimized window all left it `false` with no `visibilitychange`. Test a
   visibility pause by redefining `document.hidden` and dispatching the event.
2. **`recordVideo` webm has no cue index.** Seeking it in a `<video>` returns the
   first frame for every `currentTime`. Pull frames by playing it and reading
   `requestVideoFrameCallback` `mediaTime` instead.
3. **Freezing WAAPI for frame-by-frame seeks.** `pause()` loses to a component that
   resumes its own animations (IntersectionObserver), and `play()` on an animation
   seeked past its end rewinds it and plays it again. Freeze with `playbackRate = 0`,
   seek via `currentTime`, then restore the rate and call `finish()`. Setting
   `currentTime` on an already-cancelled animation revives it, so seek only animations
   that are still live.

## Animated CSS blur: first-visit long frames (2026-09-23)

In Chrome, the first draw of each `filter: blur()` radius compiles a GPU program, and a
new intro's first raster of its glyph layers lands as one 50-100 ms frame. On the hero
headline this hit 8 of 10 first loads inside visible motion (confirmed with a
performance trace: GPU raster plus Skia shader compiles, no main-thread long task).
Pre-warming the blur radii offscreen made it worse and was backed out. What worked:
build the animations paused and start them about three frames later, so the long frame
lands before any ink shows. Second visits in the same profile have no compiles, so test
first-visit behavior in a fresh browser profile.

## Bash tool cwd resets between calls (2026-08-29)

The shell tool's working directory does not reliably persist across calls; it
intermittently resets to the parent workspace directory. Symptoms observed:
`npx tsc` resolving the dummy "not the tsc command you are looking for"
package from the wrong directory, and `git add` failing with "fatal: not a git
repository". Start compound commands with `cd <repo> &&` or use `git -C`.

## README is generated from the site source (2026-09-24)

`README.md` and `assets/readme/*.svg` are built by `node scripts/readme/build.mjs` from
`site/hero-pillars.mjs` (pillar words, lines, skills, timing), `site/server.mjs` (port) and
`scripts/readme/items.json` (one line per pillar skill or memory file, matched one to one).
Editing a pillar, its skills or the hero timing makes them stale
and `scripts/readme/verify.mjs` fails CI; run the build and commit the output. A pillar that
names a skill or memory file missing from `.claude/` stops the build. Letters in the art are
outlines from `scripts/readme/glyphs.json`; a character outside it fails the build until
`glyphs.py` is rerun with the character added (command in its header). The social preview PNG
is rasterized by hand with `node scripts/readme/social.mjs` and uploaded in repo Settings.

## Bash tool collapses doubled backslashes in heredocs (2026-09-19)

Text sent through the Bash tool loses one level of backslash escaping before the shell
sees it, even inside a quoted `<<'EOF'` heredoc: a Python literal `'a\\nb'` arrives as
`'a\nb'` (length 3, real newline). Writing JavaScript that must contain `"\n"` through a
Python heredoc therefore produced a string literal split across two lines and a
SyntaxError; a second heredoc "fix" did the same thing. Write files that need literal
backslash sequences with the Edit or Write tool, or keep the sequence out of the command
text (read it from a file). A JavaScript backslash-u escape (a Unicode code point written
as backslash, `u`, four hex digits) can arrive as the literal character through Bash and
Write alike: a dash-check regex turned into raw dashes. Check the bytes with `od -c` and
build the backslash with `String.fromCharCode(92)` when it must survive.

## `pkill -f` from the Bash tool kills the tool's own shell (2026-09-25)

The Bash tool runs each command as `bash -c "<whole command text>"`, so a `pkill -f <pattern>`
(or a `ps | grep <pattern> | kill` loop) whose pattern appears anywhere in that same command
matches the tool's own shell and ends it: exit code 144, no output. It cost three retries while
stopping preview servers. Kill by PID from a separate call (`ps -eo pid,args | grep ...` first,
then `kill <pid>`), or keep the pattern out of the command text.

## `vercel curl` from Git Bash: three traps (2026-09-25)

- Git Bash rewrites a leading-slash path argument into a Windows path: `vercel curl /robots.txt`
  requested `/C:/Program Files/Git/robots.txt`. Prefix the command with `MSYS_NO_PATHCONV=1`.
- It forwards every flag it does not own to curl, global CLI flags included, so `--scope` or
  `--debug` makes curl exit with "option ... is unknown" wherever they sit. Link the checkout
  instead (`vercel link --project harnessfirmware-com --scope sardonicasts-projects --yes`) and pass
  only `--deployment`; curl flags go after `--` (long forms work: `-- --silent --include`).
- In an unlinked worktree, `--yes` auto-links by creating a new empty project named after the
  folder. Link first. `vercel link` also writes `.env.local` and edits `.gitignore`; delete the
  file and revert the edit.

## Reveal animations must not keep a clip-path (2026-09-25)

An entrance animation that ends on `clip-path: inset(0)` with `animation-fill-mode: both` keeps
that clip forever, and a clip at the border box cuts italic overhang and descenders (Fraunces
lost the tail of "f", "d" and "y"). Fill `backwards` only, and give the clip negative insets
while it runs (`site/dither-effects.css`, `.mask-reveal`).

## CLS 0 does not mean no load shift (2026-09-25)

Layout-shift entries only score movement of visible content, so two real shifts on this site read
CLS 0: the homepage document growing ~11,000 px after first paint as the scroll scenes mounted
(below the viewport; the user saw the scrollbar thumb shrink), and the hero widening 15 px when the
smooth-scroll layer mounted at 100vw (the top-left corner stayed put). Measure load stability as
document.documentElement.scrollHeight and first-screen element boxes sampled every frame from FCP
to load+3 s, on a throttled network too, max over several runs because cells race first paint.
Scroll scenes must have their final height at first paint (mount before paint, or size the scroll
spacer at mount), and the smooth-scroll layer must be its final width from the first frame.

## `npm install` removes the Playwright the checks use (2026-09-28)

`package.json` lists only esbuild; `playwright-core` sits in `node_modules` as an extraneous
package that `scripts/lib/launch-chrome.mjs` imports. A plain `npm install` (for example before
`node scripts/build-site.mjs`) prunes it, and every headed-Chrome check then fails with
"launch-chrome needs playwright or playwright-core installed". Restore it without touching the
manifest or lockfile: `npm install --no-save playwright-core`.

## Canvas pixel checks need a twin baseline (2026-10-09)

Two runs of the same unchanged reel code in fresh headed Chrome differ by up to 8 pixels (one to
eleven levels) on a few scene frames (arena and showpiece at full size): the GPU rasterizes some
edges two ways, and a fresh browser picks one at random. A pixel-identity check against a single
baseline then reports false regressions. Capture the baseline twice, start every page paused
(`?t=0` in the dev player, so no frames play before the grab), and count a frame as changed only
when it differs from both baselines. The order of GPU work does change pixels for real: drawing
the end-move snapshots into the 1 x 1 sink after each snapshot instead of after all of them moved
a few intro pixels one level in every run (`prepareSteps` in `site/skill-reel/reel.mjs`).

## Playwright clicks miss controls under the smooth-scroll layer (2026-10-09)

On pages with the smooth-scroll layer (`/skills`, `/about`), the layer is `position: fixed` and
moved by a transform, so `locator.click()` cannot scroll a control into view and times out with
"element is outside of the viewport", or "site-header intercepts pointer events" when the control
sits under the fixed header. Scroll with `window.scrollBy(0, <element rect offset>)`, wait until
the element's rect settles, then click.

## Playwright clip screenshots drop :hover (2026-10-10)

In headed Chromium on Linux (Xvfb, Playwright 1.56), `page.screenshot({ clip })` and `fullPage: true`
fire `pointerleave` on the hovered element: a hover-armed button read `data-state="armed"` before the
capture and `idle` right after it, so every hover frame came back at rest and a review round was
wasted. Capture hover states with a CDP screencast instead (`Page.startScreencast`, timestamps from
`metadata.timestamp`, crop afterwards), or hold the state through a page hook, then verify the state
attribute in the frame you cite. A plain viewport `page.screenshot()` taken after reading the state is
fine.

## Cloud session start rebases a branch that carries a merge commit (2026-10-10)

In a cloud session, `.claude/hooks/session-start.sh` runs `git rebase origin/main` on the current
branch whenever the tree is clean. If the pushed branch already contains a `Merge main into ...`
commit, the rebase linearizes it, so after a container restart the local branch is ahead and behind
its remote with the same tree, and a plain push is rejected. Do not force-push. Confirm the tree
matches (`git rev-parse HEAD^{tree} origin/<branch>^{tree}`) and that `origin/main` is already an
ancestor of the remote branch, then reset the local branch to `origin/<branch>` and carry on.

## Page scrollbar reads body::-webkit-scrollbar (2026-10-17)

In Chrome 152 the page (viewport) scrollbar ignored `html::-webkit-scrollbar{width:12px}` and kept the 8px global rule; `body::-webkit-scrollbar` set it. `site/scrollbar.css` names both. Also: Chromium 121+ drops every `::-webkit-scrollbar` rule on an element whose `scrollbar-color` or `scrollbar-width` is set, and `scrollbar-color` inherits, so set the standard properties only for Firefox. Gate them with `@supports (-moz-appearance:none)`, never `@supports not selector(::-webkit-scrollbar)`: Firefox accepts unknown `::-webkit-` pseudo-elements as valid, so that test passed there and Firefox kept its default bar (user report, 2026-10-17).

## Grain layers: shared keyframes, overflow:clip, half pixels; perf A/B needs counts (2026-10-31)

`grain-jitter` in `site/styles.css` also drives `.living-system:after` in `site/living-system.css` (minified, one line). Changing the keyframes from `background-position` to `transform` overrode that rule's `transform:scaleX(-1)` and slid its `inset:0` box off the hero edges; a review caught it and the hero got its own mirrored keyframes. Grep every `@keyframes` name across `site/` before changing it. Now `grain-jitter` moves only `.grain-overlay::before` (styles.css); the hero uses its own `grain-jitter-mirror`, and `#skills:before` keeps its painted `ss-grain` steps (below).

Three more traps moving grain onto oversized, transform-animated boxes:

- `overflow:clip` on `.living-system`, suggested to stop the box being programmatically scrollable, changed the hero's height from 1051 to 900 px and softened its grain, so it was backed out; `overflow:hidden` keeps both.
- A composited transform landing on a half device pixel gets resampled: odd px offsets at 125% and 150% Windows scaling made the hero grain 25-46% softer and the overlay shimmer between steps, so the steps are multiples of 4 px.
- A composited grain *under* text costs ClearType in Chrome on Windows: the text above it is promoted to its own layers and renders greyscale. Moving the /skills grain (z-index -1, under the section's text) to a transform dropped the colour-fringed text pixels from about 11,000 to 90, so /skills keeps the painted grain. The homepage overlay and hero grain sit above their text, and homepage text was already greyscale before.

Measuring the spring scroll on this machine: wall-clock frame-time sums from repeated runs of the same build drifted 2.2 to 4.3 s with other sessions' load, which hid 10-30% changes. Chrome trace counts (Paint, `PaintArtifactCompositor::Update`, `RasterTask`, layer style writes) of an in-page scripted scroll repeat within 1% and resolved them; Firefox needed paired Gecko profiles in ABBA order.
