import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

/**
 * Defines the input parameters for the cmm group calculator.
 * The lattice must be centered rectangular.
 */
export interface CmmCalculatorInput {
    readonly basis1: Point2D;
    readonly basis2: Point2D;
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the cmm wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the cmm cell.
 */
export function calculateCmmAsset(input: CmmCalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const { basis1, basis2 } = input;
    const origin = Vec2.create(0, 0);
    const b1_half = Vec2.scale(basis1, 0.5);
    const b2_half = Vec2.scale(basis2, 0.5);
    const cellCenter = Vec2.add(b1_half, b2_half);
    const cellVertices = [origin, basis1, Vec2.add(basis1, basis2), basis2];

    const reflection_x = Transform.createReflection(Vec2.create(1, 0)); // Reflection across Y axis
    const reflection_y = Transform.createReflection(Vec2.create(0, 1)); // Reflection across X axis

    // The 8 symmetry operations for the cmm group
    const transforms = [
        Transform.createIdentity(),
        reflection_x,
        reflection_y,
        Transform.multiply(reflection_x, reflection_y),
    ];

    const indicatorNodes: GraphicBlueprint[] = [
        // 2-fold rotation centers
        { id: 'rot-center-origin', properties: [{ type: 'indicator', data: { shape: 'rotation_label', data: { position: origin, startAngle: 0, endAngle: 180 } } }] },
        { id: 'rot-center-b1_half', properties: [{ type: 'indicator', data: { shape: 'rotation_label', data: { position: b1_half, startAngle: 0, endAngle: 180 } } }] },
        { id: 'rot-center-b2_half', properties: [{ type: 'indicator', data: { shape: 'rotation_label', data: { position: b2_half, startAngle: 0, endAngle: 180 } } }] },
        { id: 'rot-center-center', properties: [{ type: 'indicator', data: { shape: 'rotation_label', data: { position: cellCenter, startAngle: 0, endAngle: 180 } } }] },
        // Reflection lines
        { id: 'ref-line-x', properties: [{ type: 'indicator', data: { shape: 'line', data: { path: [origin, basis2], style: 'reflection' } } }] },
        { id: 'ref-line-y', properties: [{ type: 'indicator', data: { shape: 'line', data: { path: [origin, basis1], style: 'reflection' } } }] },
        { id: 'ref-line-x-half', properties: [{ type: 'indicator', data: { shape: 'line', data: { path: [b1_half, Vec2.add(b1_half, basis2)], style: 'reflection' } } }] },
        { id: 'ref-line-y-half', properties: [{ type: 'indicator', data: { shape: 'line', data: { path: [b2_half, Vec2.add(b2_half, basis1)], style: 'reflection' } } }] },
        // Glide reflection lines
        { id: 'glide-line-x-quarter', properties: [{ type: 'indicator', data: { shape: 'line', data: { path: [Vec2.scale(basis1, 0.25), Vec2.add(Vec2.scale(basis1, 0.25), basis2)], style: 'glide' } } }] },
        { id: 'glide-line-y-quarter', properties: [{ type: 'indicator', data: { shape: 'line', data: { path: [Vec2.scale(basis2, 0.25), Vec2.add(Vec2.scale(basis2, 0.25), basis1)], style: 'glide' } } }] },
        { id: 'glide-line-x-3quarters', properties: [{ type: 'indicator', data: { shape: 'line', data: { path: [Vec2.scale(basis1, 0.75), Vec2.add(Vec2.scale(basis1, 0.75), basis2)], style: 'glide' } } }] },
        { id: 'glide-line-y-3quarters', properties: [{ type: 'indicator', data: { shape: 'line', data: { path: [Vec2.scale(basis2, 0.75), Vec2.add(Vec2.scale(basis2, 0.75), basis1)], style: 'glide' } } }] }
    ];

    // The fundamental domain for cmm is a right triangle with vertices at (0,0), (a/2,0), and (0,b/2)
    const fundamentalDomainPath = [origin, basis1, cellCenter];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
        1 / fundamentalDomainPath.length
    );

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'Cmm Motif', type: 'motif' } },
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

    // 最小矩形平铺单元（以原点和basis1*2, basis2*2为顶点的矩形）
    const tilingUnitVertices = [
        origin,
        Vec2.create(basis1.x * 2, 0),
        Vec2.create(basis1.x * 2, basis1.y * 2),
        Vec2.create(0, basis1.y * 2)
    ];
    // 计算中心点
    const xs = tilingUnitVertices.map(p => p.x);
    const ys = tilingUnitVertices.map(p => p.y);
    const center = Vec2.create(
        (Math.max(...xs) + Math.min(...xs)) / 2,
        (Math.max(...ys) + Math.min(...ys)) / 2
    );
    // 平移所有点，使主格中心为原点
    const centeredVertices = tilingUnitVertices.map(p => Vec2.subtract(p, center));
    const tilingUnitNode: GraphicBlueprint = {
        id: 'tiling-unit',
        properties: [
            { type: 'metadata', data: { name: 'Tiling Unit', type: 'tiling_unit' } },
            { type: 'geometry', data: { shape: 'polygon', data: centeredVertices } },
            {
                type: 'style', data: {
                    stroke: 'rgba(0, 128, 0, 0.8)',
                    lineWidth: 2,
                    dash: [1, 1],
                    fill: 'transparent'
                }
            },
            { type: 'transform', data: { matrix: Transform.createIdentity() } }
        ]
    };

    const rootNode: GraphicBlueprint = {
        id: 'cmm-cell',
        properties: [
            { type: 'metadata', data: { name: 'Cmm Cell', group: 'cmm', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return { blueprint: rootNode, tilingUnitNode };
}

// 用户友好输入接口
export interface CmmUserInput {
    readonly cellWidth: number;
    readonly cellHeight: number;
}

// cmm群参数schema
export const cmmSchema = (z: any) => ({
    cellWidth: z.number().min(10).max(500).default(120).describe('晶格宽度'),
    cellHeight: z.number().min(10).max(500).default(80).describe('晶格高度')
});

// basis转换函数
export function createCmmBasisFromUserInput(userInput: CmmUserInput): { basis1: Point2D, basis2: Point2D } {
    const basis1 = Vec2.create(userInput.cellWidth / 2, userInput.cellHeight / 2);
    const basis2 = Vec2.create(userInput.cellWidth / 2, -userInput.cellHeight / 2);
    return { basis1, basis2 };
}

// 用户友好输入转为标准输入
export function createCmmFromUserInput(userInput: CmmUserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const basis1 = Vec2.create(userInput.cellWidth / 2, userInput.cellHeight / 2);
    const basis2 = Vec2.create(userInput.cellWidth / 2, -userInput.cellHeight / 2);
    return calculateCmmAsset({ basis1, basis2 });
} 