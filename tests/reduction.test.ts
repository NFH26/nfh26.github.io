import { describe, expect, it } from 'vitest';
import {
  applyMove,
  cross,
  isReduced,
  length,
  nextMove,
  randomBasis,
  reduce,
  toReal,
  type Basis,
  type Lattice,
} from '../src/scripts/lattice/reduction';

const lattice: Lattice = { r1: [1, 0], r2: [0.3, 1.05] };
const start: Basis = [
  [5, 3],
  [3, 2],
];

/** Shortest non-zero vector by brute force, to check the algorithm against. */
function shortestByBruteForce(l: Lattice): number {
  let best = Infinity;
  for (let i = -25; i <= 25; i++) {
    for (let j = -25; j <= 25; j++) {
      if (i !== 0 || j !== 0) best = Math.min(best, length(l, [i, j]));
    }
  }
  return best;
}

/** A small seeded generator so the random tests are repeatable. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const det = (b: Basis): number => b[0][0] * b[1][1] - b[0][1] * b[1][0];

describe('Lagrange-Gauss reduction', () => {
  it('reduces the starting basis to a shortest vector in 3 steps', () => {
    const { basis, steps } = reduce(lattice, start);
    expect(steps).toBe(3);
    expect(length(lattice, basis[0])).toBeCloseTo(shortestByBruteForce(lattice), 9);
    expect(isReduced(lattice, basis)).toBe(true);
  });

  it('puts the shorter vector first', () => {
    const { basis } = reduce(lattice, start);
    expect(length(lattice, basis[0])).toBeLessThanOrEqual(length(lattice, basis[1]));
  });

  it('never changes the cell area', () => {
    const area = (b: Basis): number => Math.abs(cross(toReal(lattice, b[0]), toReal(lattice, b[1])));
    let basis = start;
    const before = area(basis);
    for (let i = 0; i < 10; i++) {
      const move = nextMove(lattice, basis);
      if (move.m === 0) break;
      basis = applyMove(basis, move);
      expect(area(basis)).toBeCloseTo(before, 9);
      expect(Math.abs(det(basis))).toBe(1);
    }
  });

  it('does nothing to a basis that is already reduced', () => {
    const reduced: Basis = [
      [1, 0],
      [0, 1],
    ];
    expect(nextMove(lattice, reduced).m).toBe(0);
    expect(reduce(lattice, reduced).steps).toBe(0);
  });
});

describe('randomBasis', () => {
  const limits = { maxLength: 7, minLength: 2.5, minSteps: 2 };
  const shortest = shortestByBruteForce(lattice);

  it('always gives a basis of the whole lattice that reduces to a shortest vector', () => {
    const random = seeded(2026);
    for (let i = 0; i < 300; i++) {
      const basis = randomBasis(lattice, limits, random);
      expect(basis).not.toBeNull();
      if (!basis) continue;
      expect(Math.abs(det(basis))).toBe(1);
      expect(Math.max(length(lattice, basis[0]), length(lattice, basis[1]))).toBeLessThanOrEqual(7);
      const result = reduce(lattice, basis);
      expect(result.steps).toBeGreaterThanOrEqual(2);
      expect(length(lattice, result.basis[0])).toBeCloseTo(shortest, 9);
    }
  });

  it('does not repeat the basis it is told to avoid', () => {
    const random = seeded(7);
    for (let i = 0; i < 100; i++) {
      const basis = randomBasis(lattice, { ...limits, avoid: start }, random);
      expect(basis).not.toEqual(start);
    }
  });
});
