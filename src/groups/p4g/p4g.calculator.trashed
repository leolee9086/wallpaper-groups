import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

/**
 * 定义p4g群计算器的输入参数。
 * 晶格必须是正方形的。
 */
export interface P4GCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * p4g壁纸群的完整几何与对称信息。
 * 这是17个群中最复杂的群之一。
 */
export interface P4GSymmetryInfo extends SymmetryInfo {}

/**
 * 计算p4g壁纸群的几何与对称属性。
 * p4g在p4的4重旋转基础上，增加了滑移反射，但没有纯镜面反射。
 * @param input 包含两个等长且正交的基向量的对象。
 * @returns 一个P4GSymmetryInfo对象。
 */
export function calculateP4GSymmetry(input: P4GCalculatorInput): P4GSymmetryInfo {
  const { basis1, basis2 } = input;

  const b1_half = Vec2.scale(basis1, 0.5);
  const b2_half = Vec2.scale(basis2, 0.5);
  const v0 = Vec2.scale(Vec2.add(b1_half, b2_half), -1);
  const v1 = Vec2.subtract(b1_half, b2_half);
  const v2 = Vec2.add(b1_half, b2_half);
  const v3 = Vec2.subtract(b2_half, b1_half);

  // 定义4个旋转操作
  const angles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
  const rotations = angles.map(angle => Transform.createRotation(angle));

  // 定义1个滑移反射操作
  // 沿对角线 y=x 反射，然后平移 (-basis2/2, basis1/2)
  const reflectionAxis = Vec2.create(1, 1); // y=x
  const reflection = Transform.createReflection(reflectionAxis);
  const translationVector = Vec2.add(Vec2.scale(basis2, -0.5), Vec2.scale(basis1, 0.5));
  const translation = Transform.createTranslation(translationVector.x, translationVector.y);
  const glideReflection = Transform.multiply(translation, reflection);

  // 组合生成8个变换
  const transforms = [
    ...rotations,
    ...rotations.map(rot => Transform.multiply(glideReflection, rot))
  ];

  const motifTransforms = transforms.map((matrix): TransformedMotif => {
    return {
      transform: matrix,
      coordSystem: {
        origin: Transform.apply(matrix, Vec2.create(0,0)),
        xAxis: Transform.apply(matrix, Vec2.create(1,0)),
        yAxis: Transform.apply(matrix, Vec2.create(0,1)),
      }
    };
  });

  return {
    latticeVectors: [basis1, basis2],
    cellVertices: [v0, v1, v2, v3],
    motifTransforms,
  };
} 