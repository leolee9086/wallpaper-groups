import type { RenderPrimitive, StyleComponent } from '../core/types';
import type { Point2D, Vector } from '../../../../src/common/types';
import * as Vec2 from '../../../../src/common/vector';

export function createPointPrimitive(data: any, style: StyleComponent, idSuffix: string): RenderPrimitive {
  return {
    type: 'circle',
    data: { center: data as Point2D, radius: 1 },
    style: { fill: style.stroke || style.fill || 'blue' },
    idSuffix: idSuffix,
  };
}

export function createLinePrimitive(data: any, style: StyleComponent, idSuffix: string): RenderPrimitive {
  return {
    type: 'line',
    data: data as Point2D[],
    style: {
      stroke: style.stroke || style.fill || 'blue',
      lineWidth: style.lineWidth || 1.5,
      dash: style.dash,
    },
    idSuffix,
  };
}

export function createRotationLabelPrimitives(data: any, style: StyleComponent): RenderPrimitive[] {
  const { position, startAngle, endAngle } = data as { position: Point2D, startAngle: number, endAngle: number };
  const color = style.stroke || style.fill || 'blue';
  
  const primitives: RenderPrimitive[] = [];

  // Center point
  primitives.push({
    type: 'circle',
    data: { center: position, radius: 2 },
    style: { fill: color },
    idSuffix: 'indicator-dot'
  });

  // Arc symbol (approximated with line segments)
  const radius = 8;
  const segments = 20;
  const angleStep = (endAngle - startAngle) / segments;
  const arcPoints: Point2D[] = [];
  for (let i = 0; i <= segments; i++) {
    const angle = startAngle + i * angleStep;
    const rad = (angle - 90) * (Math.PI / 180);
    arcPoints.push({
      x: position.x + radius * Math.cos(rad),
      y: position.y + radius * Math.sin(rad)
    });
  }
  primitives.push({ type: 'path', data: arcPoints, style: { stroke: color, lineWidth: 1.5 }, idSuffix: 'indicator-arc' });
  
  // Arrowhead at the end of the arc
  const endOfArc = arcPoints[arcPoints.length - 1];
  const secondLast = arcPoints[arcPoints.length - 2];
  const arrowAngle = Math.atan2(endOfArc.y - secondLast.y, endOfArc.x - secondLast.x);
  const arrowLength = 4;
  const arrowWingAngle = Math.PI / 6;

  const arrowP1 = {
      x: endOfArc.x - arrowLength * Math.cos(arrowAngle - arrowWingAngle),
      y: endOfArc.y - arrowLength * Math.sin(arrowAngle - arrowWingAngle)
  };
  const arrowP2 = {
      x: endOfArc.x - arrowLength * Math.cos(arrowAngle + arrowWingAngle),
      y: endOfArc.y - arrowLength * Math.sin(arrowAngle + arrowWingAngle)
  };

  primitives.push({ type: 'line', data: [arrowP1, endOfArc], style: { stroke: color, lineWidth: 1.5 }, idSuffix: 'indicator-arrow1' });
  primitives.push({ type: 'line', data: [arrowP2, endOfArc], style: { stroke: color, lineWidth: 1.5 }, idSuffix: 'indicator-arrow2' });

  return primitives;
}

