import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// pg群参数schema
export const pgSchema = (z: any) => ({
  width: z.number().min(10).max(500).default(150).describe('晶格宽度'),
  height: z.number().min(10).max(500).default(100).describe('晶格高度')
});

/**
 * 定义pg群计算器的输入参数。
 * 晶格必须是矩形晶格。
 */
export interface PgCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * 用户友好输入参数，用于创建pg壁纸图案。
 */
export interface PgUserInput {
    readonly width: number;  // 晶格宽度
    readonly height: number; // 晶格高度
}

/**
 * 从用户友好参数创建pg壁纸图案。
 * @param userInput 用户友好输入参数
 * @returns pg图案的GraphicBlueprint
 */
export function createPgFromUserInput(userInput: PgUserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    // 将用户友好的宽高参数转换为矩形晶格向量
    const basis1 = Vec2.create(userInput.width, 0);
    const basis2 = Vec2.create(0, userInput.height);
    
    // 调用现有的计算函数
    return calculatePgAsset({ basis1, basis2 });
}

// basis转换函数
export function createPgBasisFromUserInput(userInput: PgUserInput): { basis1: Point2D, basis2: Point2D } {
  return {
    basis1: { x: userInput.width, y: 0 },
    basis2: { x: 0, y: userInput.height }
  };
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the pg wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the pg cell.
 */
export function calculatePgAsset(input: PgCalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const { basis1, basis2 } = input;
    const origin = Vec2.create(0, 0);
    const cellVertices = [origin, basis1, Vec2.add(basis1, basis2), basis2];

    // --- tilingUnitNode: 矩形平铺单元（矩形晶格本身就是最小矩形平铺单元） ---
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

    // Glide reflection for the pg group.
    // This transformation maps a point (x, y) to (x + a/2, b - y).
    // It can be constructed by composing a reflection across the x-axis with a translation.
    const reflectionX = Transform.createReflection(basis1);
    const translation = Transform.createTranslation(basis1.x / 2, basis2.y);
    const glideReflection = Transform.multiply(translation, reflectionX);

    const transforms = [Transform.createIdentity(), glideReflection];

    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for glide reflection lines
    ];
    
    // The fundamental domain covers the bottom half of the cell.
    const fundamentalDomainPath = [origin,Vec2.scale( basis1, 0.5), Vec2.add(Vec2.scale( basis1, 0.5), basis2), basis2];

    const motifPosition = Vec2.add(Vec2.scale(basis1, 0.25), Vec2.scale(basis2, 0.5));

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'Pg Motif', type: 'motif' } },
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

    const rootNode: GraphicBlueprint = {
        id: 'pg-cell',
        properties: [
            { type: 'metadata', data: { name: 'Pg Cell', group: 'pg', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return { blueprint: rootNode, tilingUnitNode };
} 