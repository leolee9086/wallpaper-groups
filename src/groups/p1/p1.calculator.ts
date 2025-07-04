import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// p1群参数schema
export const p1Schema = (z: any) => ({
  cellWidth: z.number().min(10).max(300).default(100).describe('晶格宽度'),
  cellHeight: z.number().min(10).max(300).default(100).describe('晶格高度'),
  offset: z.number().min(-100).max(100).default(20).describe('x方向偏移')
});

/**
 * 定义p1群计算器的输入参数。
 * 这里的晶格是斜晶格(Oblique)，我们假定basis1是水平方向单位向量,简化传入参数
 */
export interface P1CalculatorInput {
    readonly basis1: Point2D;
    readonly basis2: Point2D;
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the p1 wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the p1 cell.
 */
export function calculateP1Asset(input: P1CalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode?: GraphicBlueprint } {
    // 固定basis1
    const { basis1, basis2 } = input;
    console.log('basis1', basis1);
    console.log('basis2', basis2);
    // --- 1. Calculate fundamental geometry ---
    const origin = Vec2.create(0, 0);
    const cellVertices: Point2D[] = [
        origin,
        basis1,
        Vec2.add(basis1, basis2),
        basis2
    ];

    // --- 2. Define Indicator nodes (none for p1) ---
    const indicatorNodes: GraphicBlueprint[] = [];

    // --- 3. Define the fundamental domain and its motif ---
    // For p1, the fundamental domain is the entire cell.
    const fundamentalDomainPath = cellVertices;

    // Position the motif at the center of the domain, as per design.
    const motifPosition = Vec2.scale(Vec2.add(basis1, basis2), 1 / 2);

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'P1 Motif', type: 'motif' } },
            { type: 'motif' },
            { type: 'transform', data: { matrix: Transform.createTranslation(motifPosition.x, motifPosition.y) } }
        ],
    };

    const fundamentalDomainNode: GraphicBlueprint = {
        id: 'fd-0',
        properties: [
            { type: 'metadata', data: { name: 'Fundamental Domain', type: 'fundamental_domain' } },
            { type: 'geometry', data: { shape: 'path', data: fundamentalDomainPath } },
            { type: 'style', data: { stroke: 'transparent', fill: 'rgba(0,0,0,0.001)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
            { type: 'hoverable' },
            { type: 'displays_internal_axes_on_hover' }
        ],
        children: [motifBlueprint]
    };

    // --- 4. Create the Root Node Blueprint (the cell) ---
    const rootNode: GraphicBlueprint = {
        id: 'p1-cell',
        properties: [
            { type: 'metadata', data: { name: 'P1 Cell', group: 'p1', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [fundamentalDomainNode, ...indicatorNodes],
    };
    let tilingUnitNode: GraphicBlueprint | undefined = undefined;

    try {
        // --- 5. 判断是否为正交矩形格，生成矩形平铺单元 ---
        // basis1平行x轴，basis2平行y轴，且正交
        const isOrthogonal = Math.abs(basis1.x * basis2.x + basis1.y * basis2.y) < 1e-6;
        const isAxisAligned = (basis1.y === 0 && basis2.x === 0);
        if (isOrthogonal && isAxisAligned) {
            const tilingUnitVertices = [
                origin,
                { x: basis1.x, y: 0 },
                { x: basis1.x, y: basis2.y },
                { x: 0, y: basis2.y }
            ];
            tilingUnitNode = {
                id: 'tiling-unit',
                properties: [
                    { type: 'metadata', data: { name: 'Tiling Unit', type: 'tiling_unit' } },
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
        }
    } catch (e) {
        console.error(e);
    }

    return { blueprint: rootNode, tilingUnitNode };
}

// 用户友好输入接口
export interface P1UserInput {
    cellWidth: number;   // basis1长度
    cellHeight: number;  // basis2长度
    offset: number;      // basis2在x方向的偏移
}

// 用户友好输入转为标准输入
export function createP1FromUserInput(userInput: P1UserInput): { blueprint: GraphicBlueprint, tilingUnitNode?: GraphicBlueprint } {
    const basis1 = { x: userInput.cellWidth, y: 0 };
    const basis2 = { x: userInput.offset, y: userInput.cellHeight };
    return calculateP1Asset({ basis1, basis2 });
}

// basis转换函数
export function createP1BasisFromUserInput(userInput: P1UserInput): { basis1: Point2D, basis2: Point2D } {
  return {
    basis1: { x: userInput.cellWidth, y: 0 },
    basis2: { x: userInput.offset, y: userInput.cellHeight }
  };
} 