export function createInternalAxesPrimitives(data: any): RenderPrimitive[] {
  const { position, u_vec, v_vec, u_style, v_style, origin_style } = data as {
    position: Point2D,
    u_vec: Vector,
    v_vec: Vector,
    u_style?: StyleComponent,
    v_style?: StyleComponent,
    origin_style?: { radius?: number, fill?: string }
  };
  
  const primitives: RenderPrimitive[] = [];
  const arrowLength = 4;
  const arrowWingAngle = Math.PI / 6; // 30 degrees
  const labelOffset = 5;

  // Origin point
  primitives.push({
    type: 'circle',
    data: { center: position, radius: origin_style?.radius || 1.5 },
    style: { fill: origin_style?.fill || 'black' },
    idSuffix: 'indicator-origin',
  });

  // --- U Vector ---
  const u_end = Vec2.add(position, u_vec);
  const u_color = u_style?.stroke || 'green';
  const u_axis_style = { stroke: u_color, lineWidth: u_style?.lineWidth || 1, dash: u_style?.dash };
  const u_arrow_style = { stroke: u_color, lineWidth: u_style?.lineWidth || 1 };
  
  primitives.push({ type: 'line', data: [position, u_end], style: u_axis_style, idSuffix: 'indicator-u-axis' });
  
  const u_angle = Math.atan2(u_vec.y, u_vec.x);
  const u_arrow_p1 = { x: u_end.x - arrowLength * Math.cos(u_angle - arrowWingAngle), y: u_end.y - arrowLength * Math.sin(u_angle - arrowWingAngle) };
  const u_arrow_p2 = { x: u_end.x - arrowLength * Math.cos(u_angle + arrowWingAngle), y: u_end.y - arrowLength * Math.sin(u_angle + arrowWingAngle) };
  primitives.push({ type: 'line', data: [u_arrow_p1, u_end], style: u_arrow_style, idSuffix: 'indicator-u-arrow1' });
  primitives.push({ type: 'line', data: [u_arrow_p2, u_end], style: u_arrow_style, idSuffix: 'indicator-u-arrow2' });
  
  const u_label_pos = Vec2.add(u_end, Vec2.scale(Vec2.normalize(u_vec), labelOffset));
  primitives.push({ type: 'text', data: { text: 'U', position: u_label_pos }, style: { fontSize: 10, fontStyle: 'bold', fill: u_color, offsetX: 5, offsetY: 5 }, idSuffix: 'indicator-u-label' });

  // --- V Vector ---
  const v_end = Vec2.add(position, v_vec);
  const v_color = v_style?.stroke || 'red';
  const v_axis_style = { stroke: v_color, lineWidth: v_style?.lineWidth || 1, dash: v_style?.dash };
  const v_arrow_style = { stroke: v_color, lineWidth: v_style?.lineWidth || 1 };
  
  primitives.push({ type: 'line', data: [position, v_end], style: v_axis_style, idSuffix: 'indicator-v-axis' });
  
  const v_angle = Math.atan2(v_vec.y, v_vec.x);
  const v_arrow_p1 = { x: v_end.x - arrowLength * Math.cos(v_angle - arrowWingAngle), y: v_end.y - arrowLength * Math.sin(v_angle - arrowWingAngle) };
  const v_arrow_p2 = { x: v_end.x - arrowLength * Math.cos(v_angle + arrowWingAngle), y: v_end.y - arrowLength * Math.sin(v_angle + arrowWingAngle) };
  primitives.push({ type: 'line', data: [v_arrow_p1, v_end], style: v_arrow_style, idSuffix: 'indicator-v-arrow1' });
  primitives.push({ type: 'line', data: [v_arrow_p2, v_end], style: v_arrow_style, idSuffix: 'indicator-v-arrow2' });
  
  const v_label_pos = Vec2.add(v_end, Vec2.scale(Vec2.normalize(v_vec), labelOffset));
  primitives.push({ type: 'text', data: { text: 'V', position: v_label_pos }, style: { fontSize: 10, fontStyle: 'bold', fill: v_color, offsetX: 5, offsetY: 5 }, idSuffix: 'indicator-v-label' });

  return primitives;
}

// --- Geometry Primitives ---

export function createPathPrimitive(data: any, style?: StyleComponent): RenderPrimitive {
  return {
    type: 'path',
    data: data as Point2D[],
    style,
    idSuffix: 'geom-path',
  };
}

export function createPolygonPrimitive(data: any, style?: StyleComponent): RenderPrimitive {
  return {
    type: 'polygon',
    data: data as Point2D[],
    style,
    idSuffix: 'geom-polygon',
  };
}

export function createLineGeomPrimitive(data: any, style?: StyleComponent): RenderPrimitive {
  return {
    type: 'line',
    data: data as Point2D[],
    style,
    idSuffix: 'geom-line',
  };
}

export function createPointGeomPrimitive(data: any, style?: StyleComponent): RenderPrimitive {
  return {
    type: 'circle',
    data: {
      center: data as Point2D,
      radius: 3, // Default radius for a point
    },
    style,
    idSuffix: 'geom-point',
  };
}

// --- Motif Primitives ---

export function createMotifLabelPrimitive(): RenderPrimitive {
  return {
    type: 'text',
    data: {
      text: '6',
      position: { x: 0, y: 0 }, // Position in local space
    },
    style: {
      fontSize: 12,
      fontFamily: 'sans-serif',
      fontStyle: 'bold',
      fill: '#E63946',
      offsetX: 6, // Center the text roughly on its position
      offsetY: 6,
    },
    idSuffix: 'motif-label',
  };
} 