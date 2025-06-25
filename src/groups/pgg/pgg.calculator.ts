import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

/**
 * Defines the input parameters for the pgg group calculator.
 * The lattice must be rectangular.
 */
export interface PggCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the pgg wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the pgg cell.
 */
export function calculatePggAsset(input: PggCalculatorInput): GraphicBlueprint {
    const { basis1, basis2 } = input;
    const center = Vec2.create(0, 0);
    const b1_half = Vec2.scale(basis1, 0.5);
    const b2_half = Vec2.scale(basis2, 0.5);
    const cellVertices = [center, basis1, Vec2.add(basis1, basis2), basis2];

    const glide_a = Transform.multiply(
        Transform.createTranslation(b2_half.x, b2_half.y),
        Transform.createReflection(basis1)
    );
    const glide_b = Transform.multiply(
        Transform.createTranslation(b1_half.x, b1_half.y),
        Transform.createReflection(basis2)
    );
    const rot_180 = Transform.createRotationAround(b1_half, Math.PI);

    const transforms = [Transform.createIdentity(), glide_a, glide_b, rot_180];
    
    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for 2-fold centers and glide reflection lines
    ];

    const fundamentalDomainPath = [center, b1_half, Vec2.add(b1_half, b2_half), b2_half];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), center),
        1 / fundamentalDomainPath.length
    );
    
    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'Pgg Motif', type: 'motif' } },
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
        id: 'pgg-cell',
        properties: [
            { type: 'metadata', data: { name: 'Pgg Cell', group: 'pgg', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return rootNode;
} 