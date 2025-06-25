import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

/**
 * 定义pmg群计算器的输入参数。
 * 晶格必须是矩形的。
 */
export interface PMGCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * pmg壁纸群的完整几何与对称信息。
 */
export interface PMGSymmetryInfo extends SymmetryInfo {}

/**
 * 计算pmg壁纸群的几何与对称属性。
 * pmg包含一个镜面反射和一个与之垂直的滑移反射。
 * 约定：镜面反射沿basis1，滑移反射沿basis2（反射+平移basis1/2）。
 * @param input 包含两个正交基向量的对象。
 * @returns 一个PMGSymmetryInfo对象。
 */
export function calculatePMGSymmetry(input: PMGCalculatorInput): PMGSymmetryInfo {
  const { basis1, basis2 } = input;

  const b1_half = Vec2.scale(basis1, 0.5);
  const b2_half = Vec2.scale(basis2, 0.5);
  const v0 = Vec2.scale(Vec2.add(b1_half, b2_half), -1);
  const v1 = Vec2.subtract(b1_half, b2_half);
  const v2 = Vec2.add(b1_half, b2_half);
  const v3 = Vec2.subtract(b2_half, b1_half);

  // 操作1: 单位变换
  const identityMotif: TransformedMotif = {
    transform: Transform.createIdentity(),
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Vec2.create(1, 0),
      yAxis: Vec2.create(0, 1),
    },
  };

  // 操作2: 沿 basis1 的镜面反射
  const reflectionMatrix = Transform.createReflection(basis1);
  const reflectedMotif: TransformedMotif = {
    transform: reflectionMatrix,
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Transform.apply(reflectionMatrix, Vec2.create(1, 0)),
      yAxis: Transform.apply(reflectionMatrix, Vec2.create(0, 1)),
    },
  };
  
  // 操作3: 沿 basis2 的滑移反射 (反射+平移basis1/2)
  const glideReflectionAxis = basis2;
  const glideReflectionMatrix = Transform.createReflection(glideReflectionAxis);
  const glideTranslationVector = Vec2.scale(basis1, 0.5);
  const glideTranslationMatrix = Transform.createTranslation(glideTranslationVector.x, glideTranslationVector.y);
  const glideMatrix = Transform.multiply(glideTranslationMatrix, glideReflectionMatrix);

  const glideMotif: TransformedMotif = {
    transform: glideMatrix,
    coordSystem: {
      origin: Transform.apply(glideMatrix, Vec2.create(0, 0)),
      xAxis: Transform.apply(glideReflectionMatrix, Vec2.create(1, 0)),
      yAxis: Transform.apply(glideReflectionMatrix, Vec2.create(0, 1)),
    },
  };

  // 操作4: 180度旋转 (由反射和滑移反射组合产生)
  // R = G * M
  const rotationMatrix = Transform.multiply(glideMatrix, reflectionMatrix);
  const rotatedMotif: TransformedMotif = {
    transform: rotationMatrix,
    coordSystem: {
      origin: Transform.apply(rotationMatrix, Vec2.create(0, 0)),
      xAxis: Vec2.rotate(Vec2.create(1, 0), Math.PI),
      yAxis: Vec2.rotate(Vec2.create(0, 1), Math.PI),
    }
  };

  return {
    latticeVectors: [basis1, basis2],
    cellVertices: [v0, v1, v2, v3],
    motifTransforms: [
      identityMotif,
      reflectedMotif,
      glideMotif,
      rotatedMotif
    ],
  };
} 