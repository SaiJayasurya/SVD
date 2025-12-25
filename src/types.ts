/**
 * Type definitions for the SVD 3D Visualization application
 */

/** A 3x3 matrix represented as a 2D array */
export type Matrix3x3 = [
    [number, number, number],
    [number, number, number],
    [number, number, number]
];

/** A 3D vector */
export type Vector3 = [number, number, number];

/** SVD decomposition result */
export interface SVDResult {
    U: Matrix3x3;       // Left singular vectors (rotation)
    S: Vector3;         // Singular values (scaling)
    V: Matrix3x3;       // Right singular vectors (rotation)
    Vt: Matrix3x3;      // V transpose
}

/** Transformation state for animation */
export const TransformState = {
    ORIGINAL: 0,       // Identity
    V_TRANSPOSE: 1,    // After V^T rotation
    SIGMA: 2,          // After scaling
    U_ROTATION: 3,     // After U rotation (final result)
} as const;

export type TransformState = typeof TransformState[keyof typeof TransformState];

/** Animation parameters */
export interface AnimationParams {
    /** Current progress through all transformation states (0-3) */
    progress: number;
    /** Whether animation is playing */
    isPlaying: boolean;
    /** Animation speed multiplier */
    speed: number;
}

/** Matrix preset definition */
export interface MatrixPreset {
    name: string;
    description: string;
    matrix: Matrix3x3;
    category?: string;
    autoOptions?: {
        showSphere?: boolean;
        showPoints?: boolean;
        showTraceLines?: boolean;
        showBoundingBox?: boolean;
        showBasisVectors?: boolean;
        showCube?: boolean;
        showGridPlane?: boolean;
        showDraggableVector?: boolean;
        showEigenvectors?: boolean;
    };
}

/** SVD Constructor parameters */
export interface SVDConstructorParams {
    /** Rotation angle for V matrix (radians) */
    thetaV: number;
    /** Rotation axis for V matrix */
    axisV: Vector3;
    /** Singular values (scale factors) */
    sigma: Vector3;
    /** Rotation angle for U matrix (radians) */
    thetaU: number;
    /** Rotation axis for U matrix */
    axisU: Vector3;
}

/** Trace point for trajectory visualization */
export interface TracePoint {
    original: Vector3;
    afterVt: Vector3;
    afterSigma: Vector3;
    afterU: Vector3;
}
