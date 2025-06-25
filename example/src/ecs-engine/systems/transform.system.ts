import type { World } from "../core/world";
import * as Transform from "../../../../src/common/transform";
import type { TransformMatrix } from "../../../../src/common/types";

/**
 * Recursively updates the world matrix for an entity and all its descendants.
 */
function updateTransformRecursive(world: World, entityId: number, parentWorldMatrix: TransformMatrix): void {
    const transform = world.components.transforms.get(entityId);
    if (!transform) {
        // This entity doesn't have a transform, but its children might.
        // Continue traversal with the same parent matrix.
        const hierarchy = world.components.hierarchies.get(entityId);
        if (hierarchy && hierarchy.children.length > 0) {
            for (const childId of hierarchy.children) {
                updateTransformRecursive(world, childId, parentWorldMatrix);
            }
        }
        return;
    }

    // Calculate the world matrix for the current entity
    transform.worldMatrix = Transform.multiply(parentWorldMatrix, transform.matrix);

    // Recursively update children
    const hierarchy = world.components.hierarchies.get(entityId);
    if (hierarchy && hierarchy.children.length > 0) {
        for (const childId of hierarchy.children) {
            updateTransformRecursive(world, childId, transform.worldMatrix);
        }
    }
}

/**
 * The TransformSystem is responsible for calculating the world matrices
 * for all entities that have a TransformComponent. It mutates the world state.
 */
export function updateTransformSystem(world: World): void {
    for (const entityId of world.entities) {
        const hierarchy = world.components.hierarchies.get(entityId);
        if (hierarchy && hierarchy.parent === undefined) {
            // This is a root node, start recursion from here.
            updateTransformRecursive(world, entityId, Transform.createIdentity());
        }
    }
} 