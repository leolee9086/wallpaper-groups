import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D, SymmetryInfo, TransformedMotif } from '../../common/types';

/**
 * 定义p4m群计算器的输入参数。
 * 晶格必须是正方形的。
 */
export interface P4MCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * p4m壁纸群的完整几何与对称信息。
 * 它是所有壁纸群中对称性最高的群之一。
 */
export interface P4MSymmetryInfo extends SymmetryInfo {}

/**
 * 计算p4m壁纸群的几何与对称属性。
 * p4m在p4的4重旋转基础上，增加了沿轴和对角线的镜面反射。
 * 这产生了总共8个对称操作。
 * @param input 包含两个等长且正交的基向量的对象。
 * @returns 一个P4MSymmetryInfo对象。
 */
export function calculateP4MSymmetry(input: P4MCalculatorInput): P4MSymmetryInfo {
  const { basis1, basis2 } = input;

  const b1_half = Vec2.scale(basis1, 0.5);
  const b2_half = Vec2.scale(basis2, 0.5);
  const v0 = Vec2.scale(Vec2.add(b1_half, b2_half), -1);
  const v1 = Vec2.subtract(b1_half, b2_half);
  const v2 = Vec2.add(b1_half, b2_half);
  const v3 = Vec2.subtract(b2_half, b1_half);

  // 定义4个旋转操作 (与p4相同)
  const angles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
  const rotations = angles.map(angle => Transform.createRotation(angle));

  // 定义1个反射操作 (沿x轴)
  // 其他反射可通过与旋转组合得到
  const reflection = Transform.createReflection(Vec2.create(1, 0)); // y=0

  // 组合生成8个变换
  const transforms = [
    ...rotations,
    ...rotations.map(rot => Transform.multiply(reflection, rot))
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