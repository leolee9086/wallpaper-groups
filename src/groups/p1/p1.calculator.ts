import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

/**
 * 定义p1群计算器的输入参数。
 * 这里的晶格是斜晶格(Oblique)，对基向量没有特殊要求。
 */
export interface P1CalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * p1壁纸群的完整几何与对称信息。
 * 它继承自通用的SymmetryInfo接口。
 */
export interface P1SymmetryInfo extends SymmetryInfo {}

/**
 * 计算p1壁纸群的几何与对称属性。
 * @param input 包含两个基向量的对象。
 * @returns 一个P1SymmetryInfo对象，包含生成图案所需的所有数据。
 */
export function calculateP1Symmetry(input: P1CalculatorInput): P1SymmetryInfo {
  const { basis1, basis2 } = input;

  const b1_half = Vec2.scale(basis1, 0.5);
  const b2_half = Vec2.scale(basis2, 0.5);

  const v0 = Vec2.scale(Vec2.add(b1_half, b2_half), -1);
  const v1 = Vec2.subtract(b1_half, b2_half);
  const v2 = Vec2.add(b1_half, b2_half);
  const v3 = Vec2.subtract(b2_half, b1_half);

  // 对于p1群，仅需一次单位变换即可填满原胞。
  const identityTransform: TransformedMotif = {
    transform: Transform.createIdentity(),
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Vec2.create(1, 0),
      yAxis: Vec2.create(0, 1),
    },
  };

  return {
    latticeVectors: [basis1, basis2],
    cellVertices: [v0, v1, v2, v3],
    motifTransforms: [identityTransform],
  };
} 