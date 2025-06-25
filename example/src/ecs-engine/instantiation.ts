import type { World, EntityId } from "./core/world";
import type { GraphicBlueprint } from "../../../src/common/asset";
import * as Transform from "../../../src/common/transform";
import type { MetadataComponent, GeometryComponent, IndicatorComponent } from "./core/component";

/**
 * Recursively instantiates a GraphicBlueprint into the ECS world.
 * @param world The ECS world to populate.
 * @param blueprint The generic graphic blueprint to instantiate.
 * @param parentEntityId The optional parent for the new entity.
 * @returns The EntityId of the newly created root entity from the blueprint.
 */
export function instantiateBlueprint(world: World, blueprint: GraphicBlueprint, parentEntityId?: EntityId): EntityId {
    const entityId = world.createEntity();

    // --- Add components based on blueprint properties ---
    for (const prop of blueprint.properties) {
        switch (prop.type) {
            case 'metadata':
                world.components.metadatas.set(entityId, prop.data as MetadataComponent);
                break;
            case 'geometry':
                world.components.geometries.set(entityId, prop.data as GeometryComponent);
                break;
            case 'indicator':
                world.components.indicators.set(entityId, prop.data as IndicatorComponent);
                break;
            case 'style':
                world.components.styles.set(entityId, prop.data);
                break;
            case 'transform':
                world.components.transforms.set(entityId, { ...prop.data, worldMatrix: prop.data.matrix });
                break;
            case 'motif':
                world.components.motifs.set(entityId, true);
                break;
            case 'hoverable':
                world.components.hoverables.set(entityId, true);
                break;
        }
    }

    // --- Set up hierarchy ---
    const childrenIds: EntityId[] = blueprint.children
        ? blueprint.children.map(childBlueprint => instantiateBlueprint(world, childBlueprint, entityId))
        : [];
    
    world.components.hierarchies.set(entityId, { parent: parentEntityId, children: childrenIds });
    
    // If this is a root entity (no parent), ensure it has a transform component
    if (parentEntityId === undefined && !world.components.transforms.has(entityId)) {
        world.components.transforms.set(entityId, { matrix: Transform.createIdentity(), worldMatrix: Transform.createIdentity() });
    }

    return entityId;
} 