import type { Point2D } from "../../src/common/types";
import type { GraphicBlueprint } from "../../src/common/asset";
import { calculateP1Asset, p1Schema, createP1BasisFromUserInput } from '../../src/groups/p1/p1.calculator';
import { calculateP2Asset, p2Schema, createP2BasisFromUserInput } from '../../src/groups/p2/p2.calculator';
import { calculatePmAsset, pmSchema, createPmBasisFromUserInput } from '../../src/groups/pm/pm.calculator';
import { calculateP3Asset, p3Schema, createP3BasisFromUserInput } from '../../src/groups/p3/p3.calculator';
import { calculateCmAsset, cmSchema, createCmBasisFromUserInput } from '../../src/groups/cm/cm.calculator';
import { calculateP31mAsset,createP31mBasisFromUserInput, p31mSchema } from '../../src/groups/p31m/p31m.calculator';
import { calculateCmmAsset, cmmSchema, createCmmBasisFromUserInput } from '../../src/groups/cmm/cmm.calculator';
import { calculateP3m1Asset, p3m1Schema, createP3m1BasisFromUserInput } from '../../src/groups/p3m1/p3m1.calculator';
import { calculateP4Asset, p4Schema, createP4BasisFromUserInput } from '../../src/groups/p4/p4.calculator';
import { calculateP4mAsset, p4mSchema, createP4mBasisFromUserInput } from '../../src/groups/p4m/p4m.calculator';
import { calculateP4gAsset, p4gSchema, createP4gBasisFromUserInput } from '../../src/groups/p4g/p4g.calculator';
import { calculateP6Asset, p6Schema, createP6BasisFromUserInput } from '../../src/groups/p6/p6.calculator';
import { calculateP6mAsset, p6mSchema, createP6mBasisFromUserInput } from '../../src/groups/p6m/p6m.calculator';
import { calculatePgAsset, pgSchema, createPgBasisFromUserInput } from '../../src/groups/pg/pg.calculator';
import { calculatePggAsset, pggSchema, createPggBasisFromUserInput } from '../../src/groups/pgg/pgg.calculator';
import { calculatePmgAsset, pmgSchema, createPmgBasisFromUserInput } from '../../src/groups/pmg/pmg.calculator';
import { calculatePmmAsset, pmmSchema, createPmmBasisFromUserInput } from '../../src/groups/pmm/pmm.calculator';


export type WallpaperCalculator = (input: any) => { blueprint: GraphicBlueprint, tilingUnitNode?: GraphicBlueprint };

