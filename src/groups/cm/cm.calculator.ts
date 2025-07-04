import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// cm群的参数schema声明,设计为默认使用zod校验
/**
 * @param z zod
 * @returns zod schema
 */
export const cmSchema = (z: any) => ({
    cellWidth: z.number().min(10).max(500).default(120).describe('晶格宽度'),
    cellHeight: z.number().min(10).max(500).default(80).describe('晶格高度'),
    mirrorDirection: z.enum(['horizontal', 'vertical']).default('horizontal').describe('镜像方向')
});

/**
 * Defines the input parameters for the cm group calculator.
 * The lattice must be centered rectangular.
 */
export interface CmCalculatorInput {
    readonly basis1: Point2D;
    readonly basis2: Point2D;
}

/**
 * User-friendly input parameters for creating cm wallpaper patterns.
 */
export interface CmUserInput {
    readonly cellWidth: number;
    readonly cellHeight: number;
    readonly mirrorDirection: 'horizontal' | 'vertical' | number;
    readonly motifPosition?: Point2D;
}

/**
 * Creates a cm wallpaper pattern from user-friendly parameters.
 * @param userInput User-friendly input parameters
 * @returns A GraphicBlueprint for the cm pattern
 */
export function createCmFromUserInput(userInput: CmUserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    // 将用户友好的参数转换为晶格向量
    const basis1 = Vec2.create(userInput.cellWidth / 2, userInput.cellHeight / 2);
    const basis2 = Vec2.create(userInput.cellWidth / 2, -userInput.cellHeight / 2);

    // 调用现有的计算函数
    return calculateCmAsset({ basis1, basis2 });
}
export function createCmBasisFromUserInput(userInput: CmUserInput): { basis1: Point2D, basis2: Point2D } {
    const basis1 = Vec2.create(userInput.cellWidth / 2, userInput.cellHeight / 2);
    const basis2 = Vec2.create(userInput.cellWidth / 2, -userInput.cellHeight / 2);
    return { basis1, basis2 };
}
/**
 * Calculates the NodeBlueprint for a single tileable unit of the cm wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the cm cell.
 */
export function calculateCmAsset(input: CmCalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const { basis1, basis2 } = input;
    const origin = Vec2.create(0, 0);
    const cellVertices = [origin, basis1, Vec2.add(basis1, basis2), basis2];
    const tilingUnitVertices = [
        origin,
        Vec2.create(basis1.x*2, 0),
        Vec2.create(basis1.x*2, basis1.y*2),
        Vec2.create(0, basis1.y*2)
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

    const reflection = Transform.createReflection(Vec2.create(0, 1)); // Reflection across a line parallel to basis2

    const transforms = [Transform.createIdentity(), reflection];

    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for reflection lines
    ];
    
    const fundamentalDomainPath = [origin, basis1, basis2];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
        1 / fundamentalDomainPath.length
    );

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'Cm Motif', type: 'motif' } },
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

    // 创建平铺单元显示节点
    const tilingUnitNode: GraphicBlueprint = {
        id: 'tiling-unit',
        properties: [
            { type: 'metadata', data: { name: 'Tiling Unit', type: 'tiling_unit' } },
            { type: 'geometry', data: { shape: 'polygon', data: centeredVertices } },
            { type: 'style', data: { 
                stroke: 'rgba(0, 128, 0, 0.8)', 
                lineWidth: 2, 
                dash: [1, 1], 
                fill: 'transparent' 
            }},
            { type: 'transform', data: { matrix: Transform.createIdentity() } }
        ]
    };
    

    const rootNode: GraphicBlueprint = {
        id: 'cm-cell',
        properties: [
            { 
                type: 'metadata', 
                data: { 
                    name: 'Cm Cell', 
                    group: 'cm', 
                    type: 'cell',
                    // 添加平铺信息到metadata
                    lattice: {
                        basis1: basis1,
                        basis2: basis2
                    },
                    tiling: {
                        primitiveCell: cellVertices,
                        tilingUnit: tilingUnitVertices,
                        uvBasis1: basis1,  // 对于cm群，UV向量就是晶格向量
                        uvBasis2: basis2
                    }
                } 
            },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return { blueprint: rootNode, tilingUnitNode };
} 