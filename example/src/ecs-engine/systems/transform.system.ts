import type { System, World } from "../core/types";
import * as Transform from "../../../../src/common/transform";
import type { TransformMatrix } from "../../../../src/common/types";
import * as EntityManager from '../core/entityManager';

/**
 * Recursively updates the world matrix for an entity and all its descendants.
 */
function updateTransformRecursive(world: World, entityId: number, parentWorldMatrix: TransformMatrix): void {
    const transform = EntityManager.getComponent(world, entityId, 'transforms');
    
    // Calculate the new world matrix. If the entity has no transform, it inherits the parent's.
    const newWorldMatrix = transform 
        ? Transform.multiply(parentWorldMatrix, transform.matrix) 
        : parentWorldMatrix;

    const currentTransform = EntityManager.getComponent(world, entityId, 'transforms');
    if (currentTransform) {
        currentTransform.worldMatrix = newWorldMatrix;
    }

    // Recursively update children
    const hierarchy = EntityManager.getComponent(world, entityId, 'hierarchies');
    if (hierarchy && hierarchy.children.length > 0) {
        for (const childId of hierarchy.children) {
            updateTransformRecursive(world, childId, newWorldMatrix);
        }
    }
}

/**
 * The TransformSystem is responsible for calculating the world matrices
 * for all entities that have a TransformComponent. It mutates the world state.
 */
function execute(world: World): void {
    for (const entityId of world.entities) {
        const hierarchy = EntityManager.getComponent(world, entityId, 'hierarchies');
        // Find root nodes (those without a parent) and start the recursive update.
        if (hierarchy && hierarchy.parent === undefined) {
            updateTransformRecursive(world, entityId, Transform.createIdentity());
        }
    }
}

export const transformSystem: System = {
    name: 'transform',
    inputs: ['hierarchies', 'transforms'] as const,
    outputs: ['transforms', 'dirtyRenders'] as const,
    execute
}; 

// 保留历史实现作为参考，当前未使用
// function updateTransform(world: World, entityId: EntityId, parentMatrix: TransformMatrix) {
//     const transform = EntityManager.getComponent(world, entityId, 'transforms');
//     if (!transform) return;
//
//     const originalWorldMatrix = transform.worldMatrix;
//     
//     // Combine parent's world matrix with this entity's local matrix.
//     transform.worldMatrix = Transform.multiply(parentMatrix, transform.matrix);
//
//     // If the world matrix has changed, the entity needs to be re-rendered.
//     if (!Transform.areEqual(originalWorldMatrix, transform.worldMatrix)) {
//         EntityManager.setComponent(world, entityId, 'dirtyRenders', true);
//     }
//
//     const hierarchy = EntityManager.getComponent(world, entityId, 'hierarchies');
//     if (hierarchy) {
//         for (const childId of hierarchy.children) {
//             updateTransform(world, childId, transform.worldMatrix);
//         }
//     }
// }