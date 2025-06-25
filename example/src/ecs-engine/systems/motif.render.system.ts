import type { World } from '../core/world';
import type { KonvaRenderable } from './geometry.render.system';
import * as Transform from '../../../../src/common/transform';

/**
 * Creates renderable labels for all motif entities.
 * @param world The ECS world.
 * @returns An array of `KonvaRenderable` text objects.
 */
export function updateMotifLabelSystem(world: World): KonvaRenderable[] {
  const renderables: KonvaRenderable[] = [];

  for (const entityId of world.entities) {
    if (
      world.components.motifs.has(entityId) &&
      world.components.transforms.has(entityId)
    ) {
      const transform = world.components.transforms.get(entityId)!;
      const m = transform.worldMatrix ?? Transform.createIdentity();

      // Decompose the final world matrix to get position, rotation, and scale
      const sx = Math.sqrt(m[0][0] * m[0][0] + m[1][0] * m[1][0]);
      const sy_abs = Math.sqrt(m[0][1] * m[0][1] + m[1][1] * m[1][1]);
      const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
      const sy = det < 0 ? -sy_abs : sy_abs; // Handle reflection (negative scale)

      renderables.push({
        id: `motif-label-${entityId}`,
        type: 'text',
        config: {
          x: m[0][2],
          y: m[1][2],
          rotation: Math.atan2(m[1][0], m[0][0]) * (180 / Math.PI),
          scaleX: sx,
          scaleY: sy,
          text: '6',
          fontSize: 12,
          fontFamily: 'sans-serif',
          fontStyle: 'bold',
          fill: '#E63946',
          offsetX: 6, // Center the text roughly on its position
          offsetY: 6,
        },
      });
    }
  }

  return renderables;
} 