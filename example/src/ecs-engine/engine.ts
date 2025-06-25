import type { System, World, ComponentName } from './core/types';

/**
 * Creates a new, dependency-aware ECS engine.
 * @param systems An array of systems with declared inputs and outputs.
 * @returns An engine object with a smart `update` method.
 * @throws If a cyclic dependency is detected between systems.
 */
export function createEngine(systems: System[]) {
    // 1. Topologically sort systems based on dependencies (inputs/outputs)
    const { sorted, graph } = topologicalSort(systems);
    console.log("Systems sorted topologically:", sorted.map(s => s.name));

    /**
     * Executes only the necessary systems based on a set of changed (dirty) components.
     * @param world The current state of the world.
     * @param dirtyComponents A set of component names that have changed since the last update.
     *                      If not provided, a full update of all systems is performed.
     */
    function update(world: World, dirtyComponents?: Set<ComponentName>): void {
        const dirty: Set<ComponentName> = dirtyComponents ? new Set(dirtyComponents) : new Set(Object.keys(world.components) as ComponentName[]);

        for (const system of sorted) {
            // A system should run if any of its inputs are dirty.
            const shouldRun = system.inputs.some(input => dirty.has(input));

            if (shouldRun) {
                // console.log(`Executing system: ${system.name} due to dirty inputs:`, system.inputs.filter(i => dirty.has(i)));
                try {
                    system.execute(world);
                    // After execution, mark all its outputs as dirty for subsequent systems.
                    system.outputs.forEach(output => dirty.add(output));
                } catch (e) {
                    console.error(`Error executing system: ${system.name}`, e);
                }
            }
        }
    }

    return { update };
}

// Helper function to perform topological sort
function topologicalSort(systems: System[]): { sorted: System[], graph: Map<ComponentName, ComponentName[]> } {
    const graph = new Map<ComponentName, ComponentName[]>();
    const inDegree = new Map<ComponentName, number>();
    const nameToSystem = new Map<ComponentName, System>();

    for (const system of systems) {
        const name = system.name as ComponentName;
        graph.set(name, []);
        inDegree.set(name, 0);
        nameToSystem.set(name, system);
    }

    for (const system of systems) {
        const name = system.name as ComponentName;
        for (const output of system.outputs) {
            for (const otherSystem of systems) {
                if (system === otherSystem) continue;
                if (otherSystem.inputs.includes(output)) {
                    const otherName = otherSystem.name as ComponentName;
                    graph.get(name)!.push(otherName);
                    inDegree.set(otherName, (inDegree.get(otherName) || 0) + 1);
                }
            }
        }
    }

    const queue: ComponentName[] = [];
    for (const [name, degree] of inDegree.entries()) {
        if (degree === 0) {
            queue.push(name);
        }
    }

    const sorted: System[] = [];
    while (queue.length > 0) {
        const name = queue.shift()!;
        sorted.push(nameToSystem.get(name)!);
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

    return { sorted, graph };
} 