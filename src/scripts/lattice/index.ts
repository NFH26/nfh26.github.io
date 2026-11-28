/**
 * Controller for the lattice figure: holds the state, runs the animation,
 * and wires the buttons. The maths lives in reduction.ts, the drawing in view.ts.
 */

import {
  applyMove,
  applySwap,
  cross,
  isReduced,
  nextMove,
  norm,
  randomBasis,
  shortestFirst,
  toReal,
  type Basis,
  type Lattice,
  type Move,
  type Vec,
} from './reduction';
import { draw, frameFor, mixCamera, type Camera, type Palette, type Size } from './view';

/** The lattice on screen, given by a reduced basis. */
const LATTICE: Lattice = { r1: [1, 0], r2: [0.3, 1.05] };
/** The first basis a visitor sees. Long and nearly parallel, determinant 1. */
const START: Basis = [
  [5, 3],
  [3, 2],
];
const LIMITS = { maxLength: 7, minLength: 2.5, minSteps: 2 } as const;
const MOVE_MS = 760;
const ZOOM_MS = 560;

const B1 = '<span class="m">b<sub>1</sub></span>';
const B2 = '<span class="m">b<sub>2</sub></span>';
const INITIAL_STATUS = 'A long, skewed basis for this lattice. Press Reduce to shorten it.';

const ease = (p: number): number => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

function describe(step: number, move: Move): string {
  const count = Math.abs(move.m);
  const what =
    (move.m > 0 ? 'subtract ' : 'add ') +
    (count === 1 ? '' : `${count} `) +
    B1 +
    (move.m > 0 ? ' from ' : ' to ') +
    B2 +
    '.';
  if (move.swap) return `Step ${step}. Swap the names so ${B1} is the shorter vector, then ${what}`;
  return `Step ${step}. ${what.charAt(0).toUpperCase()}${what.slice(1)}`;
}

