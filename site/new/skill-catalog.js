// Mirrors the skill folders in a repository generated from ryanportfolio/Harness-Firmware, and the
// skill groups in its .agents/template-manifest.json. site/new/upstream-skills.json records that
// upstream tree and manifest, and github-creator.test.mjs fails when the two drift. Refresh the
// record with: node scripts/refresh-upstream-skills.mjs. Compare with the live template, without
// writing anything, with: node scripts/refresh-upstream-skills.mjs --check
// runtime is omitted when a skill ships in both .claude/skills and .agents/skills; otherwise it
// names the one runtime whose folder holds the skill.
import { HARNESS_REQUIRED_SKILLS, HARNESS_SKILL_DEPENDENCIES } from './skill-rules.js';

export const HARNESS_SKILL_GROUPS = Object.freeze([
  {
    id: 'core',
    label: 'Core workflows',
    description: 'Setup, memory, maintenance, and everyday project control',
  },
  {
    id: 'discipline',
    label: 'Quality disciplines',
    description: 'Planning, review, and dependable long-form execution',
  },
  {
    id: 'specialist',
    label: 'Specialist tools',
    description: 'Focused modes for design, writing, critique, and delivery',
  },
]);

export const HARNESS_SKILL_RUNTIMES = Object.freeze({
  claude: { folder: '.claude/skills', label: 'Claude Code only' },
  codex: { folder: '.agents/skills', label: 'Codex only' },
});

