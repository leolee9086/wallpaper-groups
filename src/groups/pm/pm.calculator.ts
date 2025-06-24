import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

/**
 * 定义pm群计算器的输入参数。
 * 晶格必须是矩形的，即基向量需要相互正交。
 */
export interface PMCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * pm壁纸群的完整几何与对称信息。
 */
export interface PMSymmetryInfo extends SymmetryInfo {}

/**
 * 计算pm壁纸群的几何与对称属性。
 * pm在p1的基础上，增加了沿一个轴的镜面反射。
 * 我们约定，反射轴平行于basis2（即basis1所在的直线为镜面）。
 * @param input 包含两个正交基向量的对象。
 * @returns 一个PMSymmetryInfo对象。
 */
export function calculatePMSymmetry(input: PMCalculatorInput): PMSymmetryInfo {
  const { basis1, basis2 } = input;
  // TODO: 在应用层添加对基向量正交性的校验

  // 1. 计算原胞顶点，逻辑与p1/p2相同
  const b1_half = Vec2.scale(basis1, 0.5);
  const b2_half = Vec2.scale(basis2, 0.5);
  const v0 = Vec2.scale(Vec2.add(b1_half, b2_half), -1);
  const v1 = Vec2.subtract(b1_half, b2_half);
  const v2 = Vec2.add(b1_half, b2_half);
  const v3 = Vec2.subtract(b2_half, b1_half);

  // 2. 定义原胞内部的对称操作
  // pm包含两个对称操作：单位变换 和 镜面反射。

  // 操作1: 单位变换
  const identityMotif: TransformedMotif = {
    transform: Transform.createIdentity(),
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Vec2.create(1, 0),
      yAxis: Vec2.create(0, 1),
    },
  };

  // 操作2: 沿basis2方向的镜面反射
  const reflectionMatrix = Transform.createReflection(basis2);
  const reflectedMotif: TransformedMotif = {
    transform: reflectionMatrix,
    coordSystem: {
      origin: Transform.apply(reflectionMatrix, Vec2.create(0, 0)),
      xAxis: Transform.apply(reflectionMatrix, Vec2.create(1, 0)),
      yAxis: Transform.apply(reflectionMatrix, Vec2.create(0, 1)),
    },
  };

  return {
    latticeVectors: [basis1, basis2],
    cellVertices: [v0, v1, v2, v3],
    motifTransforms: [identityMotif, reflectedMotif],
  };
} 