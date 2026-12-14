import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";

const scratches = new Map<string, HTMLCanvasElement>();

function scratch(name: string, like: HTMLCanvasElement) {
  let canvas = scratches.get(name);

  if (!canvas) {
    canvas = document.createElement("canvas");
    scratches.set(name, canvas);
  }

  if (canvas.width !== like.width || canvas.height !== like.height) {
    canvas.width = like.width;
    canvas.height = like.height;
  }

  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.filter = "none";
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  return { canvas, ctx };
}

function inDeviceSpace(ctx: CanvasRenderingContext2D, draw: (scale: number) => void) {
  const scale = ctx.getTransform().a;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  draw(scale);
  ctx.restore();
}

function texture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  return canvas;
}

const TEXTURE_SCALE = 2;
const toneTextures = new Map<number, HTMLCanvasElement>();

function toneTexture(blotch: number) {
  const cached = toneTextures.get(blotch);

  if (cached) {
    return cached;
  }

  const columns = Math.max(2, Math.round(STAMP_WIDTH / blotch));
  const rows = Math.max(2, Math.round(STAMP_HEIGHT / blotch));
  const tone = texture(columns, rows, (ctx) => {
    const image = ctx.createImageData(columns, rows);

    for (let i = 0; i < image.data.length; i += 4) {
      const value = 128 + (Math.random() - 0.5) * 90;
      image.data[i] = value + 6;
      image.data[i + 1] = value + 2;
      image.data[i + 2] = value - 4;
      image.data[i + 3] = 255;
    }

    ctx.putImageData(image, 0, 0);
  });

  toneTextures.set(blotch, tone);
  return tone;
}

let fibreTexture: HTMLCanvasElement | null = null;
let speckTexture: HTMLCanvasElement | null = null;

function paperTextures() {
  fibreTexture ??= texture(STAMP_WIDTH * TEXTURE_SCALE, STAMP_HEIGHT * TEXTURE_SCALE, (ctx) => {
    ctx.scale(TEXTURE_SCALE, TEXTURE_SCALE);
    ctx.lineCap = "round";

    for (let i = 0; i < (STAMP_WIDTH * STAMP_HEIGHT) / 70; i++) {
      const x = Math.random() * STAMP_WIDTH;
      const y = Math.random() * STAMP_HEIGHT;
      const angle = Math.random() * Math.PI;
      const length = 4 + Math.random() * 14;
      ctx.strokeStyle = Math.random() < 0.65 ? "rgba(255, 250, 240, 0.35)" : "rgba(60, 30, 40, 0.22)";
      ctx.lineWidth = 0.35 + Math.random() * 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        x + Math.cos(angle + 0.6) * length * 0.5,
        y + Math.sin(angle + 0.6) * length * 0.5,
        x + Math.cos(angle) * length,
        y + Math.sin(angle) * length,
      );
      ctx.stroke();
    }
  });

  speckTexture ??= texture(STAMP_WIDTH * TEXTURE_SCALE, STAMP_HEIGHT * TEXTURE_SCALE, (ctx) => {
    ctx.scale(TEXTURE_SCALE, TEXTURE_SCALE);

    for (let i = 0; i < (STAMP_WIDTH * STAMP_HEIGHT) / 1000; i++) {
      ctx.fillStyle = `rgba(50, 30, 35, ${0.25 + Math.random() * 0.4})`;
      ctx.beginPath();
      ctx.arc(Math.random() * STAMP_WIDTH, Math.random() * STAMP_HEIGHT, 0.3 + Math.random() * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return { fibres: fibreTexture, specks: speckTexture };
}

export function drawPaper(
  ctx: CanvasRenderingContext2D,
  options: { tone: number; blotch: number; fibres: number; specks: number },
) {
  const textures = paperTextures();
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.globalAlpha = options.tone;
  ctx.drawImage(toneTexture(options.blotch), 0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = options.fibres;
  ctx.drawImage(textures.fibres, 0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  ctx.globalAlpha = options.specks;
  ctx.drawImage(textures.specks, 0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  ctx.restore();
}

export function drawMatte(
  ctx: CanvasRenderingContext2D,
  options: { lift: number; shadow: string; whites: number; paper: string; fade: number },
) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = options.lift;
  ctx.fillStyle = options.shadow;
  ctx.fillRect(0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = options.whites;
  ctx.fillStyle = options.paper;
  ctx.fillRect(0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  ctx.globalCompositeOperation = "saturation";
  ctx.globalAlpha = options.fade;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  ctx.restore();
}

export function drawGlow(
  ctx: CanvasRenderingContext2D,
  options: { threshold: number; radius: number; strength: number; colour: string },
) {
  inDeviceSpace(ctx, (scale) => {
    const glow = scratch("glow", ctx.canvas);
    const contrast = (1 + options.threshold) / (1 - options.threshold);
    const brightness = 1 / (1 + options.threshold);

    glow.ctx.filter = `grayscale(1) brightness(${brightness}) contrast(${contrast}) blur(${options.radius * scale}px)`;
    glow.ctx.drawImage(ctx.canvas, 0, 0);
    glow.ctx.filter = "none";
    glow.ctx.globalCompositeOperation = "multiply";
    glow.ctx.fillStyle = options.colour;
    glow.ctx.fillRect(0, 0, glow.canvas.width, glow.canvas.height);

    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = options.strength;
    ctx.drawImage(glow.canvas, 0, 0);
  });
}

function shiftedChannel(
  name: string,
  snapshot: HTMLCanvasElement,
  colour: string,
  shift: number,
  direction: "Radial" | "Sideways",
) {
  const channel = scratch(name, snapshot);
  const { width, height } = snapshot;
  channel.ctx.drawImage(snapshot, 0, 0);

  if (direction === "Radial") {
    const zoom = 1 + shift / (Math.hypot(width, height) / 2);
    channel.ctx.drawImage(snapshot, (width * (1 - zoom)) / 2, (height * (1 - zoom)) / 2, width * zoom, height * zoom);
  } else {
    channel.ctx.drawImage(snapshot, shift, 0);
  }

  channel.ctx.globalCompositeOperation = "multiply";
  channel.ctx.fillStyle = colour;
  channel.ctx.fillRect(0, 0, width, height);
  return channel.canvas;
}

export function drawFringe(ctx: CanvasRenderingContext2D, options: { amount: number; direction: "Radial" | "Sideways" }) {
  inDeviceSpace(ctx, (scale) => {
    const shift = options.amount * scale;
    const snapshot = scratch("fringe", ctx.canvas);
    snapshot.ctx.clearRect(0, 0, snapshot.canvas.width, snapshot.canvas.height);
    snapshot.ctx.drawImage(ctx.canvas, 0, 0);
    snapshot.ctx.globalCompositeOperation = "destination-over";

    for (let step = 0; step < 8; step++) {
      const angle = (step / 8) * Math.PI * 2;
      snapshot.ctx.drawImage(ctx.canvas, Math.cos(angle) * shift, Math.sin(angle) * shift);
    }

    snapshot.ctx.fillRect(0, 0, snapshot.canvas.width, snapshot.canvas.height);

    const red = shiftedChannel("fringe-red", snapshot.canvas, "#ff0000", shift, options.direction);
    const blue = shiftedChannel("fringe-blue", snapshot.canvas, "#0000ff", -shift, options.direction);

    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "#00ff00";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(red, 0, 0);
    ctx.drawImage(blue, 0, 0);
  });
}
