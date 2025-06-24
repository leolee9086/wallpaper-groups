import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

/**
 * 定义p2群计算器的输入参数。
 * 晶格类型是斜晶格(Oblique)，与p1相同。
 */
export interface P2CalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * p2壁纸群的完整几何与对称信息。
 */
export interface P2SymmetryInfo extends SymmetryInfo {}

/**
 * 计算p2壁纸群的几何与对称属性。
 * p2在p1的基础上，增加了绕原胞中心的180度旋转对称。
 * @param input 包含两个基向量的对象。
 * @returns 一个P2SymmetryInfo对象，包含生成图案所需的所有数据。
 */
export function calculateP2Symmetry(input: P2CalculatorInput): P2SymmetryInfo {
  const { basis1, basis2 } = input;

  // 1. 计算原胞顶点，逻辑与p1完全相同
  const b1_half = Vec2.scale(basis1, 0.5);
  const b2_half = Vec2.scale(basis2, 0.5);

  const v0 = Vec2.scale(Vec2.add(b1_half, b2_half), -1);
  const v1 = Vec2.subtract(b1_half, b2_half);
  const v2 = Vec2.add(b1_half, b2_half);
  const v3 = Vec2.subtract(b2_half, b1_half);

  // 2. 定义原胞内部的对称操作
  // p2包含两个对称操作：单位变换 和 180度旋转。

  // 操作1: 单位变换
  const identityMotif: TransformedMotif = {
    transform: Transform.createIdentity(),
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Vec2.create(1, 0),
      yAxis: Vec2.create(0, 1),
    },
  };

  // 操作2: 绕中心(0,0)旋转180度
  const rotationAngle = Math.PI;
  const rotationMatrix = Transform.createRotation(rotationAngle);
  const rotatedMotif: TransformedMotif = {
    transform: rotationMatrix,
    coordSystem: {
      // 变换后的坐标系原点
      origin: Transform.apply(rotationMatrix, Vec2.create(0, 0)),
      // 变换后的坐标系轴向
      xAxis: Vec2.rotate(Vec2.create(1, 0), rotationAngle),
      yAxis: Vec2.rotate(Vec2.create(0, 1), rotationAngle),
    }
  };

  return {
    latticeVectors: [basis1, basis2],
    cellVertices: [v0, v1, v2, v3],
    motifTransforms: [identityMotif, rotatedMotif],
  };
} 