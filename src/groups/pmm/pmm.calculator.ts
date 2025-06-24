import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

/**
 * 定义pmm群计算器的输入参数。
 * 晶格必须是矩形的（基向量正交）。
 */
export interface PMMCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * pmm壁纸群的完整几何与对称信息。
 */
export interface PMMSymmetryInfo extends SymmetryInfo {}

/**
 * 计算pmm壁纸群的几何与对称属性。
 * pmm包含两次相互垂直的镜面反射，以及一个180度旋转。
 * 原胞由4个对称的基元构成。
 * @param input 包含两个正交基向量的对象。
 * @returns 一个PMMSymmetryInfo对象。
 */
export function calculatePMMSymmetry(input: PMMCalculatorInput): PMMSymmetryInfo {
  const { basis1, basis2 } = input;

  // 1. 计算原胞顶点，逻辑与之前相同
  const b1_half = Vec2.scale(basis1, 0.5);
  const b2_half = Vec2.scale(basis2, 0.5);
  const v0 = Vec2.scale(Vec2.add(b1_half, b2_half), -1);
  const v1 = Vec2.subtract(b1_half, b2_half);
  const v2 = Vec2.add(b1_half, b2_half);
  const v3 = Vec2.subtract(b2_half, b1_half);

  // 2. 定义4个对称操作

  // 操作1: 单位变换
  const identityMotif: TransformedMotif = {
    transform: Transform.createIdentity(),
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Vec2.create(1, 0),
      yAxis: Vec2.create(0, 1),
    },
  };

  // 操作2: 沿 basis2 的镜面反射 (水平反射)
  const hReflectionMatrix = Transform.createReflection(basis2);
  const hReflectedMotif: TransformedMotif = {
    transform: hReflectionMatrix,
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Transform.apply(hReflectionMatrix, Vec2.create(1, 0)),
      yAxis: Transform.apply(hReflectionMatrix, Vec2.create(0, 1)),
    },
  };
  
  // 操作3: 沿 basis1 的镜面反射 (垂直反射)
  const vReflectionMatrix = Transform.createReflection(basis1);
  const vReflectedMotif: TransformedMotif = {
    transform: vReflectionMatrix,
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Transform.apply(vReflectionMatrix, Vec2.create(1, 0)),
      yAxis: Transform.apply(vReflectionMatrix, Vec2.create(0, 1)),
    },
  };

  // 操作4: 绕中心旋转180度
  // 这个变换可以由两次反射组合而成(hReflection * vReflection)，
  // 但直接使用旋转更清晰。
  const rotationAngle = Math.PI;
  const rotationMatrix = Transform.createRotation(rotationAngle);
  const rotatedMotif: TransformedMotif = {
    transform: rotationMatrix,
    coordSystem: {
      origin: Vec2.create(0, 0),
      xAxis: Vec2.rotate(Vec2.create(1, 0), rotationAngle),
      yAxis: Vec2.rotate(Vec2.create(0, 1), rotationAngle),
    }
  };

  return {
    latticeVectors: [basis1, basis2],
    cellVertices: [v0, v1, v2, v3],
    motifTransforms: [
      identityMotif,
      hReflectedMotif,
      vReflectedMotif,
      rotatedMotif
    ],
  };
} 