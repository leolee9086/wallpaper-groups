import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// p3m1群参数schema
export const p3m1Schema = (z: any) => ({
  edgeLength: z.number().min(10).max(300).default(100).describe('六角格边长')
});

/**
 * 定义P3M1群计算器的输入参数。
 * 晶格必须是六角晶格。
 */
export interface P3M1CalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

// 用户友好输入接口
export interface P3m1UserInput {
    edgeLength: number; // 六角形的边长
}

// 用户友好输入转为标准输入
export function createP3m1FromUserInput(userInput: P3m1UserInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const a = userInput.edgeLength;
    const basis1 = { x: a, y: 0 };
    const basis2 = { x: a / 2, y: a * Math.sqrt(3) / 2 };
    return calculateP3m1Asset({ basis1, basis2 });
}

// basis转换函数
export function createP3m1BasisFromUserInput(userInput: P3m1UserInput): { basis1: Point2D, basis2: Point2D } {
  const a = userInput.edgeLength;
  return {
    basis1: { x: a, y: 0 },
    basis2: { x: a / 2, y: a * Math.sqrt(3) / 2 }
  };
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the P3M1 wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the P3M1 cell.
 */
export function calculateP3m1Asset(input: P3M1CalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode: GraphicBlueprint } {
    const { basis1, basis2 } = input;
    // --- 1. Calculate fundamental geometry ---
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

    // --- 2. Calculate symmetry transformations ---
    // p3m1's point group is D3, which has 6 elements.
    // We generate them from one rotation and one reflection to ensure consistency.
    const rotations = [
        Transform.createIdentity(),
        Transform.createRotationAround(origin, 2 * Math.PI / 3),
        Transform.createRotationAround(origin, 4 * Math.PI / 3)
    ];
    const reflection = Transform.createReflection(v_p);
    const transforms = rotations.flatMap(r => [r, Transform.multiply(reflection, r)]);

    // --- 3. Define Indicator nodes ---
    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for 3-fold centers and reflection lines
    ];

    // --- 4. Define the fundamental domain and its motif ---
    // The fundamental domain for p3m1 is an asymmetric triangle whose area
    // is 1/6 of the cell. Its vertices are at the intersection of reflection lines (origin),
    // a 2-fold rotation center on a reflection line, and a 3-fold rotation center.
    const point2Fold = v_q
    const point3Fold = v_p;
    const fundamentalDomainPath = [origin, point2Fold, point3Fold];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
        1 / fundamentalDomainPath.length
    );

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'P3M1 Motif', type: 'motif' } },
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

    // --- 5. Create the Root Node Blueprint (the cell) ---
    const rootNode: GraphicBlueprint = {
        id: 'P3M1-cell',
        properties: [
            { type: 'metadata', data: { name: 'P3M1 Cell', group: 'P3M1', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return { blueprint: rootNode, tilingUnitNode };
} 