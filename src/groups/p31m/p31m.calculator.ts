import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif, TransformMatrix } from '../../common/types';

/**
 * 定义p31m群计算器的输入参数。
 * 晶格必须是六角晶格。
 */
export interface P31mCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * p31m壁纸群的完整几何与对称信息。
 */
export interface P31mSymmetryInfo extends SymmetryInfo {}

/**
 * 计算p31m壁纸群的几何与对称属性。
 * @param input 包含两个六角晶格基向量的对象。
 * @returns 一个P31mSymmetryInfo对象。
 */
export function calculateP31mSymmetry(input: P31mCalculatorInput): P31mSymmetryInfo {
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

  // Generate 3 rotation transforms (0, 120, 240 degrees)
  const rotations = Array.from({ length: 3 }, (_, i) => {
    const angle = i * 2 * Math.PI / 3; // 120 degrees * i
    return Transform.createRotationAround(rotationCenter, angle);
  });
  
  // Create a base reflection M.
  // The reflection line is perpendicular to basis1 and passes through its midpoint.
  const p1 = Vec2.scale(basis1, 0.5);
  const p2 = Vec2.add(p1, { x: basis1.y, y: -basis1.x }); // Add a perpendicular vector
  const reflection = Transform.createReflectionFromLine(p1, p2);

  const transforms: TransformMatrix[] = [];
  
  // Add the 3 rotations
  rotations.forEach(r => transforms.push(r));

  // Add the 3 combined rotation-reflection transforms (R * M)
  rotations.forEach(r => transforms.push(Transform.multiply(r, reflection)));

  const motifTransforms: TransformedMotif[] = transforms.map(t => {
    return {
      transform: t,
      coordSystem: {
        origin: Transform.apply(t, Vec2.create(0, 0)),
        xAxis: Transform.apply(t, Vec2.create(1, 0)),
        yAxis: Transform.apply(t, Vec2.create(0, 1)),
      },
    };
  });

  return {
    latticeVectors: [basis1, basis2],
    cellVertices,
    motifTransforms: motifTransforms,
  };
} 