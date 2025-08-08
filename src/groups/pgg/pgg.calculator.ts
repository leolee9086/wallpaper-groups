import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// pgg群参数schema
export const pggSchema = (z: any) => ({
  width: z.number().min(10).max(500).default(150).describe('晶格宽度'),
  height: z.number().min(10).max(500).default(100).describe('晶格高度')
});

/**
 * Defines the input parameters for the pgg group calculator.
 * The lattice must be rectangular.
 */
export interface PggCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * 用户友好输入参数，用于创建pgg壁纸图案。
 */
export interface PggUserInput {
    readonly width: number;  // 晶格宽度
    readonly height: number; // 晶格高度
}

/**
 * 从用户友好参数创建pgg壁纸图案。
 * @param userInput 用户友好输入参数
 * @returns pgg图案的GraphicBlueprint
 */
export function createPggFromUserInput(userInput: PggUserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    // 将用户友好的宽高参数转换为矩形晶格向量
    const basis1 = Vec2.create(userInput.width, 0);
    const basis2 = Vec2.create(0, userInput.height);
    
    // 调用现有的计算函数
    return calculatePggAsset({ basis1, basis2 });
}

// basis转换函数
export function createPggBasisFromUserInput(userInput: PggUserInput): { basis1: Point2D, basis2: Point2D } {
  return {
    basis1: { x: userInput.width, y: 0 },
    basis2: { x: 0, y: userInput.height }
  };
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the pgg wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the pgg cell.
 */
export function calculatePggAsset(input: PggCalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const { basis1, basis2 } = input;
    const origin = Vec2.create(0, 0);
    const b1_half = Vec2.scale(basis1, 0.5);
    const b2_half = Vec2.scale(basis2, 0.5);
    // const center = Vec2.add(b1_half, b2_half); // 未使用，保留注释以便后续指示器实现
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

    // The four transformations that map the fundamental domain to the four quadrants of the cell.
    // This set is chosen to tile the primitive cell [0,a]x[0,b] correctly.
    // Origin is at a 2-fold rotation center.

    // 1. Identity
    const id = Transform.createIdentity();

    // 2. Glide reflection across an axis at y=b/4, with glide vector (a/2, 0).
    // This maps the FD to the bottom-right quadrant.
    const glide_x = Transform.multiply(
        Transform.createTranslation(b1_half.x, b2_half.y),
        Transform.createReflection(basis1) // reflection across x-axis
    );

    // 3. Glide reflection across an axis at x=a/4, with glide vector (0, b/2).
    // This maps the FD to the top-left quadrant.
    const glide_y = Transform.multiply(
        Transform.createTranslation(b1_half.x, b2_half.y),
        Transform.createReflection(basis2) // reflection across y-axis
    );

    // 4. 180-degree rotation around the origin, followed by a full lattice translation.
    // This maps the FD to the top-right quadrant.
    const rotation = Transform.multiply(
        Transform.createTranslation(basis1.x, basis2.y),
        Transform.createRotationAround(origin, Math.PI)
    );

    const transforms = [id, glide_x, glide_y, rotation];
    
    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for 2-fold centers and glide reflection lines
    ];

    const fundamentalDomainPath = [origin, b1_half, Vec2.add(b1_half, b2_half), b2_half];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
        1 / fundamentalDomainPath.length
    );
    
    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'Pgg Motif', type: 'motif' } },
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

    const rootNode: GraphicBlueprint = {
        id: 'pgg-cell',
        properties: [
            { type: 'metadata', data: { name: 'Pgg Cell', group: 'pgg', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return { blueprint: rootNode, tilingUnitNode };
} 