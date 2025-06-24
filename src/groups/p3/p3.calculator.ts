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

  // Calculate cell vertices centered at (0,0)
  const b1_half = Vec2.scale(basis1, 0.5);
  const b2_half = Vec2.scale(basis2, 0.5);
  const v0 = Vec2.scale(Vec2.add(b1_half, b2_half), -1);
  const v1 = Vec2.subtract(b1_half, b2_half);
  const v2 = Vec2.add(b1_half, b2_half);
  const v3 = Vec2.subtract(b2_half, b1_half);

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
    cellVertices: [v0, v1, v2, v3],
    motifTransforms: motifTransforms,
  };
}
