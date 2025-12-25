/**
 * SVD calculation utilities using ml-matrix
 */
import { Matrix, SingularValueDecomposition, EigenvalueDecomposition } from 'ml-matrix';
import type { Matrix3x3, Vector3, SVDResult } from '../types';

/**
 * Compute real eigenvalues and normalized eigenvectors for a 3x3 matrix.
 * 
 * @param matrix - The matrix target
 * @returns List of normalized real eigenvectors
 */
export function computeEigen(matrix: Matrix3x3): Vector3[] {
    try {
        const m = new Matrix(matrix);
        const eig = new EigenvalueDecomposition(m);
        const imagValues = eig.imaginaryEigenvalues;
        const eigenvectors = eig.eigenvectorMatrix;
        const results: Vector3[] = [];

        for (let i = 0; i < 3; i++) {
            // Only consider real eigenvalues/eigenvectors for this visualizer
            if (Math.abs(imagValues[i]) < 0.01) {
                const v: Vector3 = [
                    eigenvectors.get(0, i),
                    eigenvectors.get(1, i),
                    eigenvectors.get(2, i),
                ];
                const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
                if (len > 0.01) {
                    results.push([v[0] / len, v[1] / len, v[2] / len]);
                }
            }
        }
        return results;
    } catch {
        return [];
    }
}


/** Quaternion type [w, x, y, z] */
export type Quaternion = [number, number, number, number];

/**
 * Compute the Singular Value Decomposition of a 3x3 matrix
 * Returns U, S (singular values), V, and V^T
 */
export function computeSVD(inputMatrix: Matrix3x3): SVDResult {
    try {
        // Create ml-matrix Matrix from input
        const m = new Matrix(inputMatrix);

        // Compute SVD
        const svd = new SingularValueDecomposition(m, { autoTranspose: true });

        // Extract U, S, V
        let U = svd.leftSingularVectors.to2DArray() as Matrix3x3;
        const S = svd.diagonal as Vector3;
        let V = svd.rightSingularVectors.to2DArray() as Matrix3x3;

        // Correct for U and V to be proper rotations (det = 1)
        // Mathematically: A = U * Sigma * Vt
        // If det(U) == -1, we flip a column of U and negate the corresponding sigma.
        // If det(V) == -1, we flip a column of V (and Vt) and negate that sigma again.

        const detU = determinant3x3(U);
        const sValues: Vector3 = [...S];

        if (detU < 0) {
            U = flipColumn(U, 2);
            sValues[2] = -sValues[2];
        }

        let Vt = transposeMatrix(V);
        const detVt = determinant3x3(Vt);

        if (detVt < 0) {
            V = flipColumn(V, 2);
            Vt = transposeMatrix(V);
            sValues[2] = -sValues[2];
        }

        return {
            U,
            S: sValues,
            V,
            Vt,
        };
    } catch (error) {
        console.error('SVD computation failed:', error);
        // Return identity decomposition as fallback
        return {
            U: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
            S: [1, 1, 1],
            V: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
            Vt: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
        };
    }
}

/**
 * Transpose a 3x3 matrix
 */
export function transposeMatrix(m: Matrix3x3): Matrix3x3 {
    return [
        [m[0][0], m[1][0], m[2][0]],
        [m[0][1], m[1][1], m[2][1]],
        [m[0][2], m[1][2], m[2][2]],
    ];
}

/**
 * Compute the determinant of a 3x3 matrix
 */
export function determinant3x3(m: Matrix3x3): number {
    return (
        m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
        m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
        m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    );
}

/**
 * Flip a column of a matrix (multiply by -1)
 */
function flipColumn(m: Matrix3x3, col: number): Matrix3x3 {
    const result: Matrix3x3 = [
        [...m[0]] as [number, number, number],
        [...m[1]] as [number, number, number],
        [...m[2]] as [number, number, number],
    ];
    result[0][col] *= -1;
    result[1][col] *= -1;
    result[2][col] *= -1;
    return result;
}

/**
 * Multiply a 3x3 matrix by a 3D vector
 */
export function multiplyMatrixVector(m: Matrix3x3, v: Vector3): Vector3 {
    return [
        m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
        m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
        m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
    ];
}

/**
 * Multiply two 3x3 matrices
 */
export function multiplyMatrices(a: Matrix3x3, b: Matrix3x3): Matrix3x3 {
    const result: Matrix3x3 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            for (let k = 0; k < 3; k++) {
                result[i][j] += a[i][k] * b[k][j];
            }
        }
    }
    return result;
}

/**
 * Create a diagonal scaling matrix from singular values
 */
export function createScalingMatrix(s: Vector3): Matrix3x3 {
    return [
        [s[0], 0, 0],
        [0, s[1], 0],
        [0, 0, s[2]],
    ];
}

