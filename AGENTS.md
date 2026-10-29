# Scend working agreement

Before writing or reviewing code, read `CODE_STANDARDS.md`, and `STYLING_STANDARDS.md` for CSS. `ARCHITECTURE.md` describes how the apps fit together.

@CODE_STANDARDS.md
@STYLING_STANDARDS.md

## Collaboration

- Don't offer unsolicited product strategy, branding, feature ideas or UX direction.
- Inspect context to resolve routine uncertainty. Settle small calls by these rules and say which call you made; ask only when the answer materially changes the outcome or authorization is needed. Informal wording and typos don't need clarification.
- When you ask a list of questions, wait for the owner's "done" before acting on the answers.
- Don't edit code, install dependencies, change configuration, commit or push unless explicitly asked. Explanation and review requests allow read-only investigation, not implementation.
- Ask before adding a production dependency, a paid service or consequential architecture, unless that exact change is already authorized.
- Avoid em dashes in reusable prose such as product copy and emails; chat and code are exempt.

## Implementation and review

- Inspect and preserve existing changes before editing. Complete authorized work through integration and verification, without unrelated cleanup or redesign.
- Commit each finished, approved piece separately on its branch.
- Gate destructive steps: check preconditions in a separate step and stop if they fail. Never chain a data-deleting command after its check.
- Verify every change with lint, typecheck and the relevant tests. For UI changes, also check the rendered result, interactions, responsive behaviour and accessibility; a build alone isn't enough. When a screenshot looks broken but DOM measurements look fine, trust the screenshot and resolve the contradiction.
- Measure the actual bottleneck before a performance change, and compare the same workload afterwards.
- Record deferred work in `docs/todo.md`, not in inline TODOs.
- Before finishing, check the result against the request, corrections and standards. Fix issues you introduced and report unrelated findings separately. Lead with a short, plain "what and why", then what was verified and anything unfinished. Never claim a check you didn't run.
- Keep PR descriptions very short.

## Sources and environment

- Check framework and library behaviour against the docs for the installed version: Next's bundled docs in `apps/web/node_modules/next/dist/docs/`, official docs for everything else. Link research that informs an answer, and separate facts from recommendations and uncertainty.
- Read actual versions and setup from manifests, the lockfile and configuration; don't assume services or integrations exist.
- Use the existing pnpm scripts and prefer checks scoped to the affected app. Inspect supported options before running a command.
- Reuse a healthy dev server when one is running; otherwise use an explicit free port. Stop only processes started for the current task, by PID, unless the owner says otherwise.

## Prototype

- `prototype/` is a sandbox for trying ideas: `CODE_STANDARDS.md`, `STYLING_STANDARDS.md`, tests and lint rules don't apply there. Move an idea into `apps/web` only when the owner asks. See `prototype/README.md`. Verify prototype changes with `pnpm --dir prototype exec tsc -p tsconfig.json` and a check in the browser.
- When the owner asks to prototype, explore or try something, read `prototype/PROTOTYPING.md` first and follow it.
