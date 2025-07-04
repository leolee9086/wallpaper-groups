import type { RenderPrimitive, StyleComponent } from '../../core/types';
import type { Point2D } from '../../../../../src/common/types';

/**
 * 创建主题标签图元
 * @param data 主题标签数据
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
export function createMotifLabelPrimitive(data?: any, style?: StyleComponent, idSuffix?: string): RenderPrimitive {
  return {
    type: 'text',
    data: {
      text: data?.text || '6',
      position: data?.position || { x: 0, y: 0 }, // 本地坐标系中的位置
    },
    style: {
      fontSize: style?.fontSize || 12,
      fontFamily: style?.fontFamily || 'sans-serif',
      fontStyle: style?.fontStyle || 'bold',
      fill: style?.fill || '#E63946',
      offsetX: style?.offsetX || 6, // 大致居中文本
      offsetY: style?.offsetY || 6,
    },
    idSuffix: idSuffix || 'motif-label',
  };
}

/**
 * 创建主题符号图元
 * @param data 主题符号数据 { symbol: string, position: Point2D, size?: number }
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
export function createMotifSymbolPrimitive(data: any, style?: StyleComponent, idSuffix?: string): RenderPrimitive {
  const { symbol, position, size = 1 } = data as { symbol: string, position: Point2D, size?: number };
  
  return {
    type: 'text',
    data: {
      text: symbol,
      position: position,
    },
    style: {
      fontSize: (style?.fontSize || 16) * size,
      fontFamily: style?.fontFamily || 'serif',
      fontStyle: style?.fontStyle || 'bold',
      fill: style?.fill || '#2A2A2A',
      offsetX: style?.offsetX || 8,
      offsetY: style?.offsetY || 8,
    },
    idSuffix: idSuffix || 'motif-symbol',
  };
}

/**
 * 创建主题几何图元
 * @param data 主题几何数据 { shape: 'circle' | 'square' | 'triangle', position: Point2D, size?: number }
 * @param style 样式配置
 * @param idSuffix ID后缀
 * @returns 渲染图元
 */
export function createMotifGeometryPrimitive(data: any, style?: StyleComponent, idSuffix?: string): RenderPrimitive {
  const { shape, position, size = 1 } = data as { shape: 'circle' | 'square' | 'triangle', position: Point2D, size?: number };
  
  const baseSize = 8 * size;
  
  switch (shape) {
    case 'circle':
      return {
        type: 'circle',
        data: { center: position, radius: baseSize },
        style: {
          fill: style?.fill || '#E63946',
          stroke: style?.stroke || '#2A2A2A',
          lineWidth: style?.lineWidth || 1,
        },
        idSuffix: idSuffix || 'motif-circle',
      };
      
    case 'square':
      const halfSize = baseSize / 2;
      const squarePoints = [
        { x: position.x - halfSize, y: position.y - halfSize },
        { x: position.x + halfSize, y: position.y - halfSize },
        { x: position.x + halfSize, y: position.y + halfSize },
        { x: position.x - halfSize, y: position.y + halfSize },
      ];
      return {
        type: 'polygon',
        data: squarePoints,
        style: {
          fill: style?.fill || '#E63946',
          stroke: style?.stroke || '#2A2A2A',
          lineWidth: style?.lineWidth || 1,
        },
        idSuffix: idSuffix || 'motif-square',
      };
      
    case 'triangle':
      const trianglePoints = [
        { x: position.x, y: position.y - baseSize },
        { x: position.x - baseSize * 0.866, y: position.y + baseSize * 0.5 },
        { x: position.x + baseSize * 0.866, y: position.y + baseSize * 0.5 },
      ];
      return {
        type: 'polygon',
        data: trianglePoints,
        style: {
          fill: style?.fill || '#E63946',
          stroke: style?.stroke || '#2A2A2A',
          lineWidth: style?.lineWidth || 1,
        },
        idSuffix: idSuffix || 'motif-triangle',
      };
      
    default:
      throw new Error(`Unknown motif geometry shape: ${shape}`);
  }
} 