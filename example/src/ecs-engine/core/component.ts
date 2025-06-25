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
    type: 'root' | 'cell' | 'fundamental_domain' | 'motif_cluster' | 'motif' | 'symmetry_element' | 'indicator';
    [key: string]: any;
}

// A tag component has no data, its existence is its value
export type MotifComponent = true;
//跟geom形状完全一致但是由indicator系统渲染
export type IndicatorComponent = {
  shape: 'rotation_label'|'line'|'path' | 'circle'  | 'point' | 'internal_axes';
  data: any;
};