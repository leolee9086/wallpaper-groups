import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// pmm群参数schema
export const pmmSchema = (z: any) => ({
  width: z.number().min(10).max(500).default(150).describe('晶格宽度'),
  height: z.number().min(10).max(500).default(100).describe('晶格高度')
});

/**
 * Defines the input parameters for the pmm group calculator.
 * The lattice must be rectangular.
 */
export interface PmmCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * 用户友好输入参数，用于创建pmm壁纸图案。
 */
export interface PmmUserInput {
    readonly width: number;  // 晶格宽度
    readonly height: number; // 晶格高度
}

/**
 * 从用户友好参数创建pmm壁纸图案。
 * @param userInput 用户友好输入参数
 * @returns pmm图案的GraphicBlueprint
 */
export function createPmmFromUserInput(userInput: PmmUserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    // 将用户友好的宽高参数转换为矩形晶格向量
    const basis1 = Vec2.create(userInput.width, 0);
    const basis2 = Vec2.create(0, userInput.height);
    
    // 调用现有的计算函数
    return calculatePmmAsset({ basis1, basis2 });
}

// basis转换函数
export function createPmmBasisFromUserInput(userInput: PmmUserInput): { basis1: Point2D, basis2: Point2D } {
  return {
    basis1: { x: userInput.width, y: 0 },
    basis2: { x: 0, y: userInput.height }
  };
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the pmm wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the pmm cell.
 */
export function calculatePmmAsset(input: PmmCalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const { basis1, basis2 } = input;
    const center = Vec2.create(0, 0);
    const b1_half = Vec2.scale(basis1, 0.5);
    const b2_half = Vec2.scale(basis2, 0.5);
    const cellVertices = [center, basis1, Vec2.add(basis1, basis2), basis2];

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

    const reflection_x = Transform.createReflection(basis1); // reflection across x-axis
    const reflection_y = Transform.createReflection(basis2); // reflection across y-axis
    const rot_180 = Transform.createRotationAround(center, Math.PI);

    const transforms = [Transform.createIdentity(), reflection_x, reflection_y, rot_180];
    
    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for 2-fold centers and reflection lines
    ];

    const fundamentalDomainPath = [center, b1_half, Vec2.add(b1_half, b2_half), b2_half];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), center),
        1 / fundamentalDomainPath.length
    );
    
    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'Pmm Motif', type: 'motif' } },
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
        id: 'pmm-cell',
        properties: [
            { type: 'metadata', data: { name: 'Pmm Cell', group: 'pmm', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return { blueprint: rootNode, tilingUnitNode };
}