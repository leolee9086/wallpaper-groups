import type { KonvaRenderable, RenderPrimitive, StyleComponent } from '../../core/types';
import type { TransformMatrix } from '../../../../../src/common/types';
import { 
  createKonvaCircle, 
  createKonvaLine, 
  createKonvaPath, 
  createKonvaPolygon,
  createKonvaRect,
  createKonvaText
} from './forKonva';

// 渲染器类型枚举
export type RendererType = 'konva' | 'webgl' | 'canvas2d';

// 导出Konva渲染器的所有函数
export * from './forKonva';

/**
 * 创建Konva渲染对象的主工厂函数
 * @param primitive 渲染图元
 * @param transform 变换矩阵
 * @param style 样式配置
 * @param entityId 实体ID
 * @param blueprintId 蓝图ID
 * @param idSuffix ID后缀
 * @returns Konva渲染对象
 */
export function createKonvaRenderable(
  primitive: RenderPrimitive,
  transform: TransformMatrix,
  style: StyleComponent,
  entityId: number,
  blueprintId?: string,
  idSuffix?: string
): KonvaRenderable {
  const id = `${entityId}-${primitive.type}${idSuffix ? `-${idSuffix}` : ''}`;
  

  
  switch (primitive.type) {
    case 'circle':
      return createKonvaCircle(id, entityId, blueprintId, primitive, transform, style);
    case 'line':
      return createKonvaLine(id, entityId, blueprintId, primitive, transform, style);
    case 'path':
      return createKonvaPath(id, entityId, blueprintId, primitive, transform, style);
    case 'polygon':
      return createKonvaPolygon(id, entityId, blueprintId, primitive, transform, style);
    case 'rect':
      return createKonvaRect(id, entityId, blueprintId, primitive, transform, style);
    case 'text':
      return createKonvaText(id, entityId, blueprintId, primitive, transform, style);
    default:
      throw new Error(`Unsupported primitive type: ${primitive.type}`);
  }
}

/**
 * 创建渲染对象的主工厂函数（支持多渲染器）
 * @param rendererType 渲染器类型
 * @param primitive 渲染图元
 * @param transform 变换矩阵
 * @param style 样式配置
 * @param entityId 实体ID
 * @param blueprintId 蓝图ID
 * @param idSuffix ID后缀
 * @returns 渲染对象
 */
export function createRenderable(
  rendererType: RendererType,
  primitive: RenderPrimitive,
  transform: TransformMatrix,
  style: StyleComponent,
  entityId: number,
  blueprintId?: string,
  idSuffix?: string
): KonvaRenderable {
  switch (rendererType) {
    case 'konva':
      return createKonvaRenderable(primitive, transform, style, entityId, blueprintId, idSuffix);
    case 'webgl':
      throw new Error('WebGL renderer not implemented yet');
    case 'canvas2d':
      throw new Error('Canvas2D renderer not implemented yet');
    default:
      throw new Error(`Unsupported renderer type: ${rendererType}`);
  }
} 