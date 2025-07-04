import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// p4群参数schema
export const p4Schema = (z: any) => ({
  edgeLength: z.number().min(10).max(300).default(100).describe('正方形边长')
});

/**
 * 定义p4群计算器的输入参数。
 * 晶格必须是正方晶格（基向量等长且垂直）。
 */
export interface P4CalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * 用户友好输入参数，用于创建p4壁纸图案。
 */
export interface P4UserInput {
    readonly edgeLength: number; // 正方形边长
}

/**
 * 从用户友好参数创建p4壁纸图案。
 * @param userInput 用户友好输入参数
 * @returns p4图案的GraphicBlueprint
 */
export function createP4FromUserInput(userInput: P4UserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    // 将用户友好的边长参数转换为正方晶格向量
    const basis1 = Vec2.create(userInput.edgeLength, 0);
    const basis2 = Vec2.create(0, userInput.edgeLength);
    
    // 调用现有的计算函数
    return calculateP4Asset({ basis1, basis2 });
}

// basis转换函数
export function createP4BasisFromUserInput(userInput: P4UserInput): { basis1: Point2D, basis2: Point2D } {
  return {
    basis1: { x: userInput.edgeLength, y: 0 },
    basis2: { x: 0, y: userInput.edgeLength }
  };
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the p4 wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the p4 cell.
 */
export function calculateP4Asset(input: P4CalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const { basis1, basis2 } = input;
    // --- 1. Calculate fundamental geometry ---
    const origin = Vec2.create(0, 0);
    const b1_half = Vec2.scale(basis1, 0.5);
    const b2_half = Vec2.scale(basis2, 0.5);
    const center = Vec2.add(b1_half, b2_half);
    const cellVertices = [
        Vec2.subtract(b2_half, b1_half), // top-left
        Vec2.add(b1_half, b2_half),      // top-right
        Vec2.subtract(b1_half, b2_half), // bottom-right
        Vec2.scale(Vec2.add(b1_half, b2_half), -1), // bottom-left
    ];

    // --- tilingUnitNode: 矩形平铺单元（正方晶格本身就是最小矩形平铺单元） ---
    const tilingUnitVertices = cellVertices;
    const tilingUnitNode: GraphicBlueprint = {
        id: 'tiling-unit',
        properties: [
            { type: 'metadata', data: { name: 'Tiling Unit', type: 'tiling_unit' } },
            { type: 'geometry', data: { shape: 'polygon', data: tilingUnitVertices } },
            { type: 'style', data: {
                stroke: 'rgba(0, 128, 0, 0.8)',
                lineWidth: 2,
                dash: [1, 1],
                fill: 'transparent'
            }},
            { type: 'transform', data: { matrix: Transform.createIdentity() } }
        ]
    };

    // --- 2. Calculate symmetry transformations ---
    const transforms = Array.from({ length: 4 }, (_, i) => Transform.createRotationAround(center, i * Math.PI / 2));

  

    // --- 4. Define the fundamental domain and its motif ---
    const fundamentalDomainPath = [origin, b1_half,center, b2_half];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
        1 / fundamentalDomainPath.length
    );

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'P4 Motif', type: 'motif' } },
            { type: 'motif' },
            { type: 'transform', data: { matrix: Transform.createTranslation(motifPosition.x, motifPosition.y) } }
        ],
    };

    const fundamentalDomainNodes: GraphicBlueprint[] = transforms.map((transform, i) => ({
        id: `fd-${i}`,
        properties: [
            { type: 'metadata', data: { name: `Fundamental Domain ${i}`, type: 'fundamental_domain' } },
            { type: 'geometry', data: { shape: 'polygon', data: fundamentalDomainPath } },
            { type: 'style', data: { stroke: 'rgba(255, 165, 0, 0.7)', lineWidth: 1, dash: [4, 4], fill: 'rgba(0,0,0,0.001)' } },
            { type: 'transform', data: { matrix: transform } },
            { type: 'hoverable' },
            { type: 'displays_internal_axes_on_hover' }
        ],
        children: [motifBlueprint],
    }));

    // --- 5. Create the Root Node Blueprint (the cell) ---
    const rootNode: GraphicBlueprint = {
        id: 'p4-cell',
        properties: [
            { type: 'metadata', data: { name: 'P4 Cell', group: 'p4', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes],
    };

    return { blueprint: rootNode, tilingUnitNode };
} 