import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

/**
 * Defines the input parameters for the cm group calculator.
 * The lattice must be centered rectangular.
 */
export interface CmCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the cm wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the cm cell.
 */
export function calculateCmAsset(input: CmCalculatorInput): GraphicBlueprint {
    const { basis1, basis2 } = input;
    const center = Vec2.create(0, 0);
    const cellVertices = [center, basis1, Vec2.add(basis1, basis2), basis2];

    const reflection = Transform.createReflection(basis2); // Reflection across a line parallel to basis2

    const transforms = [Transform.createIdentity(), reflection];

    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for reflection lines
    ];
    
    const fundamentalDomainPath = [center, basis1, Vec2.add(basis1, Vec2.scale(basis2, 0.5)), Vec2.scale(basis2, 0.5)];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), center),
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

    const rootNode: GraphicBlueprint = {
        id: 'cm-cell',
        properties: [
            { type: 'metadata', data: { name: 'Cm Cell', group: 'cm', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return rootNode;
} 