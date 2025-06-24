import type { Point2D, SymmetryInfo, TransformedMotif, TransformMatrix } from '../../common/types';
import * as Transform from '../../common/transform';
import * as Vec2 from '../../common/vector';

/**
 * 定义 cm 群计算器的输入参数。
 * 晶格是中心矩形晶格，由两个等长的基向量定义的菱形原胞表示。
 */
export interface CmCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * cm 壁纸群的完整几何与对称信息。
 */
export interface CmSymmetryInfo extends SymmetryInfo {}

/**
 * 计算 cm 壁纸群的几何与对称属性。
 * @param input 包含两个等长基向量的对象，定义了一个菱形原胞。
 * @returns 一个 CmSymmetryInfo 对象，包含晶格和变换信息。
 */
export function calculateCmSymmetry(input: CmCalculatorInput): CmSymmetryInfo {
  const { basis1, basis2 } = input;

  // 根据 README，cm 群的特点是沿着菱形原胞短对角线的镜面反射。
  // 短对角线连接 basis2 的头部和 basis1 的头部。
  // 为了定义反射变换，我们需要线上的两个点。
  // 第一个点可以是 basis1 的头部。
  const p1 = basis1;
  // 第二个点可以是 basis2 的头部。
  const p2 = basis2;
  
  // 创建镜面反射变换
  const reflection = Transform.createReflectionFromLine(p1, p2);

  // cm 群包含单位变换和镜面反射变换
  const transforms: TransformMatrix[] = [
    Transform.createIdentity(), // 单位变换
    reflection,                 // 镜面反射
  ];

  const motifTransforms: TransformedMotif[] = transforms.map(t => ({
    transform: t,
    coordSystem: {
      origin: Transform.apply(t, Vec2.create(0, 0)),
      xAxis: Transform.apply(t, Vec2.create(1, 0)),
      yAxis: Transform.apply(t, Vec2.create(0, 1)),
    },
  }));

  // 计算原胞的顶点用于可视化
  const v0 = Vec2.create(0, 0);
  const v1 = basis1;
  const v2 = Vec2.add(basis1, basis2);
  const v3 = basis2;

  return {
    latticeVectors: [basis1, basis2],
    cellVertices: [v0, v1, v2, v3],
    motifTransforms,
  };
} 