const SKILLS = [
  {
    name: 'init-project',
    label: 'Initialize project',
    group: 'core',
    requiredLabel: 'Required later',
    description: 'Tune the Harness after adding your framework, scaffold, or first project files',
  },
  {
    name: 'recall',
    label: 'Project memory',
    group: 'core',
    description: 'Read project decisions and pitfalls before unfamiliar work, and save lessons that cost a retry',
  },
  {
    name: 'addskill',
    label: 'Add skill',
    group: 'core',
    description: 'Create, import, update, or install skills for Claude Code and Codex',
  },
  {
    name: 'sync-starter',
    label: 'Sync starter',
    group: 'core',
    description: 'Pull template improvements into a project, or send generic ones back',
  },
  {
    name: 'optimize-context',
    label: 'Optimize context',
    group: 'core',
    description: 'Reduce always-loaded rules, skill indexes, and token weight',
  },
  {
    name: 'refine',
    label: 'Refine workflow',
    group: 'core',
    description: 'Turn recurring friction and your stated preferences into narrow rule or skill changes',
  },
  {
    name: 'adopt-repo',
    label: 'Adopt repository',
    group: 'core',
    description: 'Mirror an existing repository privately and add the Harness to it',
  },
  {
    name: 'apply-firmware',
    label: 'Apply firmware',
    group: 'core',
    recent: true,
    description: 'Bring the folder you are in up to the full firmware in place, with a preview before anything is written',
  },
  {
    name: 'servers',
    label: 'Servers',
    group: 'core',
    recent: true,
    description: 'List the dev servers and automation browsers you started, with port and purpose, and close stale ones',
  },
  {
    name: 'wrapup',
    label: 'Wrap up',
    group: 'core',
    recent: true,
    description: 'Check whether a session is ready to archive: uncommitted work, the open PR, scratch files, running servers',
  },
  {
    name: 'smart-compact',
    label: 'Smart compact',
    group: 'core',
    runtime: 'codex',
    recent: true,
    description: 'Write a priority-ordered summary of a long Codex session to continue from; Claude Code uses a separate plugin',
  },
  {
    name: 'deep-plan',
    label: 'Deep plan',
    group: 'discipline',
    recent: true,
    description: 'Interview a loose idea in short rounds of decisions, and stop for your go before anything is built',
  },
  {
    name: 'brainstorming',
    label: 'Brainstorming',
    group: 'discipline',
    description: 'Resolve product and architecture choices before implementation',
  },
  {
    name: 'writing-plans',
    label: 'Implementation plans',
    group: 'discipline',
    description: 'Turn a clear task into ordered steps with dependencies and checks',
  },
  {
    name: 'dare',
    label: 'DARE',
    group: 'discipline',
    description: 'Question the problem in four fresh passes: decompose, audit, recombine, and test',
  },
  {
    name: 'impartial-review',
    label: 'Impartial review',
    group: 'discipline',
    description: 'Fresh agents review recent changes; a strict mode also weighs the cost of the next change',
  },
  {
    name: 'perf-loop',
    label: 'Performance loop',
    group: 'discipline',
    description: 'Measure, change one thing, and measure again for speed, loading, and resource use',
  },
  {
    name: 'climb-loop',
    label: 'Climb loop',
    group: 'discipline',
    recent: true,
    description: 'Improve a UI until most blind judges rank it in the top tier beside the apps you name, or climb a scripted score',
  },
  {
    name: 'security-loop',
    label: 'Security loop',
    group: 'discipline',
    recent: true,
    description: 'Audit a whole repository in independently verified runs, fix the findings you pick, and audit again',
  },
  {
    name: 'untangle',
    label: 'Untangle',
    group: 'discipline',
    recent: true,
    description: 'Find where a codebase is harder to change than it should be, and stop at a ranked list of fixes for you to pick from',
  },
  {
    name: 'long-horizon',
    label: 'Long horizon',
    group: 'discipline',
    description: 'Run work too large for one context window in verified rounds',
  },
  {
    name: 'long-horizon-lite',
    label: 'Long horizon lite',
    group: 'discipline',
    runtime: 'claude',
    recent: true,
    description: 'Build small and medium jobs in steps, each by a fresh agent on its own Git branch, with a Codex audit every three steps',
  },
  {
    name: 'long-horizon-workflows',
    label: 'Long horizon workflows',
    group: 'discipline',
    runtime: 'claude',
    recent: true,
    description: 'Run the same rounds through Claude Code workflows, with judges and a run journal',
  },
  {
    name: 'opus-crew',
    label: 'Opus crew',
    group: 'discipline',
    runtime: 'claude',
    recent: true,
    description: 'Split each task and run its independent pieces at the same time on Opus helpers, with the lead checking their work',
  },
  {
    name: 'conductor',
    label: 'Conductor',
    group: 'discipline',
    recent: true,
    description: 'Keep a build going while you are away, with a check every 15 minutes that restarts stalled work; needs Python 3.10 or later and the T3 Code app',
  },
  {
    name: 'babysit-ci',
    label: 'Babysit CI',
    group: 'discipline',
    description: 'Watch pull request checks, or fix failures without merging; stops after three fix pushes',
  },
  {
    name: 'codex-review',
    label: 'Codex review',
    group: 'discipline',
    description: 'Codex CLI reviews a diff, then each finding is verified before it is reported',
  },
  {
    name: 'astra-review',
    label: 'Astra review',
    group: 'discipline',
    description: 'The Codex review, run on the newest Astra model at medium reasoning',
  },
  {
    name: 'codex-fullreview',
    label: 'Codex full review',
    group: 'discipline',
    runtime: 'claude',
    recent: true,
    description: 'Codex runs a multi-agent review with fresh sub-reviewers, then each finding is verified',
  },
  {
    name: 'astra-fullreview',
    label: 'Astra full review',
    group: 'discipline',
    runtime: 'claude',
    recent: true,
    description: 'The multi-agent Codex review, run on the newest Astra model at medium reasoning',
  },
  {
    name: 'opus-fullreview',
    label: 'Opus full review',
    group: 'discipline',
    runtime: 'codex',
    recent: true,
    description: 'From Codex, Claude runs a multi-agent review with fresh Opus sub-reviewers, then each finding is verified',
  },
  {
    name: 'merge',
    label: 'Merge',
    group: 'discipline',
    recent: true,
    description: 'After you type /merge ($merge in Codex), each pull request gets a self-review, the other vendor\'s review loop and CI, then squash-merges',
  },
  {
    name: 'gauntlet',
    label: 'Gauntlet',
    group: 'discipline',
    runtime: 'claude',
    recent: true,
    description: 'On /gauntlet, run a draft through DARE, a fresh reviewer and a blind Arena, then commit and wait for /merge',
  },
  {
    name: 'claude-review',
    label: 'Claude review',
    group: 'discipline',
    description: 'Claude CLI reviews code written in Codex, then each finding is verified',
  },
  {
    name: 'external-review',
    label: 'External review',
    group: 'discipline',
    runtime: 'codex',
    recent: true,
    description: 'The single-reviewer pass that the Codex and Astra review commands run inside Codex',
  },
  {
    name: 'fable-mode',
    label: 'Fable mode',
    group: 'specialist',
    description: 'Evidence gates for hard work: each claim is checked at the layer it names',
  },
  {
    name: 'evolve',
    label: 'Evolve',
    group: 'specialist',
    recent: true,
    description: 'Make several versions, build new ones from the best parts, then polish the result until two fresh critics pass it, for up to six rounds',
  },
  {
    name: 'happy-loop',
    label: 'Happy loop',
    group: 'specialist',
    recent: true,
    description: 'Improve art, code, writing or a plan until two fresh critics in a row are happy, or two rounds in a row bring no real gain',
  },
  {
    name: 'wow-loop',
    label: 'Wow loop',
    group: 'specialist',
    description: 'Review and repair one deliverable until independent critics pass it from their own captures',
  },
  {
    name: 'showpiece',
    label: 'Showpiece',
    group: 'specialist',
    description: 'Push a page, deck, or document past the generic look',
  },
  {
    name: 'ui-quality',
    label: 'UI quality',
    group: 'specialist',
    recent: true,
    description: 'Build every state of a screen, and audit the rendered page with axe-core, focus, reflow and contrast checks',
  },
  {
    name: 'conversion-ux',
    label: 'Conversion UX',
    group: 'specialist',
    recent: true,
    description: 'Walk sign-up, pricing and checkout flows through seven stages and make each decision easier, without dark patterns',
  },
  {
    name: 'user-walk',
    label: 'User walk',
    group: 'specialist',
    recent: true,
    description: 'Send fresh agents through your web app like first-time users, and report where they waste steps',
  },
  {
    name: 'arena',
    label: 'Arena',
    group: 'specialist',
    description: 'Build parallel attempts, judge them blind, and graft the best ideas onto the strongest',
  },
  {
    name: 'lab',
    label: 'Visual lab',
    group: 'specialist',
    description: 'Prototype and tune UI, motion, or game feel before production',
  },
  {
    name: 'design-prototypes',
    label: 'Design prototypes',
    group: 'specialist',
    recent: true,
    description: 'Generate distinct image concepts for a section, feature, or brand before building, then refine the pick',
  },
  {
    name: 'redesign-concepts',
    label: 'Redesign concepts',
    group: 'specialist',
    recent: true,
    description: 'Screenshot a built UI, critique it, and have Codex generate redesign concepts for you to pick from',
  },
  {
    name: 'codex-image-gen',
    label: 'Codex image generation',
    group: 'specialist',
    runtime: 'claude',
    recent: true,
    description: 'Generate an image asset through Codex\'s image tool, on your ChatGPT subscription',
  },
  {
    name: 'motion-design',
    label: 'Motion design',
    group: 'specialist',
    recent: true,
    description: 'Story, timing and craft rules for explainers, trailers and UI motion, checked by watching it play in a browser',
  },
  {
    name: 'wow-animation',
    label: 'Wow animation',
    group: 'specialist',
    recent: true,
    description: 'Make a shareable promo, explainer or trailer for a site, game or app from its real assets and text',
  },
  {
    name: 'product-walkthrough',
    label: 'Product walkthrough',
    group: 'specialist',
    recent: true,
    description: 'Build an onboarding tour from short chapters that replay real product screens, with a cursor or mascot acting on them',
  },
  {
    name: 'why',
    label: 'Challenge recommendation',
    group: 'specialist',
    description: 'Stress-test a recommendation or a change just made with one fresh reviewer, on request or before a pick that is hard to undo',
  },
  {
    name: 'jeeves',
    label: 'Jeeves',
    group: 'specialist',
    recent: true,
    description: 'Put one question to seven Claude, Codex and Gemini models, then check and compare their answers; needs all three signed in',
  },
  {
    name: 'enhance-prompt',
    label: 'Prompt enhancer',
    group: 'specialist',
    description: 'Rewrite a request into a copy-ready prompt for another agent or session',
  },
  {
    name: 'handoff-audit',
    label: 'Audit handoff',
    group: 'specialist',
    description: 'Draft a self-contained audit prompt, with exact scope and checks, for another session to run',
  },
  {
    name: 'writing',
    label: 'Writing',
    group: 'specialist',
    description: 'Write and clean up text that leaves the session: docs, site copy, emails, release notes',
  },
  {
    name: 'forge-repo-ui-skill',
    label: 'Forge UI skill',
    group: 'specialist',
    description: 'Synthesize a lean repository-specific frontend design workflow',
  },
  {
    name: 'caveman',
    label: 'Caveman prose',
    group: 'specialist',
    description: 'Short session replies with built-in cleanup; deliverables keep normal prose',
  },
  {
    name: 'bro',
    label: 'Plain English',
    group: 'specialist',
    description: 'Explain the last reply in plain words, or rewrite a draft plainly, keeping every fact',
  },
  {
    name: 'session-hub',
    label: 'Session hub',
    group: 'specialist',
    description: 'Coordinate parallel sessions through one shared HTML hub file',
  },
  {
    name: 'coordinate',
    label: 'Coordinate',
    group: 'specialist',
    runtime: 'claude',
    recent: true,
    description: 'Review another session\'s work, agree a plan by message, and ping you only when needed',
  },
  {
    name: 'cache-loop',
    label: 'Cache loop',
    group: 'specialist',
    recent: true,
    description: 'Cache unchanged assets long and keep each release fresh, checked on a real revisit',
  },
  {
    name: 'seo-loop',
    label: 'SEO loop',
    group: 'specialist',
    recent: true,
    description: 'Fix crawl, indexing and AI-readiness findings in measured rounds against your production build',
  },
];

