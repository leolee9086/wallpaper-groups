import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

/**
 * @file cmm 对称群计算器
 *
 * `cmm` 群的核心特征是基于一个中心矩形晶格，其原胞(primitive cell)是一个菱形。
 * 在这个菱形单元内部，它的对称性可以由沿着两条对角线的镜面反射生成。
 * 这两个反射操作会复合产生一个位于菱形中心的2重旋转。
 * 因此，一个完整的菱形单元由4个基本域（以及4个基元）构成。
 */

/**
 * 定义cmm群计算器的输入参数。
 * 为了获得标准的菱形单元，推荐使用等长的基向量，例如：
 * basis1 = (c, -h)
 * basis2 = (c, h)
 */
export interface CmmCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * 计算 cmm 壁纸群单个可平铺单元的图形蓝图。
 * @param input 定义菱形原胞的基向量。
 * @returns 描述 cmm 单元格根节点的图形蓝图。
 */
export function calculateCmmAsset(input: CmmCalculatorInput): GraphicBlueprint {
  const { basis1, basis2 } = input;
  const origin = Vec2.create(0, 0);

  // --- 1. 计算核心几何参数 ---
  const v_opposite = Vec2.add(basis1, basis2);
  const cellVertices: Point2D[] = [origin, basis1, v_opposite, basis2];
  const center = Vec2.scale(v_opposite, 0.5);

  // --- 2. 定义对称操作 ---
  // cmm在原胞内的对称性由两个对角线反射生成
  const reflectLong = Transform.createReflectionFromLine(origin, v_opposite);

  // 手动构建一个不经过原点的反射，以确保健壮性
  // reflectShort 是沿 `basis1` 和 `basis2` 连线（即 x=center.x 的垂线）的反射
  const translationToOrigin = Transform.createTranslation(-center.x, 0);
  const reflectionAtOrigin = Transform.createReflectionFromLine(Vec2.create(0, -1), Vec2.create(0, 1)); // y-axis reflection
  const translationBack = Transform.createTranslation(center.x, 0);
  const reflectShort = Transform.multiply(translationBack, Transform.multiply(reflectionAtOrigin, translationToOrigin));

  const rotate180 = Transform.multiply(reflectShort, reflectLong); // 两次反射的复合是一个旋转

  const transforms = [
    Transform.createIdentity(),
    reflectShort,
    reflectLong,
    rotate180,
  ];

  // --- 3. 定义指示器节点 ---
  const indicatorNodes: GraphicBlueprint[] = [];

  // 3a. 镜面反射轴 (菱形的两条对角线)
  indicatorNodes.push({
    id: 'indicator-reflect-long',
    properties: [
      { type: 'metadata', data: { name: `Short Diagonal Reflection Line `, type: 'indicator' } },
      { type: 'indicator', data: { shape: 'line', data: [origin, v_opposite] } },
      { type: 'style', data: { stroke: 'cyan', lineWidth: 1.5, dash: [5, 5] } },
    ]
  });
  indicatorNodes.push({
    id: 'indicator-reflect-short',
    properties: [
      { type: 'metadata', data: { name: `Short Diagonal Reflection Line `, type: 'indicator' } },
      { type: 'indicator', data: { shape: 'line', data: [basis1, basis2] } },
      { type: 'style', data: { stroke: 'cyan', lineWidth: 1.5, dash: [5, 5] } },
    ]
  });




  // --- 4. 定义基本域和基元 ---
  // 基本域是菱形的1/4
  const fundamentalDomainPath = [origin, basis1, center];
  console.log(fundamentalDomainPath);
  const fundamentalDomainCentroid = Vec2.scale(
    fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
    1 / fundamentalDomainPath.length
  );
  console.log(fundamentalDomainCentroid);

  const motifBlueprint: GraphicBlueprint = {
    id: 'motif',
    properties: [
      { type: 'metadata', data: { name: 'Motif Instance', type: 'motif' } },
      { type: 'motif' },
      { type: 'transform', data: { matrix: Transform.createTranslation(fundamentalDomainCentroid.x, fundamentalDomainCentroid.y) } }
    ],
  };

  // --- 5. 通过对称操作构建完整的单元 ---
  const fundamentalDomainNodes: GraphicBlueprint[] = transforms.map((transform, index) => {
    return {
      id: `fd-${index}`,
      properties: [
        { type: 'metadata', data: { name: `Fundamental Domain ${index}`, type: 'fundamental_domain' } },
        { type: 'geometry', data: { shape: 'polygon', data: fundamentalDomainPath } },
        { type: 'style', data: { stroke: 'rgba(255, 165, 0, 0.5)', lineWidth: 0.5, fill: 'rgba(255, 165, 0, 0.1)' } },
        { type: 'transform', data: { matrix: transform } },
      ],
      children: [motifBlueprint],
    };
  })
  const getCentroid = (path: Point2D[]) => {
    return Vec2.scale(
      path.reduce((sum, p) => Vec2.add(sum, p), origin),
      1 / path.length
    );
  }
  // 添加基本单元内部元点坐标轴的指示器,这个是内部元点
  const originIndicators: GraphicBlueprint[] = transforms.map((transform, index) => {
    return {
      id: `origin-indicator-${index}`,
      properties: [
        { type: 'metadata', data: { name: `Origin ${index}`, type: 'indicator' } },
        {
          type: 'indicator', data: {
            shape: 'point',
            data: getCentroid(fundamentalDomainPath.slice(0, 3))
          }
        },
        { type: 'transform', data: { matrix: transform } },
      ]
    };
  });
  // 添加基本单元内部坐标系,u轴和v轴
  const internalAxisUIndiucators: GraphicBlueprint[] = transforms.map((transform, index) => {
    return {
      id: `internal-axis-indicator-u-${index}`,
      properties: [
        { type: 'metadata', data: { name: `Internal Axis ${index}`, type: 'indicator' } },
        { type: 'indicator', data: { shape: 'line', data: [getCentroid(fundamentalDomainPath.slice(0, 3)), { x: getCentroid(fundamentalDomainPath.slice(0, 3)).x, y: getCentroid(fundamentalDomainPath.slice(0, 3)).y + 15 }] } },
        { type: 'style', data: { stroke: 'green', lineWidth: 0.5, dash: [1, 1] } },
        { type: 'transform', data: { matrix: transform } },
      ]
    };
  });
  const internalAxisVIndiucators: GraphicBlueprint[] = transforms.map((transform, index) => {
    return {
      id: `internal-axis-indicator-v-${index}`,
      properties: [
        { type: 'metadata', data: { name: `Internal Axis ${index}`, type: 'indicator' } },
        { type: 'indicator', data: { shape: 'line', data: [getCentroid(fundamentalDomainPath.slice(0, 3)), { x: getCentroid(fundamentalDomainPath.slice(0, 3)).x + 15, y: getCentroid(fundamentalDomainPath.slice(0, 3)).y }] } },
        { type: 'style', data: { stroke: 'red', lineWidth: 0.5, dash: [1, 1] } },
        { type: 'transform', data: { matrix: transform } },
      ]
    };
  });
  indicatorNodes.push(...originIndicators);
  indicatorNodes.push(...internalAxisUIndiucators);
  indicatorNodes.push(...internalAxisVIndiucators);


  // --- 6. 组合成最终的根节点蓝图 ---
  const rootNode: GraphicBlueprint = {
    id: 'cmm-cell',
    properties: [
      { type: 'metadata', data: { name: 'CMM Cell', group: 'cmm', type: 'cell' } },
      { type: 'geometry', data: { shape: 'path', data: cellVertices } },
      { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(240, 240, 255, 0.3)' } },
      { type: 'transform', data: { matrix: Transform.createIdentity() } },
    ],
    children: [...fundamentalDomainNodes, ...indicatorNodes],
  };

  return rootNode;
} 