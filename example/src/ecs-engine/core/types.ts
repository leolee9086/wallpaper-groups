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
    parent?: EntityId;
    children: EntityId[];
}

export interface MetadataComponent {
    name: string;
    type: 'root' | 'cell' | 'fundamental_domain' | 'motif_cluster' | 'motif' | 'symmetry_element' | 'indicator' | 'asset';
    blueprintId?: string; // @织: 新增, 用于调试, 对应GraphicBlueprint中的id
    [key: string]: any;
}

// A tag component has no data, its existence is its value
export type MotifComponent = true;
//跟geom形状完全一致但是由indicator系统渲染
export type IndicatorComponent = {
  shape: 'point' | 'line' | 'rotation_label' | 'internal_axes' | 'mirror_symbol' | 'glide_reflection';
  data: any;
};

// @织: 新增的交互状态组件
// 用于标记一个实体是可以被鼠标悬浮的
export type HoverableComponent = true;

// 用于标记一个实体当前正被鼠标悬浮
export type HoveredComponent = true;

// @织: 新增, 用于标记一个实体在悬停时是否应显示其内部坐标系
export type InternalAxesDisplayableComponent = true;

// 用于存储全局输入状态的单例组件
export interface InputStateComponent {
  hoveredEntityId: number | null;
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


export type EntityId = number;

export type DirtyRendersComponent = boolean;

/**
 * Defines the types for all component maps.
 * This is a plain object holding maps, where each map stores component data for entities.
 */
export type ComponentMaps = {
    geometries: Map<EntityId, GeometryComponent>;
    hierarchies: Map<EntityId, HierarchyComponent>;
    metadatas: Map<EntityId, MetadataComponent>;
    motifs: Map<EntityId, MotifComponent>;
    styles: Map<EntityId, StyleComponent>;
    transforms: Map<EntityId, TransformComponent>;
    indicators: Map<EntityId, IndicatorComponent>;
    renderables: Map<EntityId, RenderableComponent>;
    hoverables: Map<EntityId, HoverableComponent>;
    hovered: Map<EntityId, HoveredComponent>;
    internalAxesDisplayable: Map<EntityId, InternalAxesDisplayableComponent>;
    inputState: Map<EntityId, InputStateComponent>;
    dirtyRenders: Map<EntityId, DirtyRendersComponent>;
};

export type ComponentName = keyof ComponentMaps;

/**
 * The World object is a pure data container for the entire ECS state.
 * It holds no logic, only state.
 */
export interface World {
    nextEntityId: EntityId;
    entities: Set<EntityId>;
    components: ComponentMaps;
}

/**
 * Defines the structure for a System.
 * Systems contain the core logic of the application.
 */
export interface System<T extends string = string> {
    // A unique identifier for the system, constrained to be a string.
    name: T;
    // A list of component names that this system reads from.
    inputs: readonly ComponentName[];
    // A list of component names that this system writes to.
    outputs: readonly ComponentName[];
    // The core logic of the system.
    execute: (world: World) => void;
}

/**
 * Defines the structure of a renderable object that Konva can understand.
 * This is the final output of the ECS rendering pipeline.
 */
export interface KonvaRenderable {
    id: string; // Unique key for Vue's v-for
    entityId: number; // The original ECS entity ID
    blueprintId?: string; // The original blueprint ID for debugging
    type: 'rect' | 'circle' | 'ellipse' | 'line' | 'image' | 'text' | 'textPath' | 'star' | 'label' | 'path' | 'regularPolygon' | 'arrow' | 'ring' | 'wedge' | 'sprite';
    config: any; // Konva config object, e.g., { x, y, points, text, ... }
} 