interface WallpaperGroupData {
    name: string;
    calculator: WallpaperCalculator;
    basis: {
        basis1: Point2D;
        basis2: Point2D;
        [key: string]: any;
    };
    schema?: any;
    toBasis?: (input: any) => { basis1: Point2D, basis2: Point2D };
    defaultParams?: any;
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

export const wallpaperData: Record<string, WallpaperGroupData> = {
    p1: {
        name: 'p1',
        calculator: calculateP1Asset,
        basis: { basis1: { x: 100, y: 0 }, basis2: { x: 20, y: 100 } },
        schema: p1Schema,
        toBasis: createP1BasisFromUserInput,
        defaultParams: { cellWidth: 100, cellHeight: 100, offset: 20 },
    },
    p3: {
        name: 'p3',
        calculator: calculateP3Asset,
        basis: hexagonalBasis,
        schema: p3Schema,
        toBasis: createP3BasisFromUserInput,
        defaultParams: { edgeLength: 100 },
    },
    p2: {
        name: 'p2',
        calculator: calculateP2Asset,
        basis: { basis1: { x: 100, y: 0 }, basis2: { x: 20, y: 100 } },
        schema: p2Schema,
        toBasis: createP2BasisFromUserInput,
        defaultParams: { cellWidth: 100, cellHeight: 100, offset: 20, divisionType: 'triangle', ratio: 0.25 },
    },
    pm: {
        name: 'pm',
        calculator: calculatePmAsset,
        basis: {
            basis1: { x: 100, y: 0 },
            basis2: { x: 0, y: 80 },
        },
        schema: pmSchema,
        toBasis: createPmBasisFromUserInput,
        defaultParams: { width: 120, height: 80, reflectionDirection: 'horizontal' },
    },
    cm: {
        name: 'cm',
        calculator: calculateCmAsset,
        basis: {
            basis1: { x: 60, y: -40 },
            basis2: { x: 60, y: 40 },
        },
        schema: cmSchema,
        toBasis: createCmBasisFromUserInput,
        defaultParams: { cellWidth: 120, cellHeight: 80, mirrorDirection: 'horizontal' },
    },
    cmm: {
        name: 'cmm',
        calculator: calculateCmmAsset,
        basis: {
            basis1: { x: 80, y: -60 },
            basis2: { x: 80, y: 60 },
        },
        schema: cmmSchema,
        toBasis: createCmmBasisFromUserInput,
        defaultParams: { cellWidth: 120, cellHeight: 80 },
    },
    p31m: {
        name: 'p31m',
        calculator: calculateP31mAsset,
        basis: hexagonalBasis,
        schema: p31mSchema,
        toBasis: createP31mBasisFromUserInput,
        defaultParams: { edgeLength: 100 },
    },
    p3m1: {
        name: 'p3m1',
        calculator: calculateP3m1Asset,
        basis: hexagonalBasis,
        schema: p3m1Schema,
        toBasis: createP3m1BasisFromUserInput,
        defaultParams: { edgeLength: 100 },
    },
    p4: {
        name: 'p4',
        calculator: calculateP4Asset,
        basis: squareBasis,
        schema: p4Schema,
        toBasis: createP4BasisFromUserInput,
        defaultParams: { edgeLength: 100 },
    },
    p4m: {
        name: 'p4m',
        calculator: calculateP4mAsset,
        basis: squareBasis,
        schema: p4mSchema,
        toBasis: createP4mBasisFromUserInput,
        defaultParams: { edgeLength: 100 },

    },
    p4g: {
        name: 'p4g',
        calculator: calculateP4gAsset,
        basis: squareBasis,
        schema: p4gSchema,
        toBasis: createP4gBasisFromUserInput,
        defaultParams: { edgeLength: 100 },
    },
    p6: {
        name: 'p6',
        calculator: calculateP6Asset,
        basis: hexagonalBasis,
        schema: p6Schema,
        toBasis: createP6BasisFromUserInput,
        defaultParams: { edgeLength: 100 },
    },
    p6m: {
        name: 'p6m',
        calculator: calculateP6mAsset,
        basis: hexagonalBasis,
        schema: p6mSchema,
        toBasis: createP6mBasisFromUserInput,
        defaultParams: { edgeLength: 100 },
    },
    pg: {
        name: 'pg',
        calculator: calculatePgAsset,
        basis: rectangularBasis,
        schema: pgSchema,
        toBasis: createPgBasisFromUserInput,
        defaultParams: { width: 150, height: 100 },
    },
    pgg: {
        name: 'pgg',
        calculator: calculatePggAsset,
        basis: rectangularBasis,
        schema: pggSchema,
        toBasis: createPggBasisFromUserInput,
        defaultParams: { width: 150, height: 100 },
    },
    pmg: {
        name: 'pmg',
        calculator: calculatePmgAsset,
        basis: rectangularBasis,
        schema: pmgSchema,
        toBasis: createPmgBasisFromUserInput,
        defaultParams: { width: 150, height: 100 },
    },
    pmm: {
        name: 'pmm',
        calculator: calculatePmmAsset,
        basis: rectangularBasis,
        schema: pmmSchema,
        toBasis: createPmmBasisFromUserInput,
        defaultParams: { width: 150, height: 100 },
    },
}; 