// required comes from the template's removal rules (skill-rules.js), never from this list.
export const HARNESS_SKILL_CATALOG = Object.freeze(SKILLS.map((skill) => Object.freeze({
  ...skill,
  required: HARNESS_REQUIRED_SKILLS.includes(skill.name),
})));

// Folders that hold a skill in a generated repository.
export function harnessSkillFolders(skill) {
  const runtimes = skill.runtime ? [skill.runtime] : Object.keys(HARNESS_SKILL_RUNTIMES);
  return runtimes.map((runtime) => `${HARNESS_SKILL_RUNTIMES[runtime].folder}/${skill.name}`);
}

// Every skill a skill needs, directly or through another skill it needs.
export function harnessSkillNeeds(name) {
  const needs = new Set();
  const pending = [...(HARNESS_SKILL_DEPENDENCIES[name] ?? [])];
  while (pending.length) {
    const next = pending.pop();
    if (needs.has(next)) continue;
    needs.add(next);
    pending.push(...(HARNESS_SKILL_DEPENDENCIES[next] ?? []));
  }
  return needs;
}

// What is wrong with removing these skills: a required skill, or a skill that a kept skill needs.
// Returns plain sentences; an empty list means the removal is allowed.
export function harnessRemovalProblems(disabledSkills) {
  const removed = new Set(disabledSkills);
  const problems = HARNESS_REQUIRED_SKILLS
    .filter((name) => removed.has(name))
    .map((name) => `${name} is required and cannot be removed`);
  for (const [name, needs] of Object.entries(HARNESS_SKILL_DEPENDENCIES)) {
    if (removed.has(name)) continue;
    for (const need of needs) {
      if (removed.has(need)) problems.push(`${name} needs ${need}; keep ${need} or remove ${name} too`);
    }
  }
  return problems;
}

