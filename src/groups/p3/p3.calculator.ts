import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// p3群参数schema
export const p3Schema = (z: any) => ({
  edgeLength: z.number().min(10).max(300).default(100).describe('六角格边长')
});

/**
 * 定义p3群计算器的输入参数。
 * 晶格必须是六角晶格。
 */
export interface P3CalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the p3 wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the p3 cell.
 */
export function calculateP3Asset(input: P3CalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const { basis1, basis2 } = input;
    // --- 1. Calculate fundamental geometry ---
    const v_p = Vec2.scale(Vec2.add(basis1, basis2), 1/3);
    const v_q = Vec2.scale(Vec2.subtract(Vec2.scale(basis1, 2), basis2), 1/3);
    const v_r = Vec2.scale(Vec2.subtract(basis1, Vec2.scale(basis2, 2)), 1/3);
    const cellVertices = [v_q, v_p, Vec2.scale(v_r, -1), Vec2.scale(v_q, -1), Vec2.scale(v_p, -1), v_r];
    const center = Vec2.create(0, 0);

    // --- tilingUnitNode: 正交平铺矩形单元 ---
    // 顶点为 basis2, basis1+basis2, -basis2, basis1-basis2
    const tilingUnitVertices = [
        basis2,
        Vec2.add(Vec2.scale(basis1, -1), basis2),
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

    // --- 2. Calculate symmetry transformations ---
    const transforms = Array.from({ length: 3 }, (_, i) => Transform.createRotationAround(center, i * 2 * Math.PI / 3));

    // --- 3. Define Indicator nodes ---
    const indicatorNodes: GraphicBlueprint[] = [
        {
            id: 'indicator-rotation-center',
            properties: [
                { type: 'metadata', data: { name: '3-fold Rotation Center', type: 'indicator' } },
                { type: 'indicator', data: { shape: 'rotation_label', data: { position: center, startAngle: 0, endAngle: 120 } } },
                { type: 'style', data: { fill: 'purple' } },
            ]
        }
    ];

    // --- 4. Define the fundamental domain and its motif ---
    const fundamentalDomainPath = [center, cellVertices[0], cellVertices[1],cellVertices[2]];
    
    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), center),
        1 / fundamentalDomainPath.length
    );

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'P3 Motif', type: 'motif' } },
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

    // --- 5. Create the Root Node Blueprint (the cell) ---
    const rootNode: GraphicBlueprint = {
        id: 'p3-cell',
        properties: [
            { type: 'metadata', data: { name: 'P3 Cell', group: 'p3', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return { blueprint: rootNode, tilingUnitNode };
}

// 用户友好输入接口
export interface P3UserInput {
    edgeLength: number; // 六角形的边长
}

// 用户友好输入转为标准输入
export function createP3FromUserInput(userInput: P3UserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const a = userInput.edgeLength;
    const basis1 = { x: a, y: 0 };
    const basis2 = { x: a / 2, y: a * Math.sqrt(3) / 2 };
    return calculateP3Asset({ basis1, basis2 });
}

// basis转换函数
export function createP3BasisFromUserInput(userInput: P3UserInput): { basis1: Point2D, basis2: Point2D } {
  const a = userInput.edgeLength;
  return {
    basis1: { x: a, y: 0 },
    basis2: { x: a / 2, y: a * Math.sqrt(3) / 2 }
  };
} 