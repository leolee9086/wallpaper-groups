import type { System, World, InputStateComponent } from "../core/types";
import * as EntityManager from '../core/entityManager';

const INPUT_STATE_ENTITY_ID = -1; // A special, reserved ID for the singleton input state

/**
 * System to determine which entity is being hovered.
 * It reads the global hovered entity ID from InputStateComponent.
 * It then adds a HoveredComponent to the single entity that is hit.
 *
 * @param world The ECS world instance.
 */
function execute(world: World): void {
  // Directly access the components map from the plain world object
  const inputState = world.components.inputState.get(INPUT_STATE_ENTITY_ID);

  const newHoveredEntity = inputState?.hoveredEntityId;

  // Clear all previously hovered components first.
  // This is a naive implementation. A better one would track the last hovered entity.
  const previouslyHovered = Array.from(world.components.hovered.keys());
  for (const entityId of previouslyHovered) {
      EntityManager.removeComponent(world, entityId, 'hovered');
  }

  // Set the new hovered entity
  if (newHoveredEntity !== null && newHoveredEntity !== undefined) {
    if (!EntityManager.hasComponent(world, newHoveredEntity, 'hovered')) {
      EntityManager.setComponent(world, newHoveredEntity, 'hovered', true);
      }
    }
  }

export const hitTestSystem: System = {
    name: 'hittest',
    inputs: ['inputState'] as const,
    outputs: ['hovered'] as const,
    execute
}; 