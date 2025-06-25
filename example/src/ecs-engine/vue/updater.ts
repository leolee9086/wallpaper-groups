import type { Ref } from 'vue';
import type { World, KonvaRenderable } from '../core/types';
import * as EntityManager from '../core/entityManager';
import { generateKonvaObjectsForEntity } from '../systems/rendering';

/**
 * Performs a granular update on the Vue ref array of renderables.
 * It removes old objects for dirty entities and adds the new ones,
 * avoiding a full array replacement.
 * 
 * @param world The ECS world.
 * @param renderables The Vue ref holding the array of KonvaRenderable objects.
 */
export function updateRenderablesList(world: World, renderables: Ref<KonvaRenderable[]>) {
    const dirtyRendersMap = world.components.dirtyRenders;
    if (dirtyRendersMap.size === 0) {
        return;
    }

    const dirtyEntityIds = new Set(dirtyRendersMap.keys());
    
    // In-place removal of old renderables for dirty entities
    for (let i = renderables.value.length - 1; i >= 0; i--) {
        if (dirtyEntityIds.has(renderables.value[i].entityId)) {
            renderables.value.splice(i, 1);
        }
    }

    // Add new renderables for dirty entities
    for (const entityId of dirtyEntityIds) {
        // We only generate new objects for entities that still need to be rendered.
        // Some entities might have been marked dirty just to be removed.
        const newKonvaObjects = generateKonvaObjectsForEntity(world, entityId);
        if (newKonvaObjects.length > 0) {
            renderables.value.push(...newKonvaObjects);
        }
    }

    // Clean up the dirty flags for the next frame
    dirtyRendersMap.clear();
} 