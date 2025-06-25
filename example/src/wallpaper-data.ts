import type { Point2D } from "../../src/common/types";
import type { GraphicBlueprint } from "../../src/common/asset";

// import { calculateCmAsset } from '../../src/groups/cm/cm.calculator';
// ... import other calculators
import { calculateP1Asset } from '../../src/groups/p1/p1.calculator';
import { calculateP2Asset } from '../../src/groups/p2/p2.calculator';
import { calculatePmAsset } from '../../src/groups/pm/pm.calculator';
import { calculateP3Asset } from '../../src/groups/p3/p3.calculator';
import { calculateCmAsset } from '../../src/groups/cm/cm.calculator';
import { calculateP31mAsset } from '../../src/groups/p31m/p31m.calculator';
import { calculateCmmAsset } from '../../src/groups/cmm/cmm.calculator';
import { calculateP3m1Asset } from '../../src/groups/p3m1/p3m1.calculator';
import { calculateP4Asset } from '../../src/groups/p4/p4.calculator';
import { calculateP4mAsset } from '../../src/groups/p4m/p4m.calculator';
import { calculateP4gAsset } from '../../src/groups/p4g/p4g.calculator';
import { calculateP6Asset } from '../../src/groups/p6/p6.calculator';
import { calculateP6mAsset } from '../../src/groups/p6m/p6m.calculator';
import { calculatePgAsset } from '../../src/groups/pg/pg.calculator';
import { calculatePggAsset } from '../../src/groups/pgg/pgg.calculator';
import { calculatePmgAsset } from '../../src/groups/pmg/pmg.calculator';
import { calculatePmmAsset } from '../../src/groups/pmm/pmm.calculator';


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

const squareBasis = {
    basis1: { x: 100, y: 0 },
    basis2: { x: 0, y: 100 },
};

const rectangularBasis = {
    basis1: { x: 150, y: 0 },
    basis2: { x: 0, y: 100 },
};

const hexagonalBasis = {
    basis1: { x: 100, y: 0 },
    basis2: { x: 50, y: 86.6 },
};

const obliqueBasis = {
    basis1: { x: 120, y: 0 },
    basis2: { x: 40, y: 90 },
};

export const wallpaperData: Record<string, WallpaperGroupData> = {
    p1: {
        name: 'p1',
        calculator: calculateP1Asset,
        basis: { basis1: { x: 100, y: 0 }, basis2: { x: 20, y: 100 } }
    },
    p3: {
        name: 'p3',
        calculator: calculateP3Asset,
        basis: hexagonalBasis,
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
    p3m1: {
        name: 'p3m1',
        calculator: calculateP3m1Asset,
        basis: hexagonalBasis,
    },
    p4: {
        name: 'p4',
        calculator: calculateP4Asset,
        basis: squareBasis,
    },
    p4m: {
        name: 'p4m',
        calculator: calculateP4mAsset,
        basis: squareBasis,
    },
    p4g: {
        name: 'p4g',
        calculator: calculateP4gAsset,
        basis: squareBasis,
    },
    p6: {
        name: 'p6',
        calculator: calculateP6Asset,
        basis: hexagonalBasis,
    },
    p6m: {
        name: 'p6m',
        calculator: calculateP6mAsset,
        basis: hexagonalBasis,
    },
    pg: {
        name: 'pg',
        calculator: calculatePgAsset,
        basis: rectangularBasis,
    },
    pgg: {
        name: 'pgg',
        calculator: calculatePggAsset,
        basis: rectangularBasis,
    },
    pmg: {
        name: 'pmg',
        calculator: calculatePmgAsset,
        basis: rectangularBasis,
    },
    pmm: {
        name: 'pmm',
        calculator: calculatePmmAsset,
        basis: rectangularBasis,
    },
    // ... other wallpaper groups will be added here
}; 