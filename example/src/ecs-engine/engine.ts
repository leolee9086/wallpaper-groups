import type { System, World, ComponentName } from './core/types';

/**
 * Creates a new, dependency-aware ECS engine.
 * @param systems An array of systems with declared inputs and outputs.
 * @returns An engine object with a smart `update` method.
 * @throws If a cyclic dependency is detected between systems.
 */
export function createEngine(systems: System[],metaData: any) {
    const sortedSystems = topologicalSort(systems);
    console.log("Systems sorted topologically:", sortedSystems.map(s => s.name));

    /**
     * Executes only the necessary systems based on a set of changed (dirty) components.
     * @param world The current state of the world.
     * @param dirtyComponents A set of component names that have changed since the last update.
     *                      If not provided, a full update of all systems is performed.
 */
    function update(world: World, dirtyComponents?: Set<ComponentName>): void {
        const dirty = dirtyComponents ? new Set(dirtyComponents) : new Set(Object.keys(world.components) as ComponentName[]);
        for (const system of sortedSystems) {
            if (system.inputs.some(input => dirty.has(input))) {
                try {
                    system.execute(world);
                    system.outputs.forEach(output => dirty.add(output));
                } catch (e) {
                    console.error(`Error executing system: ${system.name}`,metaData,world, system.inputs, system.outputs, e);
                }
            }
        }
    }

    return { update };
}

// Helper function to perform topological sort
function topologicalSort(systems: System[]): System[] {
    const graph = new Map<string, string[]>();
    const inDegree = new Map<string, number>();

    for (const system of systems) {
        graph.set(system.name, []);
        inDegree.set(system.name, 0);
    }

    for (const system of systems) {
        for (const output of system.outputs) {
            for (const otherSystem of systems) {
                if (system === otherSystem) continue;
                if (otherSystem.inputs.includes(output)) {
                    graph.get(system.name)!.push(otherSystem.name);
                    inDegree.set(otherSystem.name, (inDegree.get(otherSystem.name) || 0) + 1);
                }
            }
        }
    }

    const queue: string[] = [];
    for (const [name, degree] of inDegree.entries()) {
        if (degree === 0) {
            queue.push(name);
        }
    }

    const sorted: System[] = [];
    const systemMap = new Map(systems.map(s => [s.name, s]));

    while (queue.length > 0) {
        const name = queue.shift()!;
        sorted.push(systemMap.get(name)!);
        for (const neighborName of graph.get(name) || []) {
            const newDegree = inDegree.get(neighborName)! - 1;
            inDegree.set(neighborName, newDegree);
            if (newDegree === 0) {
                queue.push(neighborName);
            }
        }
    }

    if (sorted.length !== systems.length) {
        throw new Error("Cyclic dependency detected in systems.");
    }

    return sorted;
} 