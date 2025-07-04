import type { RenderPrimitive, StyleComponent } from '../../core/types';
import type { Point2D } from '../../../../../src/common/types';

/**
 * 创建几何线条图元
 * @param data 线条数据（Point2D数组）
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
export function createLineGeomPrimitive(data: any, style?: StyleComponent, idSuffix?: string): RenderPrimitive {
  return {
    type: 'line',
    data: data as Point2D[],
    style,
    idSuffix: idSuffix || 'geom-line',
  };
}

/**
 * 创建几何点图元
 * @param data 点数据（Point2D）
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
export function createPointGeomPrimitive(data: any, style?: StyleComponent, idSuffix?: string): RenderPrimitive {
  return {
    type: 'circle',
    data: {
      center: data as Point2D,
      radius: 3, // 几何点的默认半径
    },
    style,
    idSuffix: idSuffix || 'geom-point',
  };
}

/**
 * 创建几何路径图元
 * @param data 路径数据（Point2D数组）
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
export function createPathGeomPrimitive(data: any, style?: StyleComponent, idSuffix?: string): RenderPrimitive {
  return {
    type: 'path',
    data: data as Point2D[],
    style,
    idSuffix: idSuffix || 'geom-path',
  };
}

/**
 * 创建几何多边形图元
 * @param data 多边形数据（Point2D数组）
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
export function createPolygonGeomPrimitive(data: any, style?: StyleComponent, idSuffix?: string): RenderPrimitive {
  return {
    type: 'polygon',
    data: data as Point2D[],
    style,
    idSuffix: idSuffix || 'geom-polygon',
  };
} 