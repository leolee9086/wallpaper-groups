import type { IndicatorComponent, StyleComponent, TransformComponent } from '../core/component';
import type { KonvaRenderable } from '../systems/geometry.render.system';
import type { Point2D } from '../../../../src/common/types';
import * as Vec2 from '../../../../src/common/vector';
import * as Transform from '../../../../src/common/transform';

/**
 * 
 * @param world 用于创建point类型的konva renderable
 * @returns 
 */
export function createPointRenderable(
    indicator: IndicatorComponent,
    style: StyleComponent,
    transform: TransformComponent | undefined,
    entityId: string,
    pointId: string
): KonvaRenderable {
    const m = transform?.worldMatrix ?? Transform.createIdentity();
    const transformedPoint = Transform.apply(m, indicator.data as Point2D);
    return {
        id: `${pointId}-${entityId}`,
        type: 'circle',
        config: { x: transformedPoint.x, y: transformedPoint.y, radius: 1, fill: style.stroke || style.fill || 'blue' },
    };
}



export function createLineRenderable(
    indicator: IndicatorComponent,
    style: StyleComponent,
    transform: TransformComponent | undefined,
    entityId: string,
    lineId: string
): KonvaRenderable {
    const m = transform?.worldMatrix ?? Transform.createIdentity();
    const transformedPoints = (indicator.data as Point2D[]).map(p => Transform.apply(m, p));
    const color = style.stroke || style.fill || 'blue';

    return {
        id: `${lineId}-${entityId}`,
        type: 'line',
        config: {
            points: transformedPoints.flatMap(p => [p.x, p.y]),
            stroke: color,
            strokeWidth: style.lineWidth || 1.5,
            dash: style.dash,
        },
    };
}

export function createRotationLabelRenderable(
  indicator: IndicatorComponent,
  style: StyleComponent,
  transform: TransformComponent | undefined,
  entityId: string
): KonvaRenderable[] {
  const renderables: KonvaRenderable[] = [];
  const m = transform?.worldMatrix ?? Transform.createIdentity();
  const color = style.stroke || style.fill || 'blue';
  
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

  return renderables;
}

export function createInternalAxesRenderable(
  indicator: IndicatorComponent,
  transform: TransformComponent | undefined,
  entityId: string
): KonvaRenderable[] {
  const renderables: KonvaRenderable[] = [];
  const m = transform?.worldMatrix ?? Transform.createIdentity();

  const { position, u_vec, v_vec, u_style, v_style, origin_style } = indicator.data;
  const transformedPos = Transform.apply(m, position);

  // Render origin point
  renderables.push({
    id: `indicator-origin-${entityId}`,
    type: 'circle',
    config: { x: transformedPos.x, y: transformedPos.y, radius: origin_style?.radius || 1.5, fill: origin_style?.fill || 'black' },
  });

  // Render U vector
  const u_start = transformedPos;
  const u_end = Transform.apply(m, Vec2.add(position, u_vec));
  renderables.push({
    id: `indicator-u-axis-${entityId}`,
    type: 'line',
    config: {
      points: [u_start.x, u_start.y, u_end.x, u_end.y],
      stroke: u_style?.stroke || 'green',
      strokeWidth: u_style?.lineWidth || 1,
      dash: u_style?.dash,
    },
  });

  // Render V vector
  const v_start = transformedPos;
  const v_end = Transform.apply(m, Vec2.add(position, v_vec));
   renderables.push({
    id: `indicator-v-axis-${entityId}`,
    type: 'line',
    config: {
      points: [v_start.x, v_start.y, v_end.x, v_end.y],
      stroke: v_style?.stroke || 'red',
      strokeWidth: v_style?.lineWidth || 1,
      dash: v_style?.dash,
    },
  });

  return renderables;
}