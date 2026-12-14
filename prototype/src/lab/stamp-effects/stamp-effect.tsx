import type Konva from "konva";
import { Shape } from "react-konva";
import { useExploration } from "../use-exploration";
import { drawFringe, drawGlow, drawMatte, drawPaper } from "./effects";

export function StampEffect() {
  const { current, values, key } = useExploration("stamp-effects");
  const percent = (name: string) => Number(values[name]) / 100;
  const number = (name: string) => Number(values[name]);
  const text = (name: string) => String(values[name]);

  function draw(context: Konva.Context) {
    const ctx = context._context;

    if (current === "paper") {
      drawPaper(ctx, {
        tone: percent("tone"),
        blotch: number("blotch"),
        fibres: percent("fibres"),
        specks: percent("specks"),
      });
    } else if (current === "matte") {
      drawMatte(ctx, {
        lift: percent("lift"),
        shadow: text("shadow"),
        whites: percent("whites"),
        paper: text("paper"),
        fade: percent("fade"),
      });
    } else if (current === "glow") {
      drawGlow(ctx, {
        threshold: percent("threshold"),
        radius: number("radius"),
        strength: percent("strength"),
        colour: text("colour"),
      });
    } else if (current === "fringe") {
      drawFringe(ctx, {
        amount: number("amount"),
        direction: text("direction") === "Sideways" ? "Sideways" : "Radial",
      });
    }
  }

  return <Shape key={key} listening={false} sceneFunc={draw} />;
}
