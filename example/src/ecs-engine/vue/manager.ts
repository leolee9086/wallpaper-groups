import type { World } from '../core/types';
import type { Point2D } from '../../../../src/common/types';
import type { GraphicBlueprint } from '../../../../src/common/asset';
import type { WallpaperCalculator } from '../../wallpaper-data';
import * as EntityManager from '../core/entityManager';
import * as Vec2 from '../../../../src/common/vector';
import * as Transform from '../../../../src/common/transform';
import { instantiateBlueprint } from '../instantiation';
import type { ComponentName } from '../core/types';

const INPUT_STATE_ENTITY_ID = -1;

function calculateGridRange(width: number, height: number, basis1: Point2D, basis2: Point2D): { minI: number, maxI: number, minJ: number, maxJ: number } {
    const det = basis1.x * basis2.y - basis2.x * basis1.y;
    if (Math.abs(det) < 1e-6) {
        return { minI: -2, maxI: 2, minJ: -2, maxJ: 2 };
    }
    const invDet = 1 / det;
    const invBasis = [
        [invDet * basis2.y, -invDet * basis2.x],
        [-invDet * basis1.y, invDet * basis1.x]
    ];
    const toGridCoords = (p: Point2D) => ({
        i: invBasis[0][0] * p.x + invBasis[0][1] * p.y,
        j: invBasis[1][0] * p.x + invBasis[1][1] * p.y,
    });
    const corners = [
        { x: -width / 2, y: -height / 2 },
        { x:  width / 2, y: -height / 2 },
        { x:  width / 2, y:  height / 2 },
        { x: -width / 2, y:  height / 2 },
    ];
    const gridCorners = corners.map(toGridCoords);
    const minI = Math.floor(Math.min(...gridCorners.map(c => c.i)));
    const maxI = Math.ceil(Math.max(...gridCorners.map(c => c.i)));
    const minJ = Math.floor(Math.min(...gridCorners.map(c => c.j)));
    const maxJ = Math.ceil(Math.max(...gridCorners.map(c => c.j)));
    return { minI: minI - 1, maxI: maxI + 1, minJ: minJ - 1, maxJ: maxJ + 1 };
}

export function rebuildWorldFromProps(
    world: World,
    calculator: WallpaperCalculator,
    basis: { basis1: Point2D; basis2: Point2D },
    width: number,
    height: number
): void {
    // Clear existing entities and components, except special ones if any.
    // This is a simplified reset. A more robust engine might have a dedicated reset function.
    world.entities.clear();
    Object.values(world.components).forEach(map => map.clear());
    world.nextEntityId = 0;

    // Create the singleton entity for input state
    EntityManager.setComponent(world, INPUT_STATE_ENTITY_ID, 'inputState', { hoveredEntityId: null });

    // 兼容新版calculator返回{ blueprint, tilingUnitNode, indicatorNodes }结构
    let assetBlueprint: GraphicBlueprint;
    let tilingUnitNode: GraphicBlueprint | undefined;
    let indicatorNodes: GraphicBlueprint[] | undefined;
    const result = calculator(basis) as any;
    if ('blueprint' in result && 'tilingUnitNode' in result) {
        assetBlueprint = result.blueprint as GraphicBlueprint;
        tilingUnitNode = result.tilingUnitNode as GraphicBlueprint;
        indicatorNodes = result.indicatorNodes as GraphicBlueprint[];
    } else {
        assetBlueprint = result as GraphicBlueprint;
        tilingUnitNode = undefined;
        indicatorNodes = undefined;
    }
    const gridRange = calculateGridRange(width, height, basis.basis1, basis.basis2);

    for (let i = gridRange.minI; i <= gridRange.maxI; i++) {
        for (let j = gridRange.minJ; j <= gridRange.maxJ; j++) {
            const latticeTranslation = Vec2.add(Vec2.scale(basis.basis1, i), Vec2.scale(basis.basis2, j));
            const rootEntityId = instantiateBlueprint(world, assetBlueprint);
            const transform = EntityManager.getComponent(world, rootEntityId, 'transforms');
            if (transform) {
                transform.matrix = Transform.multiply(
                    Transform.createTranslation(latticeTranslation.x, latticeTranslation.y),
                    transform.matrix
                );
            }
            // 只在主格（0,0）实例化tilingUnitNode和indicatorNodes
            if (i === 0 && j === 0) {
                if (tilingUnitNode) {
                    const tilingEntityId = instantiateBlueprint(world, tilingUnitNode);
                    // tilingUnitNode默认在原点，无需平移
                }
                if (indicatorNodes) {
                    for (const indicatorNode of indicatorNodes) {
                        const indicatorEntityId = instantiateBlueprint(world, indicatorNode);
                        // indicatorNode默认在原点，无需平移
                    }
                }
            }
        }
    }
}

export function updateHoveredEntity(world: World, entityId: number | null): ComponentName {
    EntityManager.setComponent(world, INPUT_STATE_ENTITY_ID, 'inputState', { hoveredEntityId: entityId });
    return 'inputState';
} 