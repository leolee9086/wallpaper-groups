import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

/**
 * 定义cmm群计算器的输入参数。
 * 晶格是中心矩形，其原胞为菱形，
 * 因此要求两个基向量长度必须相等。
 */
export interface CMMCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * cmm壁纸群的完整几何与对称信息。
 */
export interface CMMSymmetryInfo extends SymmetryInfo {}

/**
 * 计算cmm壁纸群的几何与对称属性。
 * cmm群是对cm群的扩展，在沿短对角线反射的基础上，
 * 增加了沿长对角线的反射，并因此产生了180度旋转。
 * @param input 包含两个等长基向量的对象。
 * @returns 一个CMMSymmetryInfo对象。
 */
export function calculateCMMSymmetry(input: CMMCalculatorInput): CMMSymmetryInfo {
  const { basis1, basis2 } = input;

  // 1. 计算菱形原胞的顶点
  const b1_half = Vec2.scale(basis1, 0.5);
  const b2_half = Vec2.scale(basis2, 0.5);
  const v0 = Vec2.scale(Vec2.add(b1_half, b2_half), -1);
  const v1 = Vec2.subtract(b1_half, b2_half);
  const v2 = Vec2.add(b1_half, b2_half);
  const v3 = Vec2.subtract(b2_half, b1_half);

  // 2. 确定长短对角线
  const d1 = Vec2.add(basis1, basis2);
  const d2 = Vec2.subtract(basis1, basis2);
  const d1_sq = Vec2.lengthSq(d1);
  const d2_sq = Vec2.lengthSq(d2);
  const shortAxis = d1_sq < d2_sq ? d1 : d2;
  const longAxis = d1_sq < d2_sq ? d2 : d1;

  // 3. 定义4个对称操作

  // 操作1: 单位变换
  const identityMotif: TransformedMotif = {
    transform: Transform.createIdentity(),
    coordSystem: { origin: Vec2.create(0, 0), xAxis: Vec2.create(1, 0), yAxis: Vec2.create(0, 1) },
  };

  // 操作2: 沿短对角线的镜面反射
  const reflectShortMatrix = Transform.createReflection(shortAxis);
  const reflectShortMotif: TransformedMotif = {
    transform: reflectShortMatrix,
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Transform.apply(reflectShortMatrix, Vec2.create(1, 0)),
      yAxis: Transform.apply(reflectShortMatrix, Vec2.create(0, 1)),
    },
  };

  // 操作3: 沿长对角线的镜面反射
  const reflectLongMatrix = Transform.createReflection(longAxis);
  const reflectLongMotif: TransformedMotif = {
    transform: reflectLongMatrix,
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Transform.apply(reflectLongMatrix, Vec2.create(1, 0)),
      yAxis: Transform.apply(reflectLongMatrix, Vec2.create(0, 1)),
    },
  };

  // 操作4: 180度旋转 (由两次反射组合而成 R = M_long * M_short)
  const rotationMatrix = Transform.createRotation(Math.PI);
  const rotatedMotif: TransformedMotif = {
    transform: rotationMatrix,
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Vec2.create(-1, 0), // 旋转180度后的x轴
      yAxis: Vec2.create(0, -1), // 旋转180度后的y轴
    }
  };

  return {
    latticeVectors: [basis1, basis2],
    cellVertices: [v0, v1, v2, v3],
    motifTransforms: [identityMotif, reflectShortMotif, reflectLongMotif, rotatedMotif],
  };
} 