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
export function calculateCmmAsset(input: CmmCalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint, indicatorNodes: GraphicBlueprint[] } {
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
        // Reflection lines - 只有2个镜面反射线
        {
            id: 'ref-line-x',
            properties: [
                {
                    type: 'metadata',
                    data: {
                        name: 'Reflection Line X',
                        type: 'in_place'
                    }
                },
                {
                    type: 'indicator',
                    data: {
                        shape: 'mirror_symbol',
                        data: { axis: [origin, Vec2.add(basis1, basis2)], type: 'mirror' }
                    }
                }
            ]
        },
        {
            id: 'ref-line-y',
            properties: [
                {
                    type: 'metadata',
                    data: {
                        name: 'Reflection Line Y',
                        type: 'in_place'
                    }
                },
                {
                    type: 'indicator',
                    data: {
                        shape: 'mirror_symbol',
                        data: {
                            axis: [origin, Vec2.subtract(basis2, basis1)],
                            type: 'mirror'
                        }
                    }
                },
                {
                    type: 'transform',
                    data: {
                        matrix: Transform.createTranslation(basis1.x, basis1.y)
                    }
                }  // 添加偏移变换
            ]
        }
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

    const tilingUnitVertices = [
        Vec2.create(0, -basis1.y),
        Vec2.create(0, basis1.y),
        Vec2.create(basis1.x * 2, basis1.y),
        Vec2.create(basis1.x * 2, -basis1.y)
    ];
    const tilingUnitNode: GraphicBlueprint = {
        id: 'tiling-unit',
        properties: [
            { type: 'metadata', data: { name: 'Tiling Unit', type: 'in_place' } },
            { type: 'geometry', data: { shape: 'polygon', data: tilingUnitVertices } },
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
            { type: 'metadata', data: { name: 'Cmm Cell', group: 'cmm', type: 'tiling' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes],
    };

    return { blueprint: rootNode, tilingUnitNode, indicatorNodes };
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
export function createCmmFromUserInput(userInput: CmmUserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint, indicatorNodes: GraphicBlueprint[] } {
    const basis1 = Vec2.create(userInput.cellWidth / 2, userInput.cellHeight / 2);
    const basis2 = Vec2.create(userInput.cellWidth / 2, -userInput.cellHeight / 2);
    return calculateCmmAsset({ basis1, basis2 });
} 