/**
 * Lagrange-Gauss reduction of a two-dimensional lattice basis.
 * Pure maths, no DOM, so it can be unit tested.
 *
 * A lattice is given by one reduced basis (r1, r2). Every other basis is
 * stored as integer coordinates over that basis, which keeps the arithmetic exact.
 */

export type Vec = readonly [number, number];

export interface Lattice {
  readonly r1: Vec;
  readonly r2: Vec;
}

/** Two basis vectors, each as integer coordinates over the lattice's reduced basis. */
export type Basis = readonly [Vec, Vec];

/** One step of the algorithm: optionally swap the names, then subtract m copies of b1 from b2. */
export interface Move {
  readonly swap: boolean;
  readonly m: number;
}

export interface RandomBasisOptions {
  /** Longest basis vector allowed, in lattice units. */
  readonly maxLength: number;
  /** Shortest basis vector allowed, so the starting basis is visibly bad. */
  readonly minLength: number;
  /** Fewest reduction steps the basis must need. */
  readonly minSteps: number;
  /** A basis to avoid, so "new basis" never repeats the current one. */
  readonly avoid?: Basis;
}

export const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1];
export const cross = (a: Vec, b: Vec): number => a[0] * b[1] - a[1] * b[0];
export const norm = (v: Vec): number => Math.hypot(v[0], v[1]);

/** Turn integer coordinates into a point in the plane. */
export function toReal(lattice: Lattice, c: Vec): Vec {
  return [c[0] * lattice.r1[0] + c[1] * lattice.r2[0], c[0] * lattice.r1[1] + c[1] * lattice.r2[1]];
}

export function length(lattice: Lattice, c: Vec): number {
  return norm(toReal(lattice, c));
}

/** Decide the next move: put the shorter vector first, then round the projection of the longer onto it. */
export function nextMove(lattice: Lattice, [c1, c2]: Basis): Move {
  const swap = length(lattice, c1) > length(lattice, c2);
  const short = toReal(lattice, swap ? c2 : c1);
  const long = toReal(lattice, swap ? c1 : c2);
  const m = Math.round(dot(short, long) / dot(short, short));
  return { swap, m: m === 0 ? 0 : m }; // normalise -0 to 0
}

/** Apply only the renaming part of a move. */
export function applySwap([c1, c2]: Basis, move: Move): Basis {
  return move.swap ? [c2, c1] : [c1, c2];
}

/** Apply a whole move: swap if asked, then b2 becomes b2 minus m times b1. */
export function applyMove(basis: Basis, move: Move): Basis {
  const [c1, c2] = applySwap(basis, move);
  return [c1, [c2[0] - move.m * c1[0], c2[1] - move.m * c1[1]]];
}

export function isReduced(lattice: Lattice, basis: Basis): boolean {
  return nextMove(lattice, basis).m === 0;
}

/** Put the shorter vector first. */
export function shortestFirst(lattice: Lattice, [c1, c2]: Basis): Basis {
  return length(lattice, c1) > length(lattice, c2) ? [c2, c1] : [c1, c2];
}

/** Run the algorithm to the end. Returns the reduced basis and how many subtractions it took. */
export function reduce(lattice: Lattice, start: Basis): { basis: Basis; steps: number } {
  let basis = start;
  let steps = 0;
  for (let guard = 0; guard < 100; guard++) {
    const move = nextMove(lattice, basis);
    if (move.m === 0) break;
    basis = applyMove(basis, move);
    steps++;
  }
  return { basis: shortestFirst(lattice, basis), steps };
}

const sameVec = (a: Vec, b: Vec): boolean => a[0] === b[0] && a[1] === b[1];

/**
 * Build a random "bad" basis of the same lattice by applying a few integer
 * shears to the reduced basis. Shears have determinant 1, so the result still
 * spans the whole lattice. Returns null if no basis fits the limits.
 */
export function randomBasis(
  lattice: Lattice,
  options: RandomBasisOptions,
  random: () => number = Math.random,
): Basis | null {
  for (let attempt = 0; attempt < 500; attempt++) {
    let a: Vec = [1, 0];
    let b: Vec = [0, 1];
    const rounds = 3 + Math.floor(random() * 2);
    for (let r = 0; r < rounds; r++) {
      const k = (random() < 0.5 ? -1 : 1) * (1 + Math.floor(random() * 2));
      if (r % 2 === 0) b = [b[0] + k * a[0], b[1] + k * a[1]];
      else a = [a[0] + k * b[0], a[1] + k * b[1]];
    }
    const candidate: Basis = [a, b];
    const la = length(lattice, a);
    const lb = length(lattice, b);
    const repeats = options.avoid && sameVec(a, options.avoid[0]) && sameVec(b, options.avoid[1]);
    if (
      !repeats &&
      Math.max(la, lb) <= options.maxLength &&
      Math.min(la, lb) >= options.minLength &&
      reduce(lattice, candidate).steps >= options.minSteps
    ) {
      return candidate;
    }
  }
  return null;
}