/** Read a CSS colour token as a plain rgb() string that the canvas understands. */
function resolveColour(host: HTMLElement, token: string): string {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  probe.hidden = true;
  host.appendChild(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}

function need<T extends Element>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Lattice figure: missing ${selector}`);
  return el;
}

export function mountLattice(root: HTMLElement): void {
  const canvas = need<HTMLCanvasElement>(root, '[data-lattice-canvas]');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const statusEl = need<HTMLElement>(root, '[data-lattice-status]');
  const stepBtn = need<HTMLButtonElement>(root, '[data-action="step"]');
  const runBtn = need<HTMLButtonElement>(root, '[data-action="run"]');
  const freshBtn = need<HTMLButtonElement>(root, '[data-action="fresh"]');
  const len1El = need<HTMLElement>(root, '[data-readout="len1"]');
  const len2El = need<HTMLElement>(root, '[data-readout="len2"]');
  const areaEl = need<HTMLElement>(root, '[data-readout="area"]');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  let basis: Basis = START;
  let steps = 0;
  let done = false;
  let playing = false;
  let busy = false;
  let touched = false;
  let frame = 0;
  let timer = 0;
  /** While b2 is moving: where it started, where it lands, and how far along it is. */
  let moving: { from: Vec; to: Vec; progress: number } | null = null;
  let size: Size = { width: 0, height: 0 };
  let pixelRatio = 1;
  let camera: Camera = { x: 0, y: 0, u: 30 };
  let palette: Palette = {
    ink: '#000',
    inkSoft: '#555',
    accent: '#00f',
    mark: '#f00',
    displayFont: 'Georgia, serif',
    bodyFont: 'system-ui, sans-serif',
  };

  const real = (c: Vec): Vec => toReal(LATTICE, c);
  const currentB2 = (): Vec => {
    if (!moving) return real(basis[1]);
    const { from, to, progress } = moving;
    return [from[0] + (to[0] - from[0]) * progress, from[1] + (to[1] - from[1]) * progress];
  };

  const readPalette = (): void => {
    const rootStyle = getComputedStyle(document.documentElement);
    palette = {
      ink: resolveColour(root, '--ink'),
      inkSoft: resolveColour(root, '--ink-soft'),
      accent: resolveColour(root, '--accent'),
      mark: resolveColour(root, '--mark'),
      displayFont: rootStyle.getPropertyValue('--font-display').trim() || 'Georgia, serif',
      bodyFont: rootStyle.getPropertyValue('--font-body').trim() || 'system-ui, sans-serif',
    };
  };

  const render = (): void => {
    const b1 = real(basis[0]);
    const b2 = currentB2();
    len1El.textContent = norm(b1).toFixed(2);
    len2El.textContent = norm(b2).toFixed(2);
    areaEl.textContent = Math.abs(cross(b1, b2)).toFixed(2);
    draw(ctx, size, pixelRatio, {
      lattice: LATTICE,
      b1,
      b2,
      path: moving ? [moving.from, moving.to] : undefined,
      reduced: done,
      camera,
      palette,
    });
  };

  const setButtons = (): void => {
    const hadFocus = document.activeElement === stepBtn || document.activeElement === runBtn;
    stepBtn.disabled = done || playing;
    runBtn.disabled = done || playing;
    if (done && hadFocus) freshBtn.focus();
  };

  const resize = (): void => {
    size = { width: canvas.clientWidth, height: canvas.clientHeight };
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(size.width * pixelRatio);
    canvas.height = Math.round(size.height * pixelRatio);
    camera = frameFor(size, real(basis[0]), currentB2());
    render();
  };

  const animate = (duration: number, onFrame: (p: number) => void, onDone: () => void): void => {
    const t0 = performance.now();
    const tick = (now: number): void => {
      const p = Math.min(1, (now - t0) / duration);
      onFrame(ease(p));
      if (p < 1) frame = requestAnimationFrame(tick);
      else onDone();
    };
    frame = requestAnimationFrame(tick);
  };

  const finish = (): void => {
    basis = shortestFirst(LATTICE, basis);
    done = true;
    playing = false;
    busy = false;
    moving = null;
    statusEl.innerHTML = `Reduced in ${steps} ${steps === 1 ? 'step' : 'steps'}. ${B1} is now a shortest vector of this lattice.`;
    setButtons();
    render();
  };

  const step = (then?: () => void): void => {
    if (done || busy) return;
    const move = nextMove(LATTICE, basis);
    basis = applySwap(basis, move);
    if (move.m === 0) {
      finish();
      return;
    }
    const target = applyMove(basis, { swap: false, m: move.m });
    steps += 1;
    statusEl.innerHTML = describe(steps, move);

    const after = (): void => {
      busy = false;
      if (isReduced(LATTICE, basis)) {
        finish();
        return;
      }
      render();
      then?.();
    };

    if (calm.matches) {
      basis = target;
      camera = frameFor(size, real(basis[0]), real(basis[1]));
      after();
      return;
    }

    // First slide b2 along the line parallel to b1, then move the view in on the shorter basis.
    busy = true;
    moving = { from: real(basis[1]), to: real(target[1]), progress: 0 };
    animate(
      MOVE_MS,
      (p) => {
        if (moving) moving.progress = p;
        render();
      },
      () => {
        basis = target;
        moving = null;
        const from = camera;
        const to = frameFor(size, real(basis[0]), real(basis[1]));
        animate(
          ZOOM_MS,
          (p) => {
            camera = mixCamera(from, to, p);
            render();
          },
          after,
        );
      },
    );
  };

  const run = (): void => {
    if (done || playing || busy) return;
    playing = true;
    setButtons();
    const loop = (): void => {
      if (done) return;
      step(() => {
        timer = window.setTimeout(loop, calm.matches ? 700 : 260);
      });
    };
    loop();
  };

  const fresh = (): void => {
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    moving = null;
    busy = false;
    playing = false;
    basis = randomBasis(LATTICE, { ...LIMITS, avoid: basis }) ?? START;
    camera = frameFor(size, real(basis[0]), real(basis[1]));
    steps = 0;
    done = false;
    statusEl.textContent = INITIAL_STATUS;
    setButtons();
    render();
  };

  stepBtn.addEventListener('click', () => {
    touched = true;
    step();
  });
  runBtn.addEventListener('click', () => {
    touched = true;
    run();
  });
  freshBtn.addEventListener('click', () => {
    touched = true;
    fresh();
  });

  readPalette();
  resize();
  new ResizeObserver(resize).observe(canvas);

  const repaint = (): void => {
    readPalette();
    render();
  };
  new MutationObserver(repaint).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repaint);
  void document.fonts?.ready.then(render);

  // Play the reduction once on arrival, unless the visitor prefers no motion or has already taken over.
  const autoplay = (): void => {
    window.setTimeout(() => {
      if (!touched && !calm.matches && !document.hidden) run();
    }, 1200);
  };
  if (document.readyState === 'complete') autoplay();
  else window.addEventListener('load', autoplay, { once: true });
}
