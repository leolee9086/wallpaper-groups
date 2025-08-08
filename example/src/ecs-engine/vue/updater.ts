import type { Ref } from 'vue';
import type { World, KonvaRenderable } from '../core/types';
import { konvaAdapter } from '../adapters/konva/adapter';
import type { RendererAdapter } from '../adapters/RendererAdapter';

/**
 * Performs a granular update on the Vue ref array of renderables.
 * It removes old objects for dirty entities and adds the new ones,
 * avoiding a full array replacement.
 * 
 * @param world The ECS world.
 * @param renderables The Vue ref holding the array of KonvaRenderable objects.
 */
// 当前默认适配器：Konva。后续可通过依赖注入传入不同适配器
let currentAdapter: RendererAdapter<KonvaRenderable> = konvaAdapter;

/**
 * 设置当前渲染适配器。若未设置，默认使用 Konva 适配器。
 */
export function setRendererAdapter(adapter: RendererAdapter<KonvaRenderable>) {
    currentAdapter = adapter;
}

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
        // 通过适配器生成渲染对象
        const newKonvaObjects = currentAdapter.createRenderablesForEntity(world, entityId);
        if (newKonvaObjects.length > 0) {
            renderables.value.push(...newKonvaObjects);
        }
    }

    // Clean up the dirty flags for the next frame
    dirtyRendersMap.clear();
} 