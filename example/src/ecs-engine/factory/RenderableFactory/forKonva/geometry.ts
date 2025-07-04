import type { KonvaRenderable, RenderPrimitive, StyleComponent } from '../../../core/types';
import type { TransformMatrix } from '../../../../../../src/common/types';
import * as Transform from '../../../../../../src/common/transform';

/**
 * 创建Konva矩形渲染对象
 * @param id 渲染对象ID
 * @param entityId 实体ID
 * @param blueprintId 蓝图ID
 * @param primitive 渲染图元
 * @param m 变换矩阵
 * @param style 样式配置
 * @returns Konva渲染对象
 */
export function createKonvaRect(id: string, entityId: number, blueprintId: string | undefined, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const { width, height } = primitive.data;
    const pos = Transform.getTranslation(m);
    const rotDegrees = Transform.getRotation(m) * (180 / Math.PI);
    const scale = Transform.getScale(m);

    return {
        id,
        entityId,
        blueprintId,
        type: 'rect',
        config: {
            ...style,
            x: pos.x,
            y: pos.y,
            width: width * scale.x,
            height: height * scale.y,
            rotation: rotDegrees,
            offsetX: (width * scale.x) / 2,
            offsetY: (height * scale.y) / 2,
        }
    };
} 