import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

/**
 * 定义p4g群计算器的输入参数。
 * 晶格必须是正方晶格。
 */
export interface P4gCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the p4g wallpaper group.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the p4g cell.
 */
export function calculateP4gAsset(input: P4gCalculatorInput): GraphicBlueprint {
    const { basis1, basis2 } = input;
    const origin = Vec2.create(0, 0);
    const b1_half = Vec2.scale(basis1, 0.5);
    const b2_half = Vec2.scale(basis2, 0.5);
    const center = Vec2.add(b1_half, b2_half);
    const cellVertices = [
        Vec2.subtract(b2_half, b1_half),
        Vec2.add(b1_half, b2_half),
        Vec2.subtract(b1_half, b2_half),
        Vec2.scale(Vec2.add(b1_half, b2_half), -1),
    ];

    const rotations = Array.from({ length: 4 }, (_, i) => Transform.createRotationAround(origin, i * Math.PI / 2));
    
    // For p4g, the glide reflection axis is NOT through the origin.
    // A standard choice is reflection across y=b/4 followed by a glide of a/2.
    const reflectWithOffset = Transform.multiply(
        Transform.createTranslation(0, b2_half.y / 2),
        Transform.multiply(
            Transform.createReflection(basis1), // reflect across x-axis
            Transform.createTranslation(0, -b2_half.y / 2)
        )
    );
    const glideReflection = Transform.multiply(
        Transform.createTranslation(b1_half.x, 0), // Glide by a/2
        reflectWithOffset
    );

    const transforms = rotations.flatMap(r => [r, Transform.multiply(glideReflection, r)]);

    const indicatorNodes: GraphicBlueprint[] = [
        // TODO: Add indicators for 4-fold, 2-fold centers and glide-reflection lines
    ];
    
    const fundamentalDomainPath = [origin, b1_half, b2_half];

    const motifPosition = Vec2.scale(
        fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
        1 / fundamentalDomainPath.length
    );

    const motifBlueprint: GraphicBlueprint = {
        id: 'motif',
        properties: [
            { type: 'metadata', data: { name: 'P4g Motif', type: 'motif' } },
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

    const rootNode: GraphicBlueprint = {
        id: 'p4g-cell',
        properties: [
            { type: 'metadata', data: { name: 'P4g Cell', group: 'p4g', type: 'cell' } },
            { type: 'geometry', data: { shape: 'path', data: cellVertices } },
            { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 230, 250, 0.3)' } },
            { type: 'transform', data: { matrix: Transform.createIdentity() } },
        ],
        children: [...fundamentalDomainNodes, ...indicatorNodes],
    };

    return rootNode;
} 