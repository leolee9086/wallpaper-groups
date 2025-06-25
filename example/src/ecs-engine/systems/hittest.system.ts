import type { World } from "../core/world";
import { apply as applyTransform } from '../../../../src/common/transform';
import { isPointInPolygon } from '../../../../src/common/geometry';

const INPUT_STATE_ENTITY_ID = -1; // Must match the one in engine.ts

/**
 * System to determine which entity is being hovered by the mouse.
 * It reads the global mouse position from InputStateComponent and checks
 * against all entities with a HoverableComponent.
 * It then adds a HoveredComponent to the single entity that is hit.
 *
 * @param world The ECS world instance.
 */
export function updateHitTestSystem(world: World): void {
  const inputState = world.components.inputState.get(INPUT_STATE_ENTITY_ID);
  const mousePosition = inputState?.mousePosition;

  // Clear all previously hovered components first
  const previouslyHovered = Array.from(world.components.hovered.keys());
  world.components.hovered.clear();

  if (!mousePosition) {
    // If mouse is not on canvas, nothing is hovered. We're done.
    return;
  }

  let newHoveredEntity: number | null = null;

  for (const entityId of world.components.hoverables.keys()) {
    const transform = world.components.transforms.get(entityId);
    const geometry = world.components.geometries.get(entityId);

    // Ensure all required components and data are present before proceeding
    if (transform && transform.worldMatrix && geometry && geometry.shape === 'path' && Array.isArray(geometry.data)) {
      const worldMatrix = transform.worldMatrix;
      const worldPath = geometry.data.map(p => applyTransform(worldMatrix, p));
      
      if (isPointInPolygon(mousePosition, worldPath)) {
        newHoveredEntity = entityId;
        break; // Found a hit, no need to check others (assuming no overlaps)
      }
    }
  }

  if (newHoveredEntity !== null) {
    // We only add one, ensuring the map stays small
    world.components.hovered.set(newHoveredEntity, true);
  }
} 