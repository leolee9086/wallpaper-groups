import type { World, EntityId, MetadataComponent, GeometryComponent, IndicatorComponent } from "./core/types";
import * as Transform from "../../../src/common/transform";
import * as EntityManager from './core/entityManager';
import type { GraphicBlueprint } from "../../../src/common/asset";

/**
 * Recursively instantiates a GraphicBlueprint into the ECS world.
 * @param world The plain World object.
 * @param blueprint The generic graphic blueprint to instantiate.
 * @param parentEntityId The optional parent for the new entity.
 * @returns The EntityId of the newly created root entity from the blueprint.
 */
export function instantiateBlueprint(world: World, blueprint: GraphicBlueprint, parentEntityId?: EntityId): EntityId {
    const entityId = EntityManager.createEntity(world);

    // --- Add components based on blueprint properties ---
    for (const prop of blueprint.properties) {
        switch (prop.type) {
            case 'metadata':
                const metadataWithId = { ...prop.data, blueprintId: blueprint.id };
                EntityManager.setComponent(world, entityId, 'metadatas', metadataWithId as MetadataComponent);
                break;
            case 'geometry':
                EntityManager.setComponent(world, entityId, 'geometries', prop.data as GeometryComponent);
                break;
            case 'indicator':
                EntityManager.setComponent(world, entityId, 'indicators', prop.data as IndicatorComponent);
                break;
            case 'style':
                EntityManager.setComponent(world, entityId, 'styles', prop.data);
                break;
            case 'transform':
                EntityManager.setComponent(world, entityId, 'transforms', { ...prop.data, worldMatrix: prop.data.matrix });
                break;
            case 'motif':
                EntityManager.setComponent(world, entityId, 'motifs', true);
                break;
            case 'hoverable':
                EntityManager.setComponent(world, entityId, 'hoverables', true);
                break;
            case 'displays_internal_axes_on_hover':
                EntityManager.setComponent(world, entityId, 'internalAxesDisplayable', true);
                break;
        }
    }

    // --- Set up hierarchy ---
    const childrenIds: EntityId[] = blueprint.children
        ? blueprint.children.map(childBlueprint => instantiateBlueprint(world, childBlueprint, entityId))
        : [];
    
    EntityManager.setComponent(world, entityId, 'hierarchies', { parent: parentEntityId, children: childrenIds });
    
    // If this is a root entity (no parent), ensure it has a transform component
    if (parentEntityId === undefined && !EntityManager.hasComponent(world, entityId, 'transforms')) {
        EntityManager.setComponent(world, entityId, 'transforms', { matrix: Transform.createIdentity(), worldMatrix: Transform.createIdentity() });
    }

    return entityId;
} 