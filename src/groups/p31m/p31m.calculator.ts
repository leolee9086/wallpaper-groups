import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

/**
 * A simple helper to filter for unique points within a tolerance.
 * @param points Array of points.
 * @param tolerance Distance tolerance.
 * @returns A new array with unique points.
 */
function getUniquePoints(points: Point2D[], tolerance: number = 1e-5): Point2D[] {
  const unique: Point2D[] = [];
  for (const p of points) {
    if (!unique.some(u => Vec2.distance(u, p) < tolerance)) {
      unique.push(p);
    }
  }
  return unique;
}

/**
 * 定义p31m群计算器的输入参数。
 * 晶格必须是六角晶格。
 */
export interface P31mCalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the p31m wallpaper group.
 * This function is a pure "asset generator". It has no knowledge of the ECS world.
 * @param input The lattice vectors.
 * @returns A NodeBlueprint describing the root of the p31m cell.
 */
export function calculateP31mAsset(input: P31mCalculatorInput): GraphicBlueprint {
  const { basis1, basis2 } = input;
  // --- 1. Calculate fundamental geometry ---
  const v_p = Vec2.scale(Vec2.add(basis1, basis2), 1/3);
  const v_q = Vec2.scale(Vec2.subtract(Vec2.scale(basis1, 2), basis2), 1/3);
  const v_r = Vec2.scale(Vec2.subtract(basis1, Vec2.scale(basis2, 2)), 1/3);
  const cellVertices = [v_q, v_p, Vec2.scale(v_r, -1), Vec2.scale(v_q, -1), Vec2.scale(v_p, -1), v_r];
  const center = Vec2.create(0, 0);

  // --- 2. Calculate symmetry transformations relative to origin ---
  const rotations_pg = Array.from({ length: 3 }, (_, i) => Transform.createRotationAround(center, i * 2 * Math.PI / 3));
  const reflection = Transform.createReflectionFromLine(center, cellVertices[0]);
  const pointGroupTransforms = rotations_pg.flatMap(r => [r, Transform.multiply(reflection, r)]);
  
  const secondaryRotCenter = Vec2.scale(Vec2.add(cellVertices[0], cellVertices[1]), 1/3);
  const secondaryTransforms = Array.from({ length: 3 }, (_, i) => Transform.createRotationAround(secondaryRotCenter, i * 2 * Math.PI / 3));
  
  const all18Transforms = pointGroupTransforms.flatMap(pg_t => secondaryTransforms.map(sec_t => Transform.multiply(pg_t, sec_t)));

  // --- 3. Define Indicator nodes for symmetry elements ---
  const indicatorNodes: GraphicBlueprint[] = [];

  // 3a. Primary 3-fold rotation center
  indicatorNodes.push({
    id: 'indicator-primary-rotation',
    properties: [
      { type: 'metadata', data: { name: 'Primary 3-fold Rotation Center', type: 'indicator_rotation_center' } },
      { type: 'geometry', data: { shape: 'point', data: center } },
      { type: 'indicator', data: { shape: 'point', data: center } },
      { type: 'style', data: { fill: 'red' } },
    ]
  });

  // 3b. Secondary 3-fold rotation centers
  const uniqueSecondaryRotCenters = getUniquePoints(
    pointGroupTransforms.map(t => Transform.apply(t, secondaryRotCenter))
  );

  uniqueSecondaryRotCenters.forEach((pos, i) => {
    indicatorNodes.push({
      id: `indicator-secondary-rotation-${i}`,
      properties: [
        { type: 'metadata', data: { name: `Secondary 3-fold Rotation Center ${i}`, type: 'indicator_rotation_center' } },
        { type: 'geometry', data: { shape: 'point', data: pos } },
        { type: 'indicator', data: { shape: 'point', data: pos } },
        { type: 'style', data: { fill: 'purple' } },
      ]
    });
  });

  // 3c. Reflection Lines (3 lines, 60 degrees apart)
  const reflectionLineVec = cellVertices[0]; // A vector defining the direction of the first line
  for (let i = 0; i < 3; i++) {
    const rot = Transform.createRotation(i * Math.PI / 3);
    const lineVec = Transform.apply(rot, reflectionLineVec);
    // Draw the line across the hexagon for better visibility
    const lineStart = Vec2.scale(lineVec, -1); 
    const lineEnd = lineVec;
    indicatorNodes.push({
      id: `indicator-reflection-line-${i}`,
      properties: [
        { type: 'metadata', data: { name: `Reflection Line ${i}`, type: 'indicator_reflection_line' } },
        { type: 'geometry', data: { shape: 'line', data: [lineStart, lineEnd] } },
        { type: 'style', data: { stroke: 'rgba(0, 255, 255, 0.8)', lineWidth: 1.5, dash: [5, 5] } },
      ]
    });
  }

  // --- 4. Define the SINGLE fundamental domain and its motif ---
  const firstLargeTriangleCentroid = Vec2.scale(Vec2.add(cellVertices[0], cellVertices[1]), 1/3);
  const fundamentalDomainPath = [center, cellVertices[0], firstLargeTriangleCentroid];
  
  const fundamentalDomainCentroid = Vec2.scale(
    fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), Vec2.create(0, 0)),
    1 / fundamentalDomainPath.length
  );
  
  // --- 5. Create the 18 domain nodes by applying transforms ---
  const fundamentalDomainNodes: GraphicBlueprint[] = all18Transforms.map((transform, index) => {
    // Each motif instance needs a unique ID.
    const motifBlueprint: GraphicBlueprint = {
      id: `motif-${index}`,
      properties: [
        { type: 'metadata', data: { name: `Motif Instance ${index}`, type: 'motif' } },
        { type: 'motif' },
        { type: 'transform', data: { matrix: Transform.createTranslation(fundamentalDomainCentroid.x, fundamentalDomainCentroid.y) } }
      ],
    };

    return {
      id: `fd-${index}`,
      properties: [
        { type: 'metadata', data: { name: `Fundamental Domain ${index}`, type: 'fundamental_domain' } },
        { type: 'geometry', data: { shape: 'path', data: fundamentalDomainPath } },
        { type: 'style', data: { stroke: 'rgba(255, 165, 0, 0.7)', lineWidth: 1 } },
        { type: 'transform', data: { matrix: transform } },
      ],
      children: [motifBlueprint],
    };
  });

  // Add internal coordinate system indicators for each transformed domain
  const getCentroid = (path: Point2D[]) => {
    return Vec2.scale(
      path.reduce((sum, p) => Vec2.add(sum, p), Vec2.create(0,0)),
      1 / path.length
    );
  }
  const internalAxesIndicators: GraphicBlueprint[] = all18Transforms.map((transform, index) => {
    return {
      id: `internal-axes-indicator-${index}`,
      properties: [
        { type: 'metadata', data: { name: `Internal Axes ${index}`, type: 'indicator' } },
        {
          type: 'indicator',
          data: {
            shape: 'internal_axes',
            data: {
              position: getCentroid(fundamentalDomainPath.slice(0, 3)),
              u_vec: { x: 0, y: 15 },
              v_vec: { x: 15, y: 0 },
              u_style: { stroke: 'green', lineWidth: 0.75, dash: [2, 2] },
              v_style: { stroke: 'red', lineWidth: 0.75, dash: [2, 2] },
              origin_style: { fill: 'black', radius: 1.5 }
            }
          }
        },
        { type: 'transform', data: { matrix: transform } },
      ]
    };
  });
  indicatorNodes.push(...internalAxesIndicators);

  // --- 6. Create the Root Node Blueprint (the cell) ---
  const rootNode: GraphicBlueprint = {
    id: 'p31m-cell',
    properties: [
      { type: 'metadata', data: { name: 'P31M Cell', type: 'cell' } },
      { type: 'geometry', data: { shape: 'path', data: cellVertices } },
      { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2 } },
      { type: 'transform', data: { matrix: Transform.createIdentity() } },
    ],
    children: [...fundamentalDomainNodes, ...indicatorNodes],
  };

  return rootNode;
} 