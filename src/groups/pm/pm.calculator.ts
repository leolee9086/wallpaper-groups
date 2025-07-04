import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// pm群参数schema声明，支持高宽参数控制
export const pmSchema = (z: any) => ({
  width: z.number().min(10).max(500).default(120).describe('晶格宽度'),
  height: z.number().min(10).max(500).default(80).describe('晶格高度'),
  reflectionDirection: z.enum(['horizontal', 'vertical']).default('horizontal').describe('反射方向')
});

/**
 * 定义pm群计算器的输入参数。
 * 晶格必须是矩形的，即基向量需要相互正交。
 */
export interface PmCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * 用户友好输入参数，用于创建pm壁纸图案。
 */
export interface PmUserInput {
    readonly width: number;  // 晶格宽度
    readonly height: number; // 晶格高度
    readonly reflectionDirection?: 'horizontal' | 'vertical'; // 反射方向（可选，默认为horizontal）
}

// basis转换函数，风格与cm/cmm一致
export function createPmBasisFromUserInput(userInput: PmUserInput): { basis1: Point2D, basis2: Point2D } {
  const basis1 = Vec2.create(userInput.width, 0);
  const basis2 = Vec2.create(0, userInput.height);
  return { basis1, basis2 };
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the pm wallpaper group.
 * pm (p1m1) has one direction of reflection, perpendicular to one axis.
 * We assume basis1 and basis2 are orthogonal, and reflection lines are parallel to basis2.
 * @param input The orthogonal lattice vectors.
 * @returns A NodeBlueprint describing the root of the pm cell.
 */
export function calculatePmAsset(input: PmCalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
  const { basis1, basis2 } = input;
  const origin = Vec2.create(0, 0);

  // --- 1. Calculate fundamental geometry ---
  // The cell is a rectangle defined by orthogonal basis vectors.
  const cellVertices: Point2D[] = [origin, basis1, Vec2.add(basis1, basis2), basis2];
  
  // --- tilingUnitNode: 平移单元边界（正交晶格本身就是最小矩形平铺单元） ---
  const tilingUnitNode: GraphicBlueprint = {
    id: 'tiling-unit',
    properties: [
      { type: 'metadata', data: { name: 'Tiling Unit', type: 'tiling_unit' } },
      { type: 'geometry', data: { shape: 'polygon', data: cellVertices } },
      { type: 'style', data: {
        stroke: 'rgba(0, 128, 0, 0.8)',
        lineWidth: 2,
        dash: [1, 1],
        fill: 'transparent'
      }},
      { type: 'transform', data: { matrix: Transform.createIdentity() } }
    ]
  };
  
  // The fundamental domain is half of the cell, a rectangle.
  const b1_half = Vec2.scale(basis1, 0.5);
  const fundamentalDomainPath: Point2D[] = [origin, b1_half, Vec2.add(b1_half, basis2), basis2];

  // --- 2. Define symmetry operations and indicators ---
  // The reflection line passes through the middle of basis1 and is parallel to basis2.
  const reflectionLineP1 = b1_half;
  const reflectionLineP2 = Vec2.add(b1_half, basis2);
  
  const transforms = [
    Transform.createIdentity(),
    Transform.createReflectionFromLine(reflectionLineP1, reflectionLineP2)
  ];

  // There are two non-equivalent reflection lines per cell.
  const indicatorLines = [
      [origin, basis2], // Line at the start of the cell
      [basis1, Vec2.add(basis1, basis2)] // Line at the end of the cell
  ];

  const indicatorNodes: GraphicBlueprint[] = indicatorLines.map((line, i) => ({
    id: `indicator-reflection-line-${i}`,
    properties: [
      { type: 'metadata', data: { name: `Reflection Line ${i}`, type: 'indicator_reflection_line' } },
      { type: 'geometry', data: { shape: 'line', data: line } },
      { type: 'style', data: { stroke: 'rgba(0, 255, 255, 0.8)', lineWidth: 1.5, dash: [5, 5] } },
    ]
  }));
  
  // --- 3. Define the fundamental domain and its motif ---
  // Motif is centered within the rectangular fundamental domain.
  const motifPosition = Vec2.scale(
    fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
    1 / fundamentalDomainPath.length
  );
  
  const motifBlueprint: GraphicBlueprint = {
    id: 'motif',
    properties: [
      { type: 'metadata', data: { name: 'PM Motif', type: 'motif' } },
      { type: 'motif' },
      { type: 'transform', data: { matrix: Transform.createTranslation(motifPosition.x, motifPosition.y) } }
    ],
  };

  const fundamentalDomainNodes: GraphicBlueprint[] = transforms.map((transform, i) => ({
    id: `fd-${i}`,
    properties: [
      { type: 'metadata', data: { name: `Fundamental Domain ${i}`, type: 'fundamental_domain' } },
      { type: 'geometry', data: { shape: 'path', data: fundamentalDomainPath } },
      { type: 'style', data: { stroke: 'rgba(255, 165, 0, 0.7)', lineWidth: 1, dash: [4, 4], fill: 'rgba(0,0,0,0.001)' } },
      { type: 'transform', data: { matrix: transform } },
      { type: 'hoverable' },
      { type: 'displays_internal_axes_on_hover' }
    ],
    children: [motifBlueprint],
  }));

  // --- 4. Create the Root Node Blueprint (the cell) ---
  const rootNode: GraphicBlueprint = {
    id: 'pm-cell',
    properties: [
      { type: 'metadata', data: { name: 'PM Cell', group: 'pm', type: 'cell' } },
      { type: 'geometry', data: { shape: 'path', data: cellVertices } },
      { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(240, 230, 250, 0.3)' } },
      { type: 'transform', data: { matrix: Transform.createIdentity() } },
    ],
    children: [...fundamentalDomainNodes, ...indicatorNodes],
  };

  return { blueprint: rootNode, tilingUnitNode };
}

/**
 * 从用户友好参数创建pm壁纸图案。
 * @param userInput 用户友好输入参数
 * @returns pm图案的GraphicBlueprint
 */
export function createPmFromUserInput(userInput: PmUserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    // 将用户友好的宽高参数转换为正交晶格向量
    const basis1 = Vec2.create(userInput.width, 0);
    const basis2 = Vec2.create(0, userInput.height);
    
    // 调用现有的计算函数
    return calculatePmAsset({ basis1, basis2 });
} 