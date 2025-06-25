import type { World } from '../core/world';
import { createMotifLabelPrimitive } from '../factory/PrimitiveFactory';

/**
 * Creates a renderable label for all motif entities.
 * This system attaches a RenderableComponent with a text primitive
 * to entities that have a MotifComponent.
 * @param world The ECS world.
 */
export function updateMotifSystem(world: World): void {
  for (const entityId of world.entities) {
    if (world.components.motifs.has(entityId)) {
      const primitive = createMotifLabelPrimitive();

      const renderableComponent = world.components.renderables.get(entityId) ?? { primitives: [] };
      renderableComponent.primitives.push(primitive);
      world.components.renderables.set(entityId, renderableComponent);
    }
  }
} 