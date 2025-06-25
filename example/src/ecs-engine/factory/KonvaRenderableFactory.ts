import type { KonvaRenderable, RenderPrimitive, StyleComponent } from '../core/types';
import type { TransformMatrix, Point2D } from '../../../../src/common/types';
import * as Transform from '../../../../src/common/transform';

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