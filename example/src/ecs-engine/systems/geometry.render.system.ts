import type { World } from '../core/world';
import * as Transform from '../../../../src/common/transform';
import type { Point2D } from '../../../../src/common/types';

// This defines what a renderable object for Konva looks like.
export interface KonvaRenderable {
    id: string; // Unique key for Vue's v-for
    type: 'path' | 'line' | 'circle' | 'text';
    config: any; // Konva config object
    metadata?: any; // Metadata for the renderable object
}

export function updateGeometrySystem(world: World): KonvaRenderable[] {
    const renderables: KonvaRenderable[] = [];

    for (const entityId of world.entities) {
        if (
            world.components.geometries.has(entityId) &&
            world.components.transforms.has(entityId)
        ) {
            const geometry = world.components.geometries.get(entityId)!;
            const transform = world.components.transforms.get(entityId)!;
            const style = world.components.styles.get(entityId) ?? {};
            const m = transform.worldMatrix ?? Transform.createIdentity();

            // --- PATH ---
            if (geometry.shape === 'path' && Array.isArray(geometry.data)) {
                const transformedPoints = geometry.data.map((p: Point2D) => Transform.apply(m, p));
                const pathData = transformedPoints
                    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                    .join(' ');

                renderables.push({
                    id: `geom-path-${entityId}`,
                    type: 'path',
                    config: {
                        data: pathData,
                        stroke: style.stroke || 'black',
                        strokeWidth: style.lineWidth,
                        fill: style.fill || 'transparent',
                        closed: false,
                    },
                });
                
            }
            else if (geometry.shape === 'polygon' && Array.isArray(geometry.data)) {
                const transformedPoints = geometry.data.map((p: Point2D) => Transform.apply(m, p));
            
                const pathData = transformedPoints.concat(transformedPoints[0])
                    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                    .join(' ');
                renderables.push({
                    id: `geom-polygon-${entityId}`,
                    type: 'path',
                    config: {
                        data: pathData,
                        stroke: style.stroke || 'black',
                        strokeWidth: style.lineWidth,
                        fill: style.fill || 'transparent',
                        closed: true, 
                    },
                });
            }
            // --- LINE ---
            else if (geometry.shape === 'line' && Array.isArray(geometry.data)) {
                const transformedPoints = geometry.data.map((p: Point2D) => Transform.apply(m, p));
                renderables.push({
                    id: `geom-line-${entityId}`,
                    type: 'line',
                    config: {
                        points: transformedPoints.flatMap(p => [p.x, p.y]),
                        stroke: style.stroke || 'black',
                        strokeWidth: style.lineWidth,
                        dash: style.dash,
                    }
                });
            }
            // --- POINT (as a Circle) ---
            else if (geometry.shape === 'point' && geometry.data) {
                const transformedPoint = Transform.apply(m, geometry.data as Point2D);
                renderables.push({
                    id: `geom-point-${entityId}`,
                    type: 'circle',
                    config: {
                        x: transformedPoint.x,
                        y: transformedPoint.y,
                        radius: 3, // Default radius for a point
                        fill: style.fill || 'black',
                    }
                });
            }
        }
    }

    return renderables;
} 