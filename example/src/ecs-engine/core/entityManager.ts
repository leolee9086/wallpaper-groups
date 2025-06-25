import type { World, EntityId, ComponentMaps, ComponentName } from './types';

/**
 * Creates a new entity in the world and returns its ID.
 * @param world The World object.
 * @returns The unique ID of the newly created entity.
 */
export function createEntity(world: World): EntityId {
    const entityId = world.nextEntityId++;
    world.entities.add(entityId);
    return entityId;
}

/**
 * A type helper to infer the data type of a component from its name.
 */
type ComponentData<K extends ComponentName> = ComponentMaps[K] extends Map<EntityId, infer T> ? T : never;

/**
 * Sets (adds or updates) a component for a given entity.
 * @param world The World object.
 * @param entityId The ID of the entity to modify.
 * @param componentName The name of the component to set.
 * @param data The component data to set.
 */
export function setComponent<K extends ComponentName>(
    world: World,
    entityId: EntityId,
    componentName: K,
    data: ComponentData<K>
): void {
    const componentMap = world.components[componentName] as Map<EntityId, ComponentData<K>>;
    componentMap.set(entityId, data);
}

/**
 * Retrieves a component for a given entity.
 * @param world The World object.
 * @param entityId The ID of the entity.
 * @param componentName The name of the component to get.
 * @returns The component data, or undefined if it doesn't exist.
 */
export function getComponent<K extends ComponentName>(
    world: World,
    entityId: EntityId,
    componentName: K
): ComponentData<K> | undefined {
    return world.components[componentName].get(entityId) as ComponentData<K> | undefined;
}

/**
 * Removes a component from a given entity.
 * @param world The World object.
 * @param entityId The ID of the entity to modify.
 * @param componentName The name of the component to remove.
 */
export function removeComponent<K extends ComponentName>(
    world: World,
    entityId: EntityId,
    componentName: K
): void {
    world.components[componentName].delete(entityId);
}

/**
 * Checks if an entity has a specific component.
 * @param world The World object.
 * @param entityId The ID of the entity.
 * @param componentName The name of the component to check for.
 * @returns True if the component exists, false otherwise.
 */
export function hasComponent<K extends ComponentName>(
    world: World,
    entityId: EntityId,
    componentName: K
): boolean {
    return world.components[componentName].has(entityId);
}

/**
 * Destroys an entity and all its associated components from the world.
 * @param world The World object.
 * @param entityId The ID of the entity to destroy.
 */
export function destroyEntity(world: World, entityId: EntityId): void {
    if (!world.entities.has(entityId)) {
        return;
    }

    for (const componentMap of Object.values(world.components)) {
        componentMap.delete(entityId);
    }
    world.entities.delete(entityId);
} 