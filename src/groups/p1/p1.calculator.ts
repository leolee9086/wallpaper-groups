import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

/**
 * 定义p1群计算器的输入参数。
 * 这里的晶格是斜晶格(Oblique)，对基向量没有特殊要求。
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
export function calculateP1Asset(input: P1CalculatorInput): GraphicBlueprint {
    const { basis1, basis2 } = input;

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
    const motifPosition = Vec2.scale(Vec2.add(basis1, basis2), 1/2);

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

    return rootNode;
} 