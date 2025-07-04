import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// p4g群参数schema
export const p4gSchema = (z: any) => ({
  edgeLength: z.number().min(10).max(300).default(100).describe('正方形边长')
});

/**
 * 定义p4g群计算器的输入参数。
 * 晶格必须是正方晶格。
 */
export interface P4gCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * 用户友好输入参数，用于创建p4g壁纸图案。
 */
export interface P4gUserInput {
    readonly edgeLength: number; // 正方形边长
}

/**
 * 从用户友好参数创建p4g壁纸图案。
 * @param userInput 用户友好输入参数
 * @returns p4g图案的GraphicBlueprint
 */
export function createP4gFromUserInput(userInput: P4gUserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    // 将用户友好的边长参数转换为正方晶格向量
    const basis1 = Vec2.create(userInput.edgeLength, 0);
    const basis2 = Vec2.create(0, userInput.edgeLength);
    
    // 调用现有的计算函数
    return calculateP4gAsset({ basis1, basis2 });
}

// basis转换函数
export function createP4gBasisFromUserInput(userInput: P4gUserInput): { basis1: Point2D, basis2: Point2D } {
  return {
    basis1: { x: userInput.edgeLength, y: 0 },
    basis2: { x: 0, y: userInput.edgeLength }
  };
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the p4g wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the p4g cell.
 */
export function calculateP4gAsset(input: P4gCalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const { basis1, basis2 } = input;
    const origin = Vec2.create(0, 0);
    const b1_half = Vec2.scale(basis1, 0.5);
    const b2_half = Vec2.scale(basis2, 0.5);
    const cellVertices = [
        Vec2.subtract(b2_half, b1_half),
        Vec2.add(b1_half, b2_half),
        Vec2.subtract(b1_half, b2_half),
        Vec2.scale(Vec2.add(b1_half, b2_half), -1),
    ];

    // --- tilingUnitNode: 矩形平铺单元（正方晶格本身就是最小矩形平铺单元） ---
    const tilingUnitVertices =cellVertices;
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

    const rotations = Array.from({ length: 4 }, (_, i) => Transform.createRotationAround(origin, i * Math.PI / 2));
    
    // For p4g, the glide reflection axis is NOT through the origin.
    // A standard choice is reflection across y=b/4 followed by a glide of a/2.
    const reflectWithOffset = Transform.multiply(
        Transform.createTranslation(0, b2_half.y / 2),
        Transform.multiply(
            Transform.createReflection(basis1), // reflect across x-axis
            Transform.createTranslation(0, -b2_half.y / 2)
        )
    );
    const glideReflection = Transform.multiply(
        Transform.createTranslation(b1_half.x, 0), // Glide by a/2
        reflectWithOffset
    );

    const transforms = rotations.flatMap(r => [r, Transform.multiply(glideReflection, r)]);

    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for 4-fold, 2-fold centers and glide-reflection lines
    ];
    
    const fundamentalDomainPath = [origin, b1_half, b2_half];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
        1 / fundamentalDomainPath.length
    );

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'P4g Motif', type: 'motif' } },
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
        id: 'p4g-cell',
        properties: [
            { type: 'metadata', data: { name: 'P4g Cell', group: 'p4g', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return { blueprint: rootNode, tilingUnitNode };
} 