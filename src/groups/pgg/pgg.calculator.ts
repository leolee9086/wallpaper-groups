import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

/**
 * 定义pgg群计算器的输入参数。
 * 晶格必须是矩形的。
 */
export interface PGGCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * pgg壁纸群的完整几何与对称信息。
 */
export interface PGGSymmetryInfo extends SymmetryInfo {}

/**
 * 计算pgg壁纸群的几何与对称属性。
 * pgg包含两次相互垂直的滑移反射，以及由此产生的180度旋转。
 * @param input 包含两个正交基向量的对象。
 * @returns 一个PGGSymmetryInfo对象。
 */
export function calculatePGGSymmetry(input: PGGCalculatorInput): PGGSymmetryInfo {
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

  // 操作2: 水平滑移反射 (沿basis2反射，再沿basis1平移一半)
  const hReflectionMatrix = Transform.createReflection(basis2);
  const hTranslationVector = Vec2.scale(basis1, 0.5);
  const hTranslationMatrix = Transform.createTranslation(hTranslationVector.x, hTranslationVector.y);
  const hGlideMatrix = Transform.multiply(hTranslationMatrix, hReflectionMatrix);
  const hGlideMotif: TransformedMotif = {
    transform: hGlideMatrix,
    coordSystem: {
      origin: Transform.apply(hGlideMatrix, Vec2.create(0, 0)),
      xAxis: Transform.apply(hReflectionMatrix, Vec2.create(1, 0)),
      yAxis: Transform.apply(hReflectionMatrix, Vec2.create(0, 1)),
    },
  };

  // 操作3: 垂直滑移反射 (沿basis1反射，再沿basis2平移一半)
  const vReflectionMatrix = Transform.createReflection(basis1);
  const vTranslationVector = Vec2.scale(basis2, 0.5);
  const vTranslationMatrix = Transform.createTranslation(vTranslationVector.x, vTranslationVector.y);
  const vGlideMatrix = Transform.multiply(vTranslationMatrix, vReflectionMatrix);
  const vGlideMotif: TransformedMotif = {
    transform: vGlideMatrix,
    coordSystem: {
      origin: Transform.apply(vGlideMatrix, Vec2.create(0, 0)),
      xAxis: Transform.apply(vReflectionMatrix, Vec2.create(1, 0)),
      yAxis: Transform.apply(vReflectionMatrix, Vec2.create(0, 1)),
    },
  };
  
  // 操作4: 180度旋转
  // 两次滑移反射的组合会产生一个旋转+平移。
  // pgg的旋转中心并不在原点，而是位于(b1/4, b2/4)等位置。
  // 我们直接应用一个标准的180度旋转，然后找到它的正确位置。
  const rotationMatrix = Transform.createRotation(Math.PI);
  // 两次滑移反射的乘积 = 180度旋转 + 一个平移向量
  const combinedGlide = Transform.multiply(vGlideMatrix, hGlideMatrix);
  // T(t) * R(pi) = Gv * Gh  => T(t) = Gv * Gh * R(-pi)
  const translationForRot = Transform.multiply(combinedGlide, Transform.createRotation(-Math.PI));
  
  const finalRotMatrix = Transform.multiply(translationForRot, rotationMatrix);

  const rotatedMotif: TransformedMotif = {
    transform: finalRotMatrix,
    coordSystem: {
      origin: Transform.apply(finalRotMatrix, Vec2.create(0, 0)),
      xAxis: Vec2.rotate(Vec2.create(1, 0), Math.PI),
      yAxis: Vec2.rotate(Vec2.create(0, 1), Math.PI),
    }
  };

  return {
    latticeVectors: [basis1, basis2],
    cellVertices: [v0, v1, v2, v3],
    motifTransforms: [
      identityMotif,
      hGlideMotif,
      vGlideMotif,
      rotatedMotif
    ],
  };
} 