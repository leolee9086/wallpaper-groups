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
export function calculateCmmAsset(input: CmmCalculatorInput): GraphicBlueprint {
    const { basis1, basis2 } = input;
    const center = Vec2.create(0, 0);
    const b1_half = Vec2.scale(basis1, 0.5);
    const b2_half = Vec2.scale(basis2, 0.5);
    const cellCenter = Vec2.scale(Vec2.add(basis1, basis2), 0.5);
    const cellVertices = [center, basis1, Vec2.add(basis1, basis2), basis2];

    const reflection_x = Transform.createReflection(basis1);
    const reflection_y = Transform.createReflection(basis2);
    const rot_180_origin = Transform.createRotationAround(center, Math.PI);
    const rot_180_b1_half = Transform.createRotationAround(b1_half, Math.PI);
    const rot_180_b2_half = Transform.createRotationAround(b2_half, Math.PI);
    const rot_180_cellCenter = Transform.createRotationAround(cellCenter, Math.PI);
    
    // The generators are two reflections and a 180-degree rotation.
    // However, the full set of transforms for the fundamental domains is more complex.
    const transforms = [
        Transform.createIdentity(),
        reflection_x,
        reflection_y,
        rot_180_origin,
        Transform.createTranslation(cellCenter.x, cellCenter.y),
        Transform.multiply(Transform.createTranslation(cellCenter.x, cellCenter.y), reflection_x),
        Transform.multiply(Transform.createTranslation(cellCenter.x, cellCenter.y), reflection_y),
        Transform.multiply(Transform.createTranslation(cellCenter.x, cellCenter.y), rot_180_origin),
    ];
    
    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for 2-fold centers, reflection and glide reflection lines
    ];

    const fundamentalDomainPath = [center, b1_half, cellCenter, b2_half];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), center),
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
            { type: 'geometry', data: { shape: 'path', data: fundamentalDomainPath } },
            { type: 'style', data: { stroke: 'rgba(255, 165, 0, 0.7)', lineWidth: 1, dash: [4, 4], fill: 'rgba(0,0,0,0.001)' } },
            { type: 'transform', data: { matrix: transform } },
            { type: 'hoverable' },
            { type: 'displays_internal_axes_on_hover' }
        ],
        children: [motifBlueprint],
    }));

    const rootNode: GraphicBlueprint = {
        id: 'cmm-cell',
        properties: [
            { type: 'metadata', data: { name: 'Cmm Cell', group: 'cmm', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return rootNode;
} 