import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

/**
 * Defines the input parameters for the pmg group calculator.
 * The lattice must be rectangular.
 */
export interface PmgCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the pmg wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the pmg cell.
 */
export function calculatePmgAsset(input: PmgCalculatorInput): GraphicBlueprint {
    const { basis1, basis2 } = input;
    const origin = Vec2.create(0, 0);
    const b1_half = Vec2.scale(basis1, 0.5);
    const b2_half = Vec2.scale(basis2, 0.5);
    const center = Vec2.add(b1_half, b2_half);
    const cellVertices = [origin, basis1, Vec2.add(basis1, basis2), basis2];

    // Generator 1: Reflection across x-axis
    const reflection_x = Transform.createReflection(basis1); 
    
    // Generator 2: Glide reflection. Axis is parallel to y-axis at x=a/2, glide is b/2.
    // This is equivalent to: Reflect across Y-axis, then translate by (a, b/2)
    const glide_y = Transform.multiply(
        Transform.createTranslation(basis1.x, basis2.y / 2),
        Transform.createReflection(basis2)
    );

    // Derived operation: 180-degree rotation
    const rotation = Transform.multiply(reflection_x, glide_y);

    const transforms = [Transform.createIdentity(), reflection_x, glide_y, rotation];
    
    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for 2-fold centers, reflection and glide reflection lines
    ];

    const fundamentalDomainPath = [origin, b1_half, center, b2_half];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
        1 / fundamentalDomainPath.length
    );
    
    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'Pmg Motif', type: 'motif' } },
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
        id: 'pmg-cell',
        properties: [
            { type: 'metadata', data: { name: 'Pmg Cell', group: 'pmg', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return rootNode;
} 