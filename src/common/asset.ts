import type { TransformMatrix, Point2D } from "./types";

/**
 * Describes a generic property for a graphic blueprint.
 * This is a pure data contract, unlinked from any specific system.
 */
export type GeometryShape = 'path' | 'circle' | 'point' | 'line' | 'polygon' | 'rotation_label' | 'internal_axes' | 'mirror_symbol' | 'glide_reflection';
export type PropertyBlueprint =
  | { type: 'metadata'; data: { name: string; type: string; [key: string]: any; } }
  | { type: 'geometry'; data: { shape: GeometryShape; data: any; } }
  | { type: 'indicator'; data: { shape: GeometryShape; data: any; } }
  | { type: 'style'; data: { stroke?: string; fill?: string; lineWidth?: number; dash?: number[]; } }
  | { type: 'transform'; data: { matrix: TransformMatrix; } }
  | { type: 'motif' } // A tag property
  | { type: 'hoverable' } // A tag property to mark an entity as hoverable
  | { type: 'displays_internal_axes_on_hover' }; // A tag property

/**
 * Describes the data for a non-geometric indicator symbol.
 */
export type IndicatorBlueprint =
  | {
      type: 'rotation_label';
      position: Point2D;
      order: number;
      label?: string;
    };

/**
 * The blueprint for a graphic asset.
 * This is the generic, serializable, self-contained data structure that
 * all calculators will produce. It has no knowledge of ECS.
 */
export interface GraphicBlueprint {
  /** A descriptive, human-readable ID, unique within its parent. */
  id: string;
  
  /** The list of properties that define this node. */
  properties: PropertyBlueprint[];
  
  /** An optional list of child nodes. */
  children?: GraphicBlueprint[];
} 