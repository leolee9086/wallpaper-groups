import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

/**
 * 定义p3m1群计算器的输入参数。
 * 晶格必须是六角晶格。
 */
export interface P3m1CalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the p3m1 wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the p3m1 cell.
 */
export function calculateP3m1Asset(input: P3m1CalculatorInput): GraphicBlueprint {
    const { basis1, basis2 } = input;
    // --- 1. Calculate fundamental geometry ---
    const v_p = Vec2.scale(Vec2.add(basis1, basis2), 1/3);
    const v_q = Vec2.scale(Vec2.subtract(Vec2.scale(basis1, 2), basis2), 1/3);
    const v_r = Vec2.scale(Vec2.subtract(basis1, Vec2.scale(basis2, 2)), 1/3);
    const cellVertices = [v_q, v_p, Vec2.scale(v_r, -1), Vec2.scale(v_q, -1), Vec2.scale(v_p, -1), v_r];
    const center = Vec2.create(0, 0);

    // --- 2. Calculate symmetry transformations ---
    const rotations = Array.from({ length: 3 }, (_, i) => Transform.createRotationAround(center, i * 2 * Math.PI / 3));
    const reflection = Transform.createReflection(Vec2.create(1, 0)); // reflection across x-axis
    const transforms = rotations.flatMap(r => [r, Transform.multiply(reflection, r)]);
    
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
    // TODO: Add reflection line indicators

    // --- 4. Define the fundamental domain and its motif ---
    // A 30-60-90 triangle.
    const fundamentalDomainPath = [center, cellVertices[0], Vec2.scale(cellVertices[0], 0.5)];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), center),
        1 / fundamentalDomainPath.length
    );

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'P3m1 Motif', type: 'motif' } },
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
        id: 'p3m1-cell',
        properties: [
            { type: 'metadata', data: { name: 'P3m1 Cell', group: 'p3m1', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return rootNode;
} 