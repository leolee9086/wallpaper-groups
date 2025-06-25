/**
 * @file Defines the final renderable object structure for Konva.
 */

/**
 * Defines the structure of a renderable object that Konva can understand.
 * This is the final output of the ECS rendering pipeline.
 */
export interface KonvaRenderable {
    id: string; // Unique key for Vue's v-for
    type: 'rect' | 'circle' | 'ellipse' | 'line' | 'image' | 'text' | 'textPath' | 'star' | 'label' | 'path' | 'regularPolygon' | 'arrow' | 'ring' | 'wedge' | 'sprite';
    config: any; // Konva config object, e.g., { x, y, points, text, ... }
} 



