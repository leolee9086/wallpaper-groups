import type { World, KonvaRenderable, EntityId } from '../core/types';
import * as Transform from '../../../../src/common/transform';
import * as EntityManager from '../core/entityManager';
import { createKonvaRenderable } from '../factory/RenderableFactory';

/**
 * Generates all necessary KonvaRenderable objects for a single entity.
 * This is the core logic extracted from the old render system.
 * 
 * @param world The ECS world.
 * @param entityId The ID of the entity to render.
 * @returns An array of KonvaRenderable objects for the given entity.
 */
export function generateKonvaObjectsForEntity(world: World, entityId: EntityId): KonvaRenderable[] {
    const konvaRenderables: KonvaRenderable[] = [];

    if (!EntityManager.hasComponent(world, entityId, 'renderables') || !EntityManager.hasComponent(world, entityId, 'transforms')) {
        return konvaRenderables;
    }

    const renderableComponent = EntityManager.getComponent(world, entityId, 'renderables')!;
    const transformComponent = EntityManager.getComponent(world, entityId, 'transforms')!;
    const entityStyle = EntityManager.getComponent(world, entityId, 'styles') ?? {};
    const metadata = EntityManager.getComponent(world, entityId, 'metadatas');
    const blueprintId = metadata?.blueprintId;
    const m = transformComponent.worldMatrix ?? Transform.createIdentity();

    for (const primitive of renderableComponent.primitives) {
        const id = `render-${entityId}-${primitive.idSuffix}`;
        const style = { ...entityStyle, ...primitive.style };

        const konvaObject = createKonvaRenderable(primitive, m, style, entityId, blueprintId, primitive.idSuffix);
        konvaRenderables.push(konvaObject);
    }

    return konvaRenderables;
} 