import type { Point2D, TransformMatrix } from "../../../../src/common/types";

// --- Component Data Interfaces ---

export interface GeometryComponent {
    shape: 'path' | 'circle' | 'line' | 'point' | 'polygon'|'rotation_label'|'text'|'image';
    data: any; // For 'path', it's Point2D[], for 'circle', it's { radius: number }
}

export type StyleComponent = {
    stroke?: string;
    fill?: string;
    lineWidth?: number;
    dash?: number[];
    fontSize?: number;
    fontFamily?: string;
    fontStyle?: string;
    offsetX?: number;
    offsetY?: number;
};

export interface TransformComponent {
    matrix: TransformMatrix; // Relative to parent
    worldMatrix?: TransformMatrix; // Calculated by the transform system
}

export interface HierarchyComponent {
    parent?: number; // EntityId
    children: number[]; // EntityId[]
}

export interface MetadataComponent {
    name: string;
    type: 'root' | 'cell' | 'fundamental_domain' | 'motif_cluster' | 'motif' | 'symmetry_element' | 'indicator' | 'asset';
    [key: string]: any;
}

// A tag component has no data, its existence is its value
export type MotifComponent = true;
//跟geom形状完全一致但是由indicator系统渲染
export type IndicatorComponent = {
  shape: 'rotation_label'|'line'|'path' | 'circle'  | 'point';
  data: any;
};

// @织: 新增的交互状态组件
// 用于标记一个实体是可以被鼠标悬浮的
export type HoverableComponent = true;

// 用于标记一个实体当前正被鼠标悬浮
export type HoveredComponent = true;

// 用于存储全局输入状态的单例组件
export interface InputStateComponent {
  mousePosition: Point2D | null;
}

// @织: 新增的渲染组件,用于描述一个实体该如何被渲染
// 它包含一个或多个渲染图元(RenderPrimitive)
export interface RenderableComponent {
  primitives: RenderPrimitive[];
}

// @织: 渲染图元,描述一个独立的、可被渲染的图形元素
// 所有坐标和数据都应该是未经变换的本地数据
export interface RenderPrimitive {
  type: 'rect' | 'circle' | 'ellipse' | 'line' | 'image' | 'text' | 'textPath' | 'star' | 'label' | 'path' | 'regularPolygon' | 'arrow' | 'ring' | 'wedge' | 'polygon' | 'sprite';
  data: any; // 例如: path的Point2D[], text的string
  style?: Partial<StyleComponent>; // 可选,用于覆盖实体自身样式
  idSuffix: string; // 用于生成唯一的Konva ID, 因为一个实体可能有多个图元
}

/**
 * Defines the geometry of an entity.
 */