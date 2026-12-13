import { mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { findExploration, stageOptions } from "../src/lab/registry.ts";

// PROTOTYPE_URL points the check at another running copy, such as a worktree on its own port.
const BASE_URL = process.env.PROTOTYPE_URL ?? "http://localhost:3100";
const SESSION_KEY = "scend-prototype:session";
const SETTLE_MS = 600;
const MAX_TABS = 30;
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const HIDE_CHROME = "[data-lab-chrome] { display: none !important; }";

const COMBINATIONS = [
  { name: "320", viewport: { width: 320, height: 800 } },
  { name: "768", viewport: { width: 768, height: 1024 } },
  { name: "1280", viewport: { width: 1280, height: 800 } },
  { name: "zoom-200", viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 },
  { name: "large-text", viewport: { width: 1280, height: 800 }, rootFontSize: "150%" },
  { name: "forced-colours", viewport: { width: 1280, height: 800 }, forcedColors: "active" },
  { name: "reduced-motion", viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" },
];

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");

const id = process.argv[2];

if (!id) {
  console.error("Usage: pnpm --dir prototype check <exploration-id>");
  process.exit(1);
}

let exploration;

try {
  exploration = findExploration(id);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

if (exploration.stage.kind !== "states") {
  console.error(`"${id}" still has versions. Checks run on a winner's states.`);
  process.exit(1);
}

try {
  await fetch(BASE_URL);
} catch {
  console.error(`Nothing is running on ${BASE_URL}. Start it with pnpm dev:prototype.`);
  process.exit(1);
}

const outDir = fileURLToPath(new URL(`../.checks/${id}/`, import.meta.url));

function stateUrl(stateId) {
  const path = exploration.place.kind === "lab" ? `/lab/${id}` : exploration.place.path;
  const url = new URL(path, BASE_URL);

  url.searchParams.set("state", stateId);

  return url.href;
}

async function assertStateShown(page, response, state, combination) {
  const fail = (reason) => {
    throw new Error(`State "${state.name}" (${combination.name}): ${reason}`);
  };
  const requested = new URL(stateUrl(state.id));
  const reached = new URL(page.url());

  if (!response) {
    fail("the page gave no response");
  }

  if (!response.ok()) {
    fail(`the page answered ${response.status()}`);
  }

  if (reached.pathname !== requested.pathname) {
    fail(`the page redirected to ${reached.pathname} instead of ${requested.pathname}`);
  }

  const region = page.locator('[data-lab-chrome][aria-label="Exploration switcher"]');

  try {
    await region.first().waitFor({ state: "attached", timeout: 5000 });
  } catch {
    fail("the exploration switcher never appeared");
  }

  const pressed = ((await region.first().locator('button[aria-pressed="true"]').first().textContent()) ?? "").trim();

  if (!pressed.endsWith(state.name)) {
    fail(`the page shows "${pressed}" instead`);
  }
}

async function openPage(browser, combination, state) {
  const context = await browser.newContext({
    viewport: combination.viewport,
    deviceScaleFactor: combination.deviceScaleFactor ?? 1,
    forcedColors: combination.forcedColors ?? "none",
    reducedMotion: combination.reducedMotion ?? "no-preference",
  });

  try {
    await context.addInitScript(
      ([key, value]) => localStorage.setItem(key, value),
      [SESSION_KEY, JSON.stringify({ user: { id: "00000000-0000-4000-8000-00000000c0de", name: "Check" } })],
    );

    const page = await context.newPage();
    const response = await page.goto(stateUrl(state.id), { waitUntil: "networkidle" });

    await assertStateShown(page, response, state, combination);
    await page.addStyleTag({ content: HIDE_CHROME });

    if (combination.rootFontSize) {
      await page.addStyleTag({ content: `html { font-size: ${combination.rootFontSize} !important; }` });
    }

    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(SETTLE_MS);

    return { context, page };
  } catch (error) {
    await context.close();

    throw error;
  }
}

async function runAxe(page, combination) {
  await page.addScriptTag({ path: axePath });

  return page.evaluate(
    ([tags, skippedRules]) => {
      const summarise = (items) =>
        items.map((item) => ({
          rule: item.id,
          impact: item.impact,
          help: item.help,
          targets: item.nodes.map((node) => node.target.join(" ")),
        }));

      return window.axe
        .run(
          { exclude: [["[data-lab-chrome]"]] },
          {
            runOnly: { type: "tag", values: tags },
            rules: Object.fromEntries(skippedRules.map((rule) => [rule, { enabled: false }])),
          },
        )
        .then((results) => ({ violations: summarise(results.violations), incomplete: summarise(results.incomplete) }));
    },
    [AXE_TAGS, combination.forcedColors ? ["color-contrast"] : []],
  );
}

async function walkTabs(page, stateId) {
  const stops = [];

  for (let index = 1; index <= MAX_TABS; index += 1) {
    await page.keyboard.press("Tab");

    const focused = page.locator(":focus").first();

    if ((await focused.count()) === 0) {
      break;
    }

    const isRepeat = await focused.evaluate((element) => {
      const seen = element.hasAttribute("data-lab-tab-seen");

      element.setAttribute("data-lab-tab-seen", "");

      return seen;
    });

    if (isRepeat) {
      break;
    }

    const name = (await focused.ariaSnapshot()).split("\n")[0].replace(/^- /, "");
    const file = `${stateId}--tab-${String(index).padStart(2, "0")}.png`;

    await page.screenshot({ path: outDir + file });
    stops.push({ name, file });
  }

  return stops;
}

async function checkState(browser, state, report) {
  report.push(
    `## ${state.name} (\`${state.id}\`)`,
    "",
    "| Combination | axe findings | axe needs review | Scrolls sideways | Screenshot |",
    "| --- | --- | --- | --- | --- |",
  );

  const findings = [];
  let tabStops = [];
  let findingCount = 0;

  for (const combination of COMBINATIONS) {
    const { context, page } = await openPage(browser, combination, state);

    try {
      const file = `${state.id}--${combination.name}.png`;

      await page.screenshot({ path: outDir + file, fullPage: true });

      const { violations, incomplete } = await runAxe(page, combination);
      const scrollsSideways = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );

      if (combination.name === "1280") {
        tabStops = await walkTabs(page, state.id);
      }

      report.push(`| ${combination.name} | ${violations.length} | ${incomplete.length} | ${scrollsSideways ? "yes" : "no"} | ${file} |`);

      for (const violation of violations) {
        findings.push(`- **${combination.name}**: \`${violation.rule}\` (${violation.impact}) ${violation.help}: ${violation.targets.join(", ")}`);
      }

      for (const item of incomplete) {
        findings.push(`- **${combination.name}**: needs review: \`${item.rule}\` (${item.impact ?? "no impact"}) ${item.help}: ${item.targets.join(", ")}`);
      }

      if (scrollsSideways) {
        findings.push(`- **${combination.name}**: the page scrolls sideways`);
      }

      findingCount += violations.length + (scrollsSideways ? 1 : 0);
    } finally {
      await context.close();
    }
  }

  report.push("", "Findings:", "", ...(findings.length > 0 ? findings : ["- None"]), "", "Tab order at 1280:", "");
  report.push(...(tabStops.length > 0 ? tabStops.map((stop, index) => `${index + 1}. ${stop.name} (${stop.file})`) : ["Nothing is focusable."]));

  if (tabStops.length === MAX_TABS) {
    report.push(`Stopped after ${MAX_TABS} stops.`);
  }

  report.push("");

  return findingCount;
}

async function main() {
  const states = stageOptions(exploration.stage);
  const report = [
    `# Check: ${exploration.title}`,
    "",
    `States: ${states.length}. Combinations: ${COMBINATIONS.map((c) => c.name).join(", ")}.`,
    "",
    "In forced-colours, contrast isn't scanned (axe reads author colours); judge it from the screenshot.",
    "",
  ];
  let findingCount = 0;

  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const browser = await chromium.launch();

  try {
    for (const state of states) {
      findingCount += await checkState(browser, state, report);
    }
  } finally {
    await browser.close();
  }

  await writeFile(outDir + "report.md", report.join("\n"));

  console.log(`${findingCount} findings. Report: ${outDir}report.md`);
}

try {
  await main();
} catch (error) {
  console.error(`Check failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
