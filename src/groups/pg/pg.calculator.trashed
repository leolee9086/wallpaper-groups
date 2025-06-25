import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

/**
 * 定义pg群计算器的输入参数。
 * 晶格必须是矩形的。
 */
export interface PGCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * pg壁纸群的完整几何与对称信息。
 */
export interface PGSymmetryInfo extends SymmetryInfo {}

/**
 * 计算pg壁纸群的几何与对称属性。
 * pg引入了滑移反射：沿一个轴镜面反射，然后平行于该轴平移半个晶格单位。
 * 我们约定，滑移反射轴平行于basis1，滑移距离为basis1长度的一半。
 * @param input 包含两个正交基向量的对象。
 * @returns 一个PGSymmetryInfo对象。
 */
export function calculatePGSymmetry(input: PGCalculatorInput): PGSymmetryInfo {
  const { basis1, basis2 } = input;

  // 1. 计算原胞顶点
  const b1_half = Vec2.scale(basis1, 0.5);
  const b2_half = Vec2.scale(basis2, 0.5);
  const v0 = Vec2.scale(Vec2.add(b1_half, b2_half), -1);
  const v1 = Vec2.subtract(b1_half, b2_half);
  const v2 = Vec2.add(b1_half, b2_half);
  const v3 = Vec2.subtract(b2_half, b1_half);

  // 2. 定义对称操作

  // 操作1: 单位变换
  const identityMotif: TransformedMotif = {
    transform: Transform.createIdentity(),
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Vec2.create(1, 0),
      yAxis: Vec2.create(0, 1),
    },
  };

  // 操作2: 滑移反射
  // 步骤: a) 沿basis1的镜面反射  b) 沿basis1方向平移其长度的一半
  const reflectionMatrix = Transform.createReflection(basis1);
  const translationVector = Vec2.scale(basis1, 0.5);
  const translationMatrix = Transform.createTranslation(translationVector.x, translationVector.y);
  const glideReflectionMatrix = Transform.multiply(translationMatrix, reflectionMatrix);

  const glideReflectedMotif: TransformedMotif = {
    transform: glideReflectionMatrix,
    coordSystem: {
      origin: Transform.apply(glideReflectionMatrix, Vec2.create(0, 0)),
      xAxis: Transform.apply(reflectionMatrix, Vec2.create(1, 0)), // 只反射，不平移轴
      yAxis: Transform.apply(reflectionMatrix, Vec2.create(0, 1)), // 只反射，不平移轴
    },
  };

  return {
    latticeVectors: [basis1, basis2],
    cellVertices: [v0, v1, v2, v3],
    motifTransforms: [identityMotif, glideReflectedMotif],
  };
} 