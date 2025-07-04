import type { RenderPrimitive, StyleComponent } from '../../core/types';
import type { Point2D } from '../../../../../src/common/types';

/**
 * 创建点图元
 * @param data 点数据（Point2D）
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
export function createPointPrimitive(data: any, style: StyleComponent, idSuffix: string): RenderPrimitive {
  return {
    type: 'circle',
    data: { center: data as Point2D, radius: 1 },
    style: { fill: style.stroke || style.fill || 'blue' },
    idSuffix: idSuffix,
  };
}

/**
 * 创建线条图元
 * @param data 线条数据（Point2D数组）
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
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

/**
 * 创建路径图元
 * @param data 路径数据（Point2D数组）
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
export function createPathPrimitive(data: any, style?: StyleComponent, idSuffix?: string): RenderPrimitive {
  return {
    type: 'path',
    data: data as Point2D[],
    style,
    idSuffix: idSuffix || 'geom-path',
  };
}

/**
 * 创建多边形图元
 * @param data 多边形数据（Point2D数组）
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
export function createPolygonPrimitive(data: any, style?: StyleComponent, idSuffix?: string): RenderPrimitive {
  return {
    type: 'polygon',
    data: data as Point2D[],
    style,
    idSuffix: idSuffix || 'geom-polygon',
  };
} 