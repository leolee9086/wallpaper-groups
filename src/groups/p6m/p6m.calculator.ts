import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// p6m群参数schema
export const p6mSchema = (z: any) => ({
  edgeLength: z.number().min(10).max(300).default(100).describe('六角格边长')
});

/**
 * 定义p6m群计算器的输入参数。
 * 晶格必须是六角晶格。
 */
export interface P6mCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * 用户友好输入接口
 */
export interface P6mUserInput {
    edgeLength: number; // 六角形的边长
}

/**
 * 用户友好输入转为标准输入
 */
export function createP6mFromUserInput(userInput: P6mUserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const a = userInput.edgeLength;
    const basis1 = { x: a, y: 0 };
    const basis2 = { x: a / 2, y: a * Math.sqrt(3) / 2 };
    return calculateP6mAsset({ basis1, basis2 });
}

// basis转换函数
export function createP6mBasisFromUserInput(userInput: P6mUserInput): { basis1: Point2D, basis2: Point2D } {
  const a = userInput.edgeLength;
  return {
    basis1: { x: a, y: 0 },
    basis2: { x: a / 2, y: a * Math.sqrt(3) / 2 }
  };
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the p6m wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the p6m cell.
 */
export function calculateP6mAsset(input: P6mCalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const { basis1, basis2 } = input;
    const v_p = Vec2.scale(Vec2.add(basis1, basis2), 1/3);
    const v_q = Vec2.scale(Vec2.subtract(Vec2.scale(basis1, 2), basis2), 1/3);
    const v_r = Vec2.scale(Vec2.subtract(basis1, Vec2.scale(basis2, 2)), 1/3);
    const cellVertices = [v_q, v_p, Vec2.scale(v_r, -1), Vec2.scale(v_q, -1), Vec2.scale(v_p, -1), v_r];
    const origin = Vec2.create(0, 0);

    // --- tilingUnitNode: 正交平铺矩形单元 ---
    const tilingUnitVertices = [
        basis2,
        Vec2.subtract(basis2, basis1),
        Vec2.scale(basis2, -1),
        Vec2.add(basis1, Vec2.scale(basis2, -1))
    ];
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

    const rotations = Array.from({ length: 6 }, (_, i) => Transform.createRotationAround(origin, i * Math.PI / 3));
    const reflection = Transform.createReflection(basis1);
    const transforms = rotations.flatMap(r => [r, Transform.multiply(reflection, r)]);

    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for 6, 3, 2-fold centers and reflection lines
    ];
    
    // The fundamental domain for p6m is a 30-60-90 triangle.
    // Its vertices are at a 6-fold, a 3-fold, and a 2-fold rotation center.
    const point2Fold = Vec2.scale(basis1, 0.5); // A 2-fold center on the x-axis
    const point3Fold = v_p; // A 3-fold center
    const fundamentalDomainPath = [origin, point2Fold, point3Fold];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
        1 / fundamentalDomainPath.length
    );

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'P6m Motif', type: 'motif' } },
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
        id: 'p6m-cell',
        properties: [
            { type: 'metadata', data: { name: 'P6m Cell', group: 'p6m', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return { blueprint: rootNode, tilingUnitNode };
} 