// Picker rules for one checkbox. Unticking a skill that a ticked skill needs keeps it ticked;
// ticking a skill also ticks what it needs. Returns the new enabled set and a short note.
export function toggleHarnessSkill(enabledSkills, name, wanted) {
  const enabled = new Set(enabledSkills);
  if (!wanted) {
    if (HARNESS_REQUIRED_SKILLS.includes(name)) return { enabled, note: 'Required' };
    const dependents = SKILLS
      .map((skill) => skill.name)
      .filter((other) => other !== name && enabled.has(other) && harnessSkillNeeds(other).has(name));
    if (dependents.length) {
      return { enabled, note: `Kept: ${dependents.join(', ')} ${dependents.length > 1 ? 'need' : 'needs'} it` };
    }
    enabled.delete(name);
    return { enabled, note: null };
  }
  enabled.add(name);
  const added = [...harnessSkillNeeds(name)].filter((need) => !enabled.has(need)).sort();
  for (const need of added) enabled.add(need);
  return { enabled, note: added.length ? `Also on: ${added.join(', ')}` : null };
}

// Clear optional: only the required skills and whatever they need stay ticked.
export function harnessMinimumSkills() {
  const enabled = new Set(HARNESS_REQUIRED_SKILLS);
  for (const name of HARNESS_REQUIRED_SKILLS) for (const need of harnessSkillNeeds(name)) enabled.add(need);
  return enabled;
}
