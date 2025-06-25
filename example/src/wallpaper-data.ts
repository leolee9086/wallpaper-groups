import type { Point2D } from "../../src/common/types";
import type { GraphicBlueprint } from "../../src/common/asset";

// import { calculateCmAsset } from '../../src/groups/cm/cm.calculator';
// ... import other calculators
import { calculateP1Asset } from '../../src/groups/p1/p1.calculator';
import { calculateP2Asset } from '../../src/groups/p2/p2.calculator';
import { calculatePmAsset } from '../../src/groups/pm/pm.calculator';
import { calculateCmAsset } from '../../src/groups/cm/cm.calculator';
import { calculateP31mAsset } from '../../src/groups/p31m/p31m.calculator';
import { calculateCmmAsset } from '../../src/groups/cmm/cmm.calculator';


export type WallpaperCalculator = (input: any) => GraphicBlueprint;

interface WallpaperGroupData {
    name: string;
    calculator: WallpaperCalculator;
    basis: {
        basis1: Point2D;
        basis2: Point2D;
        [key: string]: any;
    };
}

const hexagonalBasis = {
    basis1: { x: 100, y: 0 },
    basis2: { x: 50, y: 100 * Math.sqrt(3) / 2 }
};

export const wallpaperData: Record<string, WallpaperGroupData> = {
    p1: {
        name: 'p1',
        calculator: calculateP1Asset,
        basis: { basis1: { x: 100, y: 0 }, basis2: { x: 20, y: 100 } }
    },
    'p2-triangle': {
        name: 'p2 (triangle)',
        calculator: calculateP2Asset,
        basis: { 
            basis1: { x: 100, y: 0 }, 
            basis2: { x: 20, y: 100 },
            division: { type: 'triangle' }
        }
    },
    'p2-parallelogram': {
        name: 'p2 (parallelogram)',
        calculator: calculateP2Asset,
        basis: {
            basis1: { x: 100, y: 0 },
            basis2: { x: 20, y: 100 },
            division: { type: 'parallelogram' }
        }
    },
    'p2-irregular': {
        name: 'p2 (irregular)',
        calculator: calculateP2Asset,
        basis: {
            basis1: { x: 100, y: 0 },
            basis2: { x: 20, y: 100 },
            division: { type: 'irregular', ratio: 0.3 }
        }
    },
    pm: {
        name: 'pm',
        calculator: calculatePmAsset,
        basis: {
            basis1: { x: 100, y: 0 },
            basis2: { x: 0, y: 80 },
        }
    },
    cm: {
        name: 'cm',
        calculator: calculateCmAsset,
        basis: {
            basis1: { x: 60, y: -40 },
            basis2: { x: 60, y: 40 },
        }
    },
    cmm: {
        name: 'cmm',
        calculator: calculateCmmAsset,
        basis: {
            basis1: { x: 80, y: -60 },
            basis2: { x: 80, y: 60 },
        }
    },
    p31m: {
        name: 'p31m',
        calculator: calculateP31mAsset,
        basis: hexagonalBasis,
    },
    // ... other wallpaper groups will be added here
}; 