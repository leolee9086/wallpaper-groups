import type { System, World } from '../core/types';
import * as EntityManager from '../core/entityManager';
import { createMotifLabelPrimitive } from '../factory/GeomPrimitivesFactory';

const MOTIF_LABEL_SUFFIX = 'motif-label'; // Standardized suffix for idempotency check

/**
 * Creates a renderable label for all motif entities.
 * This system is now idempotent.
 */
function execute(world: World): void {
  for (const entityId of world.entities) {
    if (EntityManager.hasComponent(world, entityId, 'motifs')) {

      const renderableComponent = EntityManager.getComponent(world, entityId, 'renderables') ?? { primitives: [] };

      // Idempotency Check: Only add a motif label if one doesn't already exist.
      const hasMotifLabel = renderableComponent.primitives.some(p => p.idSuffix === MOTIF_LABEL_SUFFIX);

      if (!hasMotifLabel) {
        const primitive = createMotifLabelPrimitive(); // This factory creates a primitive with the specific suffix
        renderableComponent.primitives.push(primitive);
        EntityManager.setComponent(world, entityId, 'renderables', renderableComponent);
        EntityManager.setComponent(world, entityId, 'dirtyRenders', true);
      }
    }
  }
}

export const motifSystem: System = {
    name: 'motif',
    inputs: ['motifs'] as const,
    outputs: ['renderables', 'dirtyRenders'] as const,
    execute
}; 