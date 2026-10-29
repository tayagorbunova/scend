import { Link } from "react-router";
import { LAB_ROUTE } from "@/lib/routes";
import { EXPLORATIONS, stageOptions } from "./registry";
import type { Exploration } from "./types";
import "./lab.css";

function explorationHref(exploration: Exploration) {
  return exploration.place.kind === "lab" ? `${LAB_ROUTE}/${exploration.id}` : exploration.place.path;
}

function describe(exploration: Exploration) {
  const count = stageOptions(exploration.stage).length;
  const where = exploration.place.kind === "lab" ? "lab page" : `on ${exploration.place.path}`;

  const noun = exploration.stage.kind === "versions" ? "version" : "state";

  return `${count} ${count === 1 ? noun : `${noun}s`}, ${where}`;
}

export function LabIndex() {
  return (
    <main className="lab-index" data-lab-chrome>
      <h1>Lab</h1>
      {EXPLORATIONS.length === 0 && <p>No explorations yet.</p>}
      <ul>
        {EXPLORATIONS.map((exploration) => (
          <li key={exploration.id}>
            <Link to={explorationHref(exploration)}>
              {exploration.title}
              <small>{describe(exploration)}</small>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
