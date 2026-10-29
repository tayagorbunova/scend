import { mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { findExploration, stageOptions } from "../src/lab/registry.ts";

const BASE_URL = "http://localhost:3100";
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

const exploration = findExploration(id);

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

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

function stateUrl(stateId) {
  const path = exploration.place.kind === "lab" ? `/lab/${id}` : exploration.place.path;
  const url = new URL(path, BASE_URL);

  url.searchParams.set("state", stateId);

  return url.href;
}

async function openPage(browser, combination, url) {
  const context = await browser.newContext({
    viewport: combination.viewport,
    deviceScaleFactor: combination.deviceScaleFactor ?? 1,
    forcedColors: combination.forcedColors ?? "none",
    reducedMotion: combination.reducedMotion ?? "no-preference",
  });

  await context.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [SESSION_KEY, JSON.stringify({ user: { id: "user-check@scend.test", name: "Check" } })],
  );

  const page = await context.newPage();

  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: HIDE_CHROME });

  if (combination.rootFontSize) {
    await page.addStyleTag({ content: `html { font-size: ${combination.rootFontSize} !important; }` });
  }

  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(SETTLE_MS);

  return { context, page };
}

async function runAxe(page) {
  await page.addScriptTag({ path: axePath });

  return page.evaluate(
    (tags) =>
      window.axe
        .run({ exclude: [["[data-lab-chrome]"]] }, { runOnly: { type: "tag", values: tags } })
        .then((results) =>
          results.violations.map((violation) => ({
            rule: violation.id,
            impact: violation.impact,
            help: violation.help,
            targets: violation.nodes.map((node) => node.target.join(" ")),
          })),
        ),
    AXE_TAGS,
  );
}

async function walkTabs(page, stateId) {
  const stops = [];

  for (let index = 1; index <= MAX_TABS; index += 1) {
    await page.keyboard.press("Tab");

    const focused = page.locator(":focus");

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

const browser = await chromium.launch();
const report = [`# Check: ${exploration.title}`, "", `States: ${stageOptions(exploration.stage).length}. Combinations: ${COMBINATIONS.map((c) => c.name).join(", ")}.`, ""];
let findingCount = 0;

for (const state of stageOptions(exploration.stage)) {
  report.push(`## ${state.name} (\`${state.id}\`)`, "", "| Combination | axe findings | Scrolls sideways | Screenshot |", "| --- | --- | --- | --- |");

  const findings = [];
  let tabStops = [];

  for (const combination of COMBINATIONS) {
    const { context, page } = await openPage(browser, combination, stateUrl(state.id));
    const file = `${state.id}--${combination.name}.png`;

    await page.screenshot({ path: outDir + file, fullPage: true });

    const violations = await runAxe(page);
    const scrollsSideways = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );

    if (combination.name === "1280") {
      tabStops = await walkTabs(page, state.id);
    }

    report.push(`| ${combination.name} | ${violations.length} | ${scrollsSideways ? "yes" : "no"} | ${file} |`);

    for (const violation of violations) {
      findings.push(`- **${combination.name}**: \`${violation.rule}\` (${violation.impact}) ${violation.help}: ${violation.targets.join(", ")}`);
    }

    if (scrollsSideways) {
      findings.push(`- **${combination.name}**: the page scrolls sideways`);
    }

    findingCount += violations.length + (scrollsSideways ? 1 : 0);
    await context.close();
  }

  report.push("", "Findings:", "", ...(findings.length > 0 ? findings : ["- None"]), "", "Tab order at 1280:", "");
  report.push(...(tabStops.length > 0 ? tabStops.map((stop, index) => `${index + 1}. ${stop.name} (${stop.file})`) : ["Nothing is focusable."]), "");
}

await browser.close();
await writeFile(outDir + "report.md", report.join("\n"));

console.log(`${findingCount} findings. Report: ${outDir}report.md`);
