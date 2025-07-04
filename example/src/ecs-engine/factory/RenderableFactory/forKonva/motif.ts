import type { KonvaRenderable, RenderPrimitive, StyleComponent } from '../../../core/types';
import type { TransformMatrix, Point2D } from '../../../../../../src/common/types';
import * as Transform from '../../../../../../src/common/transform';

/**
 * 创建Konva文本渲染对象
 * @param id 渲染对象ID
 * @param entityId 实体ID
 * @param blueprintId 蓝图ID
 * @param primitive 渲染图元
 * @param m 变换矩阵
 * @param style 样式配置
 * @returns Konva渲染对象
 */
export function createKonvaText(id: string, entityId: number, blueprintId: string | undefined, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const localPos = primitive.data.position as Point2D;
    const worldPos = Transform.apply(m, localPos);
    const rotDegrees = Transform.getRotation(m) * (180 / Math.PI);
    const scale = Transform.getScale(m);
    return {
        id,
        entityId,
        blueprintId,
        type: 'text',
        config: {
            ...style,
            x: worldPos.x,
            y: worldPos.y,
            rotation: rotDegrees,
            scaleX: scale.x,
            scaleY: scale.y,
            text: primitive.data.text,
        }
    };
} 