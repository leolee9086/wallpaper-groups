import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

/**
 * 定义 cm 群计算器的输入参数。
 * 晶格是中心矩形晶格，其原胞是一个菱形。
 * 为了方便计算和可视化，推荐的基向量形式为：
 * basis1 = (c, h)
 * basis2 = (c, -h)
 * 这两个向量定义了一个水平放置的菱形。
 */
export interface CmCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * 计算 cm 壁纸群单个可平铺单元的图形蓝图。
 *
 * cm 群的特征是交错排列的平行镜面反射轴和滑移反射轴。
 * 它的晶格是菱形的(primitive)，但通常被视为一个中心矩形晶格(conventional)。
 *
 * 本实现基于以下模型：
 * 1. 使用菱形作为基本单元格（原胞）。
 * 2. 在菱形中间设置一个垂直的镜面反射轴。
 * 3. 在反射轴和菱形边缘之间设置一个垂直的滑移反射轴。
 * 4. 整个图案由一个基本域（菱形的一半）通过镜面反射生成。
 *
 * @param input 定义菱形单元格的基向量。
 * @returns 描述 cm 单元格根节点的图形蓝图。
 */
export function calculateCmAsset(input: CmCalculatorInput): GraphicBlueprint {
  const { basis1, basis2 } = input;
  const origin = Vec2.create(0, 0);

  // --- 1. 计算核心几何参数 ---
  // 从菱形基向量推导其对应的"中心矩形"晶格的尺寸
  // basis1 = (c, h), basis2 = (c, -h)
  // => 矩形宽 a = 2c, 高 b = 2h
  const rectCellWidth = basis1.x + basis2.x;
  const rectCellHeight = basis1.y - basis2.y;
  const rhombusCenter = Vec2.scale(Vec2.add(basis1, basis2), 0.5); // 菱形中心 (c, 0)

  // 菱形单元格的顶点
  const cellVertices: Point2D[] = [origin, basis1, Vec2.add(basis1, basis2), basis2];
  
  // --- 2. 定义对称操作 ---
  // 核心对称操作是沿菱形中心垂直线的镜面反射
  const reflectionLinePoint1 = rhombusCenter;
  const reflectionLinePoint2 = Vec2.add(rhombusCenter, Vec2.create(0, 1)); // 任意垂直向量
  const reflection = Transform.createReflectionFromLine(reflectionLinePoint1, reflectionLinePoint2);

  // --- 3. 定义指示器节点 (用于可视化对称元素) ---
  const indicatorNodes: GraphicBlueprint[] = [];

  // 3a. 镜面反射轴 (实线)
  indicatorNodes.push({
    id: 'indicator-reflection-line',
    properties: [
      { type: 'metadata', data: { name: 'Reflection Line', type: 'indicator_reflection_line' } },
      { type: 'geometry', data: { shape: 'line', data: [Vec2.create(rhombusCenter.x, -rectCellHeight / 2), Vec2.create(rhombusCenter.x, rectCellHeight / 2)] } },
      { type: 'style', data: { stroke: 'rgba(0, 100, 255, 0.7)', lineWidth: 1.5 } },
    ]
  });
  
  // 3b. 滑移反射轴 (虚线)
  // 它位于镜面反射轴与单元格边界之间
  const glideAxisX = rhombusCenter.x / 2;
  indicatorNodes.push({
    id: 'indicator-glide-line',
    properties: [
      { type: 'metadata', data: { name: 'Glide Reflection Line', type: 'indicator_glide_line' } },
      { type: 'geometry', data: { shape: 'line', data: [Vec2.create(glideAxisX, -rectCellHeight/2), Vec2.create(glideAxisX, rectCellHeight/2)] } },
      { type: 'style', data: { stroke: 'rgba(0, 255, 255, 0.7)', lineWidth: 1.5, dash: [5, 5] } },
    ]
  });

  // --- 4. 定义基本域和基元 (Motif) ---
  // 基本域是菱形的一半，这里取左边由 O-basis1-basis2 构成的三角形
  const fundamentalDomainPath = [origin, basis1, basis2];
  // 将基元放置在基本域的质心
  const fundamentalDomainCentroid = Vec2.scale(
    fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
    1 / fundamentalDomainPath.length
  );
  
  const motifBlueprint: GraphicBlueprint = {
    id: 'motif',
    properties: [
      { type: 'metadata', data: { name: 'Motif Instance', type: 'motif' } },
      { type: 'motif' },
      { type: 'transform', data: { matrix: Transform.createTranslation(fundamentalDomainCentroid.x, fundamentalDomainCentroid.y) } }
    ],
  };

  // --- 5. 通过对称操作构建完整的单元 ---
  const fundamentalDomainNode: GraphicBlueprint = {
    id: 'fd-1',
    properties: [
      { type: 'metadata', data: { name: 'Fundamental Domain 1', type: 'fundamental_domain' } },
      { type: 'geometry', data: { shape: 'path', data: fundamentalDomainPath } },
      { type: 'style', data: { stroke: 'rgba(255, 165, 0, 0.5)', lineWidth: 0.5, fill: 'rgba(255, 165, 0, 0.1)' } },
      { type: 'transform', data: { matrix: Transform.createIdentity() } },
    ],
    children: [motifBlueprint],
  };

  const reflectedDomainNode: GraphicBlueprint = {
    id: 'fd-2',
    properties: [
      { type: 'metadata', data: { name: 'Fundamental Domain 2 (Reflected)', type: 'fundamental_domain' } },
      // 几何形状与基本域相同，但会通过变换被移动到新位置
      { type: 'geometry', data: { shape: 'path', data: fundamentalDomainPath } }, 
      { type: 'style', data: { stroke: 'rgba(255, 165, 0, 0.5)', lineWidth: 0.5, fill: 'rgba(255, 165, 0, 0.1)' } },
      { type: 'transform', data: { matrix: reflection } },
    ],
    children: [motifBlueprint], // 子节点（基元）也会继承并应用这个变换
  };


  // --- 6. 组合成最终的根节点蓝图 ---
  const rootNode: GraphicBlueprint = {
    id: 'cm-cell',
    properties: [
      { type: 'metadata', data: { name: 'CM Cell', group: 'cm', type: 'cell' } },
      { type: 'geometry', data: { shape: 'path', data: cellVertices } },
      { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 250, 240, 0.3)' } },
      { type: 'transform', data: { matrix: Transform.createIdentity() } },
    ],
    children: [ ...indicatorNodes, fundamentalDomainNode, reflectedDomainNode ],
  };

  return rootNode;
} 