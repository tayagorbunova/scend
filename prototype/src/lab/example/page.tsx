import type { CSSProperties } from "react";
import { useExploration } from "../use-exploration";
import "./example.css";

export default function ExamplePage() {
  const { current, values, key } = useExploration("example");
  const style = {
    "--example-radius": `${values.radius}px`,
    "--example-colour": values.colour,
    "--example-speed": `${values.speed}ms`,
  } as CSSProperties;

  return (
    <main className="lab-example">
      <p className="lab-example__text">8 stamps in your collection</p>
      <button key={key} type="button" className={`lab-example__button lab-example__button--${current}`} style={style}>
        Save stamp
      </button>
    </main>
  );
}
