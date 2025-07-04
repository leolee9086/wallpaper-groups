import type { RenderPrimitive, StyleComponent } from '../../core/types';
import type { Point2D, Vector } from '../../../../../src/common/types';
import * as Vec2 from '../../../../../src/common/vector';

/**
 * 创建旋转标签图元组
 * @param data 旋转标签数据 { position: Point2D, startAngle: number, endAngle: number }
 * @param style 样式配置
 * @returns 渲染图元数组
 */
export function createRotationLabelPrimitives(data: any, style: StyleComponent): RenderPrimitive[] {
  const { position, startAngle, endAngle } = data as { position: Point2D, startAngle: number, endAngle: number };
  const color = style.stroke || style.fill || 'blue';
  
  const primitives: RenderPrimitive[] = [];

  // 中心点
  primitives.push({
    type: 'circle',
    data: { center: position, radius: 2 },
    style: { fill: color },
    idSuffix: 'indicator-dot'
  });

  // 弧线符号（用线段近似）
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
  
  // 弧线末端的箭头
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

/**
 * 创建内部坐标轴图元组
 * @param data 内部坐标轴数据
 * @returns 渲染图元数组
 */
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
  const arrowWingAngle = Math.PI / 6; // 30度
  const labelOffset = 5;

  // 原点
  primitives.push({
    type: 'circle',
    data: { center: position, radius: origin_style?.radius || 1.5 },
    style: { fill: origin_style?.fill || 'black' },
    idSuffix: 'indicator-origin',
  });

  // --- U 向量 ---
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

  // --- V 向量 ---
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

/**
 * 创建镜像标记图元组
 * @param data 镜像标记数据 { axis: Point2D[], type: 'mirror' | 'glide', direction?: string }
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元数组
 */
export function createMirrorSymbolPrimitive(data: any, style: StyleComponent, idSuffix: string): RenderPrimitive[] {
  const { axis, type } = data as { axis: Point2D[], type: 'mirror' | 'glide', direction?: string };
  const primitives: RenderPrimitive[] = [];
  
  // 1. 主轴线
  const lineStyle = {
    stroke: style.stroke || (type === 'mirror' ? 'red' : 'blue'),
    lineWidth: style.lineWidth || 2,
    dash: type === 'glide' ? [5, 5] : undefined,
  };
  
  primitives.push({
    type: 'line',
    data: axis,
    style: lineStyle,
    idSuffix: `${idSuffix}-axis`
  });
  
  // 2. 箭头标记
  const arrowLength = 8;
  const arrowAngle = Math.PI / 6; // 30度
  const midPoint = {
    x: (axis[0].x + axis[1].x) / 2,
    y: (axis[0].y + axis[1].y) / 2
  };
  
  // 计算垂直于轴线的方向
  const axisVector = { x: axis[1].x - axis[0].x, y: axis[1].y - axis[0].y };
  const perpVector = { x: -axisVector.y, y: axisVector.x };
  const perpAngle = Math.atan2(perpVector.y, perpVector.x);
  
  // 计算箭头端点
  const arrowP1 = {
    x: midPoint.x + arrowLength * Math.cos(perpAngle - arrowAngle),
    y: midPoint.y + arrowLength * Math.sin(perpAngle - arrowAngle)
  };
  const arrowP2 = {
    x: midPoint.x + arrowLength * Math.cos(perpAngle + arrowAngle),
    y: midPoint.y + arrowLength * Math.sin(perpAngle + arrowAngle)
  };
  
  // 绘制箭头
  primitives.push({
    type: 'line',
    data: [arrowP1, midPoint],
    style: lineStyle,
    idSuffix: `${idSuffix}-arrow1`
  });
  
  primitives.push({
    type: 'line',
    data: [arrowP2, midPoint],
    style: lineStyle,
    idSuffix: `${idSuffix}-arrow2`
  });
  
  // 3. 文字标签
  const label = type === 'mirror' ? 'm' : 'g';
  const labelOffset = 12;
  const labelPos = {
    x: midPoint.x + labelOffset * Math.cos(perpAngle),
    y: midPoint.y + labelOffset * Math.sin(perpAngle)
  };
  
  primitives.push({
    type: 'text',
    data: { text: label, position: labelPos },
    style: { 
      fontSize: 12, 
      fontStyle: 'bold', 
      fill: lineStyle.stroke,
      offsetX: 6,
      offsetY: 6
    },
    idSuffix: `${idSuffix}-label`
  });
  
  return primitives;
}

/**
 * 创建滑移反射标记图元组
 * @param data 滑移反射标记数据 { axis: Point2D[], glideVector: Point2D }
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元数组
 */
export function createGlideReflectionPrimitive(data: any, style: StyleComponent, idSuffix: string): RenderPrimitive[] {
  const { axis, glideVector } = data as { axis: Point2D[], glideVector: Point2D };
  const primitives: RenderPrimitive[] = [];
  
  // 1. 滑移轴线（虚线）
  primitives.push({
    type: 'line',
    data: axis,
    style: {
      stroke: style.stroke || 'blue',
      lineWidth: style.lineWidth || 2,
      dash: [8, 4], // 滑移反射用虚线
    },
    idSuffix: `${idSuffix}-axis`
  });
  
  // 2. 滑移向量箭头
  const midPoint = {
    x: (axis[0].x + axis[1].x) / 2,
    y: (axis[0].y + axis[1].y) / 2
  };
  
  const arrowLength = 10;
  const arrowAngle = Math.PI / 6;
  const glideAngle = Math.atan2(glideVector.y, glideVector.x);
  
  const arrowP1 = {
    x: midPoint.x + arrowLength * Math.cos(glideAngle - arrowAngle),
    y: midPoint.y + arrowLength * Math.sin(glideAngle - arrowAngle)
  };
  const arrowP2 = {
    x: midPoint.x + arrowLength * Math.cos(glideAngle + arrowAngle),
    y: midPoint.y + arrowLength * Math.sin(glideAngle + arrowAngle)
  };
  
  primitives.push({
    type: 'line',
    data: [arrowP1, midPoint],
    style: { stroke: style.stroke || 'blue', lineWidth: style.lineWidth || 2 },
    idSuffix: `${idSuffix}-arrow1`
  });
  
  primitives.push({
    type: 'line',
    data: [arrowP2, midPoint],
    style: { stroke: style.stroke || 'blue', lineWidth: style.lineWidth || 2 },
    idSuffix: `${idSuffix}-arrow2`
  });
  
  // 3. 滑移向量标签
  const labelPos = {
    x: midPoint.x + glideVector.x / 2,
    y: midPoint.y + glideVector.y / 2
  };
  
  primitives.push({
    type: 'text',
    data: { text: 'g', position: labelPos },
    style: { 
      fontSize: 12, 
      fontStyle: 'bold', 
      fill: style.stroke || 'blue',
      offsetX: 6,
      offsetY: 6
    },
    idSuffix: `${idSuffix}-label`
  });
  
  return primitives;
} 