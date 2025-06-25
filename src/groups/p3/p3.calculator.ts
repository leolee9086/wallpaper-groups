import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

export interface P3CalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

export interface P3SymmetryInfo extends SymmetryInfo {}

export function calculateP3Symmetry(
  input: P3CalculatorInput,
): P3SymmetryInfo {
  const { basis1, basis2 } = input;

  // Calculate the 6 vertices of the hexagonal Wigner-Seitz cell centered at (0,0)
  const v_p = Vec2.scale(Vec2.add(basis1, basis2), 1/3);
  const v_q = Vec2.scale(Vec2.subtract(Vec2.scale(basis1, 2), basis2), 1/3);
  const v_r = Vec2.scale(Vec2.subtract(basis1, Vec2.scale(basis2, 2)), 1/3);
  const cellVertices = [
    v_q,
    v_p,
    Vec2.scale(v_r, -1),
    Vec2.scale(v_q, -1),
    Vec2.scale(v_p, -1),
    v_r
  ];

  const rotationCenter = Vec2.create(0, 0);

  const r0 = Transform.createIdentity();
  const r120 = Transform.createRotationAround(rotationCenter, 2 * Math.PI / 3);
  const r240 = Transform.createRotationAround(rotationCenter, 4 * Math.PI / 3);

  const transforms = [r0, r120, r240];

  const motifTransforms: TransformedMotif[] = transforms.map(t => {
    const newXAxis = Transform.apply(t, Vec2.create(1, 0));
    const newYAxis = Transform.apply(t, Vec2.create(0, 1));
    return {
      transform: t,
      coordSystem: {
        origin: rotationCenter,
        xAxis: newXAxis,
        yAxis: newYAxis
      },
    };
  });

  return {
    latticeVectors: [basis1, basis2],
    cellVertices,
    motifTransforms: motifTransforms,
  };
}
