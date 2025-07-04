import type { KonvaRenderable, RenderPrimitive, StyleComponent } from '../../../core/types';
import type { TransformMatrix, Point2D } from '../../../../../../src/common/types';
import * as Transform from '../../../../../../src/common/transform';

/**
 * 创建Konva圆形渲染对象
 * @param id 渲染对象ID
 * @param entityId 实体ID
 * @param blueprintId 蓝图ID
 * @param primitive 渲染图元
 * @param m 变换矩阵
 * @param style 样式配置
 * @returns Konva渲染对象
 */
export function createKonvaCircle(id: string, entityId: number, blueprintId: string | undefined, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const { center, radius } = primitive.data;
    const transformedCenter = Transform.apply(m, center);
    return {
        id,
        entityId,
        blueprintId,
        type: 'circle',
        config: {
            x: transformedCenter.x,
            y: transformedCenter.y,
            radius: radius,
            fill: style.fill || 'black',
        }
    };
}

/**
 * 创建Konva线条渲染对象
 * @param id 渲染对象ID
 * @param entityId 实体ID
 * @param blueprintId 蓝图ID
 * @param primitive 渲染图元
 * @param m 变换矩阵
 * @param style 样式配置
 * @returns Konva渲染对象
 */
export function createKonvaLine(id: string, entityId: number, blueprintId: string | undefined, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const transformedPoints = (primitive.data as Point2D[]).map(p => Transform.apply(m, p));
    return {
        id,
        entityId,
        blueprintId,
        type: 'line',
        config: {
            points: transformedPoints.flatMap(p => [p.x, p.y]),
            stroke: style.stroke,
            strokeWidth: style.lineWidth,
            dash: style.dash,
        }
    };
}

/**
 * 创建Konva路径渲染对象
 * @param id 渲染对象ID
 * @param entityId 实体ID
 * @param blueprintId 蓝图ID
 * @param primitive 渲染图元
 * @param m 变换矩阵
 * @param style 样式配置
 * @returns Konva渲染对象
 */
export function createKonvaPath(id: string, entityId: number, blueprintId: string | undefined, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const transformedPoints = (primitive.data as Point2D[]).map(p => Transform.apply(m, p));
    const pathData = transformedPoints
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
        .join(' ');
    return {
        id,
        entityId,
        blueprintId,
        type: 'path',
        config: {
            data: pathData,
            stroke: style.stroke,
            strokeWidth: style.lineWidth,
            fill: style.fill,
        },
    };
}

/**
 * 创建Konva多边形渲染对象
 * @param id 渲染对象ID
 * @param entityId 实体ID
 * @param blueprintId 蓝图ID
 * @param primitive 渲染图元
 * @param m 变换矩阵
 * @param style 样式配置
 * @returns Konva渲染对象
 */
export function createKonvaPolygon(id: string, entityId: number, blueprintId: string | undefined, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const transformedPoints = (primitive.data as Point2D[]).map(p => Transform.apply(m, p));
    const pathData = transformedPoints.concat(transformedPoints[0])
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
        .join(' ');
    return {
        id,
        entityId,
        blueprintId,
        type: 'path',
        config: {
            data: pathData,
            stroke: style.stroke,
            strokeWidth: style.lineWidth,
            fill: style.fill,
            closed: true,
        },
    };
} 