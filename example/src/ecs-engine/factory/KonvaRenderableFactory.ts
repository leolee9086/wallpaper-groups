import type { KonvaRenderable } from '../core/render-types';
import type { RenderPrimitive, StyleComponent } from '../core/component';
import type { TransformMatrix, Point2D } from '../../../../src/common/types';
import * as Transform from '../../../../src/common/transform';

export function createKonvaCircle(id: string, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const { center, radius } = primitive.data;
    const transformedCenter = Transform.apply(m, center);
    return {
        id,
        type: 'circle',
        config: {
            x: transformedCenter.x,
            y: transformedCenter.y,
            radius: radius,
            fill: style.fill || 'black',
        }
    };
}

export function createKonvaLine(id: string, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const transformedPoints = (primitive.data as Point2D[]).map(p => Transform.apply(m, p));
    return {
        id,
        type: 'line',
        config: {
            points: transformedPoints.flatMap(p => [p.x, p.y]),
            stroke: style.stroke || 'black',
            strokeWidth: style.lineWidth,
            dash: style.dash,
        }
    };
}

export function createKonvaPath(id: string, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const transformedPoints = (primitive.data as Point2D[]).map(p => Transform.apply(m, p));
    const pathData = transformedPoints
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
        .join(' ');
    return {
        id,
        type: 'path',
        config: {
            data: pathData,
            stroke: style.stroke || 'black',
            strokeWidth: style.lineWidth,
            fill: style.fill || 'transparent',
        },
    };
}

export function createKonvaRect(id: string, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const { width, height } = primitive.data;
    const pos = Transform.getTranslation(m);
    const rotDegrees = Transform.getRotation(m) * (180 / Math.PI);
    const scale = Transform.getScale(m);

    return {
        id,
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

export function createKonvaPolygon(id: string, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const transformedPoints = (primitive.data as Point2D[]).map(p => Transform.apply(m, p));
    const pathData = transformedPoints.concat(transformedPoints[0])
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
        .join(' ');
    return {
        id,
        type: 'path',
        config: {
            data: pathData,
            stroke: style.stroke || 'black',
            strokeWidth: style.lineWidth,
            fill: style.fill || 'transparent',
            closed: true,
        },
    };
}

export function createKonvaText(id: string, primitive: RenderPrimitive, m: TransformMatrix, style: Partial<StyleComponent>): KonvaRenderable {
    const localPos = primitive.data.position as Point2D;
    const worldPos = Transform.apply(m, localPos);
    
    const rotDegrees = Transform.getRotation(m) * (180 / Math.PI);
    const scale = Transform.getScale(m);

    return {
        id,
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