import type { World } from '../core/world';
import type { KonvaRenderable } from './geometry.render.system';
import * as Transform from '../../../../src/common/transform';
import type { Point2D } from '../../../../src/common/types';

export function updateIndicatorSystem(world: World): KonvaRenderable[] {
  const renderables: KonvaRenderable[] = [];

  for (const entityId of world.entities) {
    if (world.components.indicators.has(entityId)) {
      const indicator = world.components.indicators.get(entityId)!;
      const transform = world.components.transforms.get(entityId);
      const style = world.components.styles.get(entityId) ?? {};
      const color = style.stroke || style.fill || 'blue';
      const m = transform?.worldMatrix ?? Transform.createIdentity();

      switch (indicator.shape) {
        case 'point': {
          const transformedPoint = Transform.apply(m, indicator.data as Point2D);
          renderables.push({
            id: `indicator-point-${entityId}`,
            type: 'circle',
            config: { x: transformedPoint.x, y: transformedPoint.y, radius: 1, fill: color },
          });
          break;
        }
        case 'line': {
          const transformedPoints = (indicator.data as Point2D[]).map(p => Transform.apply(m, p));
          renderables.push({
            id: `indicator-line-${entityId}`,
            type: 'line',
            config: {
              points: transformedPoints.flatMap(p => [p.x, p.y]),
              stroke: color,
              strokeWidth: style.lineWidth || 1.5,
              dash: style.dash,
            },
          });
          break;
        }
        case 'rotation_label': {
          const { position, startAngle, endAngle } = indicator.data as { position: Point2D, startAngle: number, endAngle: number };
          const transformedPos = Transform.apply(m, position);
          
          // Render the center point
          renderables.push({
            id: `indicator-dot-${entityId}`,
            type: 'circle',
            config: { x: transformedPos.x, y: transformedPos.y, radius: 2, fill: color },
          });

          // Render the arc symbol
          const radius = 8;
          const startRad = (startAngle - 90) * (Math.PI / 180); // Offset by -90 to start from the top
          const endRad = (endAngle - 90) * (Math.PI / 180);
          
          const startX = radius * Math.cos(startRad);
          const startY = radius * Math.sin(startRad);
          const endX = radius * Math.cos(endRad);
          const endY = radius * Math.sin(endRad);

          // Determine arc sweep flag based on angle difference
          const largeArcFlag = (endAngle - startAngle) <= 180 ? '0' : '1';

          const pathData = `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`;
          
          // Arrowhead logic
          const arrowAngle = Math.atan2(endY, endX);
          const arrowLength = 4;
          const arrowWingAngle = Math.PI / 6; // 30 degrees for arrowhead wings

          const arrowX1 = endX - arrowLength * Math.cos(arrowAngle - arrowWingAngle);
          const arrowY1 = endY - arrowLength * Math.sin(arrowAngle - arrowWingAngle);
          const arrowX2 = endX - arrowLength * Math.cos(arrowAngle + arrowWingAngle);
          const arrowY2 = endY - arrowLength * Math.sin(arrowAngle + arrowWingAngle);
          
          const arrowPath = ` M ${arrowX1} ${arrowY1} L ${endX} ${endY} L ${arrowX2} ${arrowY2}`;

          renderables.push({
            id: `indicator-symbol-${entityId}`,
            type: 'path',
            config: { x: transformedPos.x, y: transformedPos.y, data: pathData + arrowPath, stroke: color, strokeWidth: 1.5 },
          });
          break;
        }
        // @TODO: Handle other shapes like path, circle for indicators
      }
    }
  }

  return renderables;
} 