/**
 * Drawing for the lattice figure. Knows about the canvas, not about the algorithm.
 */

import { norm, cross, type Lattice, type Vec } from './reduction';

/** The view onto the plane: centre in lattice units, and pixels per unit. */
export interface Camera {
  readonly x: number;
  readonly y: number;
  readonly u: number;
}

export interface Palette {
  readonly ink: string;
  readonly inkSoft: string;
  readonly accent: string;
  readonly mark: string;
  /** Font family lists for the labels, read from the page so the canvas matches the text. */
  readonly displayFont: string;
  readonly bodyFont: string;
}

export interface Scene {
  readonly lattice: Lattice;
  readonly b1: Vec;
  readonly b2: Vec;
  /** While b2 is moving, the straight path it follows (parallel to b1). */
  readonly path?: readonly [Vec, Vec];
  /** True once the basis is reduced: b1 is then drawn as the shortest vector. */
  readonly reduced: boolean;
  readonly camera: Camera;
  readonly palette: Palette;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

/** Frame the cell spanned by two vectors so it fills the canvas, up to a zoom limit. */
export function frameFor(size: Size, v1: Vec, v2: Vec): Camera {
  const xs = [0, v1[0], v2[0], v1[0] + v2[0]];
  const ys = [0, v1[1], v2[1], v1[1] + v2[1]];
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const shortSide = Math.min(size.width, size.height);
  const pad = shortSide * 0.14 + 16;
  const u = Math.min(
    (size.width - 2 * pad) / Math.max(x1 - x0, 0.01),
    (size.height - 2 * pad) / Math.max(y1 - y0, 0.01),
    shortSide / 5.5,
  );
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, u };
}

/** Blend two cameras. Zoom is blended on a log scale so it feels even. */
export function mixCamera(a: Camera, b: Camera, p: number): Camera {
  return {
    x: a.x + (b.x - a.x) * p,
    y: a.y + (b.y - a.y) * p,
    u: a.u * Math.pow(b.u / a.u, p),
  };
}

export function draw(ctx: CanvasRenderingContext2D, size: Size, pixelRatio: number, scene: Scene): void {
  const { width: w, height: h } = size;
  if (!w || !h) return;
  const { lattice, camera, palette, b1, b2 } = scene;
  const u = camera.u;
  const ox = w / 2;
  const oy = h / 2;
  const toScreen = (v: Vec): Vec => [ox + (v[0] - camera.x) * u, oy - (v[1] - camera.y) * u];

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // Lattice points in view. They fade toward the edges so the figure needs no frame.
  // (The loop assumes r1 lies along the x axis, which holds for the lattice we draw.)
  const { r1, r2 } = lattice;
  const xMin = camera.x - ox / u;
  const xMax = camera.x + ox / u;
  const jMin = Math.floor((camera.y - oy / u) / r2[1]) - 1;
  const jMax = Math.ceil((camera.y + oy / u) / r2[1]) + 1;
  const dotRadius = Math.max(1.3, Math.min(2.6, u * 0.055));
  ctx.fillStyle = palette.ink;
  for (let j = jMin; j <= jMax; j++) {
    const iMin = Math.floor((xMin - j * r2[0]) / r1[0]) - 1;
    const iMax = Math.ceil((xMax - j * r2[0]) / r1[0]) + 1;
    for (let i = iMin; i <= iMax; i++) {
      const p = toScreen([i * r1[0] + j * r2[0], i * r1[1] + j * r2[1]]);
      if (p[0] < -4 || p[0] > w + 4 || p[1] < -4 || p[1] > h + 4) continue;
      const dx = (p[0] - ox) / (w / 2);
      const dy = (p[1] - oy) / (h / 2);
      const fade = Math.max(0, Math.min(1, 1.08 - Math.hypot(dx, dy)));
      if (fade <= 0) continue;
      ctx.globalAlpha = 0.62 * fade;
      ctx.beginPath();
      ctx.arc(p[0], p[1], dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  const o = toScreen([0, 0]);
  const p1 = toScreen(b1);
  const p2 = toScreen(b2);
  const p12 = toScreen([b1[0] + b2[0], b1[1] + b2[1]]);

  // The cell spanned by the basis. Its area never changes.
  ctx.beginPath();
  ctx.moveTo(o[0], o[1]);
  ctx.lineTo(p1[0], p1[1]);
  ctx.lineTo(p12[0], p12[1]);
  ctx.lineTo(p2[0], p2[1]);
  ctx.closePath();
  ctx.fillStyle = palette.accent;
  ctx.globalAlpha = 0.13;
  ctx.fill();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  if (scene.path) {
    const a = toScreen(scene.path[0]);
    const b = toScreen(scene.path[1]);
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = palette.inkSoft;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  const arrow = (tip: Vec, colour: string, lineWidth: number): void => {
    const angle = Math.atan2(tip[1] - o[1], tip[0] - o[0]);
    const head = 11;
    ctx.strokeStyle = colour;
    ctx.fillStyle = colour;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o[0], o[1]);
    ctx.lineTo(tip[0] - Math.cos(angle) * head * 0.8, tip[1] - Math.sin(angle) * head * 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tip[0], tip[1]);
    ctx.lineTo(tip[0] - Math.cos(angle - 0.42) * head, tip[1] - Math.sin(angle - 0.42) * head);
    ctx.lineTo(tip[0] - Math.cos(angle + 0.42) * head, tip[1] - Math.sin(angle + 0.42) * head);
    ctx.closePath();
    ctx.fill();
  };

  // Each label sits just past its arrow tip, on the side away from the other vector.
  const label = (v: Vec, other: Vec, subscript: string): void => {
    const len = norm(v) || 1;
    const ux = v[0] / len;
    const uy = v[1] / len;
    const side = cross(v, other) > 0 ? -1 : 1;
    const px = -uy * side;
    const py = ux * side;
    const tip = toScreen(v);
    const x = Math.max(14, Math.min(w - 24, tip[0] + ux * 12 + px * 13));
    const y = Math.max(16, Math.min(h - 14, tip[1] - uy * 12 - py * 13));
    ctx.fillStyle = palette.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `italic 20px ${palette.displayFont}`;
    ctx.fillText('b', x, y);
    ctx.font = `12px ${palette.bodyFont}`;
    ctx.fillText(subscript, x + 8, y + 7);
  };

  arrow(p2, palette.accent, 2.25);
  arrow(p1, scene.reduced ? palette.mark : palette.accent, scene.reduced ? 3.25 : 2.25);
  label(b2, b1, '2');
  label(b1, b2, '1');

  ctx.fillStyle = palette.ink;
  ctx.beginPath();
  ctx.arc(o[0], o[1], 3.5, 0, Math.PI * 2);
  ctx.fill();
}