/**
 * Create a rotation matrix from axis-angle representation
 */
export function createRotationMatrix(axis: Vector3, angle: number): Matrix3x3 {
    const [x, y, z] = normalizeVector(axis);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const t = 1 - c;

    return [
        [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
        [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
        [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
    ];
}

/**
 * Normalize a 3D vector
 */
export function normalizeVector(v: Vector3): Vector3 {
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    if (len === 0) return [1, 0, 0];
    return [v[0] / len, v[1] / len, v[2] / len];
}

/**
 * Linear interpolation between two values
 */
export function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

/**
 * Linear interpolation between two vectors
 */
export function lerpVector(a: Vector3, b: Vector3, t: number): Vector3 {
    return [
        lerp(a[0], b[0], t),
        lerp(a[1], b[1], t),
        lerp(a[2], b[2], t),
    ];
}

/**
 * Convert a rotation matrix to a quaternion
 */
export function matrixToQuaternion(m: Matrix3x3): Quaternion {
    const trace = m[0][0] + m[1][1] + m[2][2];
    let w: number, x: number, y: number, z: number;

    if (trace > 0) {
        const s = 0.5 / Math.sqrt(trace + 1.0);
        w = 0.25 / s;
        x = (m[2][1] - m[1][2]) * s;
        y = (m[0][2] - m[2][0]) * s;
        z = (m[1][0] - m[0][1]) * s;
    } else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) {
        const s = 2.0 * Math.sqrt(1.0 + m[0][0] - m[1][1] - m[2][2]);
        w = (m[2][1] - m[1][2]) / s;
        x = 0.25 * s;
        y = (m[0][1] + m[1][0]) / s;
        z = (m[0][2] + m[2][0]) / s;
    } else if (m[1][1] > m[2][2]) {
        const s = 2.0 * Math.sqrt(1.0 + m[1][1] - m[0][0] - m[2][2]);
        w = (m[0][2] - m[2][0]) / s;
        x = (m[0][1] + m[1][0]) / s;
        y = 0.25 * s;
        z = (m[1][2] + m[2][1]) / s;
    } else {
        const s = 2.0 * Math.sqrt(1.0 + m[2][2] - m[0][0] - m[1][1]);
        w = (m[1][0] - m[0][1]) / s;
        x = (m[0][2] + m[2][0]) / s;
        y = (m[1][2] + m[2][1]) / s;
        z = 0.25 * s;
    }

    // Normalize
    const len = Math.sqrt(w * w + x * x + y * y + z * z);
    return [w / len, x / len, y / len, z / len];
}

/**
 * Convert a quaternion to a rotation matrix
 */
export function quaternionToMatrix(q: Quaternion): Matrix3x3 {
    const [w, x, y, z] = q;

    const xx = x * x, yy = y * y, zz = z * z;
    const xy = x * y, xz = x * z, yz = y * z;
    const wx = w * x, wy = w * y, wz = w * z;

    return [
        [1 - 2 * (yy + zz), 2 * (xy - wz), 2 * (xz + wy)],
        [2 * (xy + wz), 1 - 2 * (xx + zz), 2 * (yz - wx)],
        [2 * (xz - wy), 2 * (yz + wx), 1 - 2 * (xx + yy)],
    ];
}

/**
 * Spherical linear interpolation between two quaternions
 */
export function slerp(a: Quaternion, b: Quaternion, t: number): Quaternion {
    // Compute the cosine of the angle between the two vectors
    let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];

    // If the dot product is negative, negate one quaternion to take the shorter path
    let bx = b[0], by = b[1], bz = b[2], bw = b[3];
    if (dot < 0) {
        dot = -dot;
        bx = -bx; by = -by; bz = -bz; bw = -bw;
    }

    // If the quaternions are very close, use linear interpolation
    if (dot > 0.9995) {
        const result: Quaternion = [
            a[0] + t * (bx - a[0]),
            a[1] + t * (by - a[1]),
            a[2] + t * (bz - a[2]),
            a[3] + t * (bw - a[3]),
        ];
        // Normalize
        const len = Math.sqrt(result[0] ** 2 + result[1] ** 2 + result[2] ** 2 + result[3] ** 2);
        return [result[0] / len, result[1] / len, result[2] / len, result[3] / len];
    }

    const theta = Math.acos(dot);
    const sinTheta = Math.sin(theta);
    const wa = Math.sin((1 - t) * theta) / sinTheta;
    const wb = Math.sin(t * theta) / sinTheta;

    return [
        wa * a[0] + wb * bx,
        wa * a[1] + wb * by,
        wa * a[2] + wb * bz,
        wa * a[3] + wb * bw,
    ];
}

/**
 * Interpolate between two rotation matrices using Slerp
 */
export function slerpMatrix(a: Matrix3x3, b: Matrix3x3, t: number): Matrix3x3 {
    const qa = matrixToQuaternion(a);
    const qb = matrixToQuaternion(b);
    const qResult = slerp(qa, qb, t);
    return quaternionToMatrix(qResult);
}

/**
 * Get the identity matrix
 */
export function identityMatrix(): Matrix3x3 {
    return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
}

/**
 * Compute the transformation matrix at a given progress value
 * Progress ranges from 0 to 3:
 * - 0: Original (identity)
 * - 1: After V^T (pure rotation via Slerp)
 * - 2: After Σ (scaling applied)
 * - 3: After U (final rotation via Slerp)
 * 
 * Uses Slerp for rotation phases to preserve sphere shape
 */
export function getTransformationAtProgress(
    svd: SVDResult,
    progress: number
): Matrix3x3 {
    const { U, S, Vt } = svd;
    const I = identityMatrix();

    // Clamp progress to [0, 3]
    const p = Math.max(0, Math.min(3, progress));

    if (p <= 1) {
        // Phase 1: Interpolate from Identity to V^T using Slerp (pure rotation)
        const t = p;
        return slerpMatrix(I, Vt, t);
    } else if (p <= 2) {
        // Phase 2: Apply scaling SEQUENTIALLY axis-by-axis
        // This makes it visually clear that each σ scales one axis
        // 1.0 → 1.33: Scale σ₁ (X-axis)
        // 1.33 → 1.67: Scale σ₂ (Y-axis)
        // 1.67 → 2.0: Scale σ₃ (Z-axis)

        const t = p - 1; // 0 to 1 within scaling phase

        let s1: number, s2: number, s3: number;

        if (t <= 1 / 3) {
            // Scale σ₁ first (0 to 1/3)
            const localT = t * 3; // 0 to 1
            s1 = lerp(1, S[0], localT);
            s2 = 1;
            s3 = 1;
        } else if (t <= 2 / 3) {
            // Scale σ₂ second (1/3 to 2/3)
            const localT = (t - 1 / 3) * 3; // 0 to 1
            s1 = S[0]; // Already scaled
            s2 = lerp(1, S[1], localT);
            s3 = 1;
        } else {
            // Scale σ₃ third (2/3 to 1)
            const localT = (t - 2 / 3) * 3; // 0 to 1
            s1 = S[0]; // Already scaled
            s2 = S[1]; // Already scaled
            s3 = lerp(1, S[2], localT);
        }

        const interpolatedS: Vector3 = [s1, s2, s3];
        const sigmaMatrix = createScalingMatrix(interpolatedS);
        // Apply interpolated scaling to V^T
        return multiplyMatrices(sigmaMatrix, Vt);
    } else {
        // Phase 3: Apply U rotation using Slerp
        const t = p - 2;
        const sigmaMatrix = createScalingMatrix(S);
        const sigmaVt = multiplyMatrices(sigmaMatrix, Vt);

        // For the final rotation, we need to interpolate U from I to U
        // and apply it: (Slerp(I, U, t)) * Σ * V^T
        const interpolatedU = slerpMatrix(I, U, t);
        return multiplyMatrices(interpolatedU, sigmaVt);
    }
}

/**
 * Format a number for display (fixed decimal places)
 */
export function formatNumber(n: number, decimals: number = 2): string {
    return n.toFixed(decimals);
}

/**
 * Format a matrix as a LaTeX string
 */
export function matrixToLatex(m: Matrix3x3, name?: string): string {
    const rows = m.map(row =>
        row.map(v => formatNumber(v)).join(' & ')
    ).join(' \\\\ ');

    const matrix = `\\begin{bmatrix} ${rows} \\end{bmatrix}`;
    return name ? `${name} = ${matrix}` : matrix;
}

/**
 * Format singular values as a LaTeX diagonal matrix
 */
export function sigmaToLatex(s: Vector3): string {
    return `\\Sigma = \\begin{bmatrix} ${formatNumber(s[0])} & 0 & 0 \\\\ 0 & ${formatNumber(s[1])} & 0 \\\\ 0 & 0 & ${formatNumber(s[2])} \\end{bmatrix}`;
}

/**
 * Converts a Matrix3x3 to a THREE.Matrix4 array for Three.js transformations
 */
export function matrix3ToTHREE(m: Matrix3x3): [
    number, number, number, number,
    number, number, number, number,
    number, number, number, number,
    number, number, number, number
] {
    // Note: Matrix3x3 is row-major, THREE.Matrix4.set is also row-major
    return [
        m[0][0], m[0][1], m[0][2], 0,
        m[1][0], m[1][1], m[1][2], 0,
        m[2][0], m[2][1], m[2][2], 0,
        0, 0, 0, 1
    ];
}
