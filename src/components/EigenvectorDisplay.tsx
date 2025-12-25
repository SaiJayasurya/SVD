/**
 * EigenvectorDisplay - Shows eigenvectors going through SVD transformation
 * 
 * KEY CONCEPT: Eigenvectors transform through V^T → Σ → U stages during animation.
 * At the END (progress=3), they point in the SAME direction as they started
 * because the transformation is identical to the original matrix A.
 * 
 * This version uses the actual animated transformation matrix, demonstrating
 * that eigenvectors are "invariant directions" of the transformation.
 */
import { useMemo } from 'react';
import { Matrix, EigenvalueDecomposition } from 'ml-matrix';
import { Line, Html, Cone } from '@react-three/drei';
import * as THREE from 'three';
import type { Matrix3x3, Vector3 } from '../types';

interface EigenvectorDisplayProps {
    matrix: Matrix3x3;           // The original matrix A
    transformation: Matrix3x3;   // Current animated transformation (V^T → Σ → U)
    progress: number;            // Animation progress (0-3)
    length?: number;
    showLabels?: boolean;
}

interface EigenResult {
    eigenvalue: number;
    eigenvector: Vector3;
    isReal: boolean;
}

/**
 * Multiply matrix by vector
 */
function matVec(m: Matrix3x3, v: Vector3): Vector3 {
    return [
        m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
        m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
        m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
    ];
}

/**
 * Normalize a vector
 */
function normalize(v: Vector3): Vector3 {
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    return len > 1e-10 ? [v[0] / len, v[1] / len, v[2] / len] : [1, 0, 0];
}

/**
 * Check if two vectors are parallel
 */
function areParallel(v1: Vector3, v2: Vector3): boolean {
    const n1 = normalize(v1);
    const n2 = normalize(v2);
    const dot = Math.abs(n1[0] * n2[0] + n1[1] * n2[1] + n1[2] * n2[2]);
    return dot > 0.99;
}

/**
 * Compute eigenvalues and eigenvectors using ml-matrix.
 */
function computeEigen(matrix: Matrix3x3): EigenResult[] {
    try {
        const m = new Matrix(matrix);
        const eig = new EigenvalueDecomposition(m);

        const realValues = eig.realEigenvalues;
        const imagValues = eig.imaginaryEigenvalues;
        const eigenvectors = eig.eigenvectorMatrix;

        const results: EigenResult[] = [];

        for (let i = 0; i < 3; i++) {
            if (Math.abs(imagValues[i]) < 0.01) {
                const λ = realValues[i];
                const v: Vector3 = [
                    eigenvectors.get(0, i),
                    eigenvectors.get(1, i),
                    eigenvectors.get(2, i),
                ];

                const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
                if (len < 0.01) continue;

                const normalized: Vector3 = [v[0] / len, v[1] / len, v[2] / len];

                // Verify Av is parallel to v
                const Av = matVec(matrix, normalized);
                if (areParallel(Av, normalized)) {
                    let isUnique = true;
                    for (const existing of results) {
                        const dot = Math.abs(
                            normalized[0] * existing.eigenvector[0] +
                            normalized[1] * existing.eigenvector[1] +
                            normalized[2] * existing.eigenvector[2]
                        );
                        if (dot > 0.99) {
                            isUnique = false;
                            break;
                        }
                    }

                    if (isUnique) {
                        results.push({
                            eigenvalue: λ,
                            eigenvector: normalized,
                            isReal: true,
                        });
                    }
                }
            }
        }

        return results;
    } catch (e) {
        console.warn('Eigenvalue computation failed:', e);
        return [];
    }
}

export function EigenvectorDisplay({
    matrix,
    transformation,
    length = 1.5,
    showLabels = true,
}: EigenvectorDisplayProps) {
    const eigenData = useMemo(() => computeEigen(matrix), [matrix]);

    const hasComplexEigenvalues = eigenData.length < 3;
    const colors = ['#fbbf24', '#fb923c', '#f472b6'];

    return (
        <group>
            {hasComplexEigenvalues && (
                <Html
                    position={[0, 2.5, 0]}
                    center
                    style={{
                        color: '#94a3b8',
                        fontSize: '11px',
                        fontFamily: 'monospace',
                        textShadow: '0 0 4px rgba(0,0,0,0.9)',
                        pointerEvents: 'none',
                        whiteSpace: 'nowrap',
                        background: 'rgba(0,0,0,0.5)',
                        padding: '4px 8px',
                        borderRadius: '4px',
                    }}
                >
                    {eigenData.length === 0
                        ? 'All eigenvalues are complex'
                        : `${3 - eigenData.length} complex eigenvalue${eigenData.length === 1 ? 's' : ''}`
                    }
                </Html>
            )}
            {eigenData.map((eigen, i) => {
                const color = colors[i % colors.length];
                const λ = eigen.eigenvalue;

                // Original eigenvector (display length)
                const originalVec: Vector3 = [
                    eigen.eigenvector[0] * length,
                    eigen.eigenvector[1] * length,
                    eigen.eigenvector[2] * length,
                ];

                // Transformed direction: transformation * originalVec
                // Since our SVD now preserves the sign/mapping of A correctly at p=3,
                // this will align perfectly with originalVec's direction (scaled by λ).
                const animatedVec = matVec(transformation, originalVec);

                // Calculate directions for cones
                const originalDir = new THREE.Vector3(...eigen.eigenvector);
                const animatedDir = new THREE.Vector3(...animatedVec);
                const animatedLen = animatedDir.length();
                if (animatedLen > 0.01) animatedDir.normalize();

                const getConeRotation = (dir: THREE.Vector3) => {
                    const quat = new THREE.Quaternion();
                    quat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
                    return new THREE.Euler().setFromQuaternion(quat);
                };

                const coneSize = 0.06;
                const originalConePos = originalDir.clone().multiplyScalar(length - coneSize * 1.5);
                const animatedConePos = new THREE.Vector3(...animatedVec).sub(
                    animatedDir.clone().multiplyScalar(coneSize * 1.5)
                );

                return (
                    <group key={i}>
                        {/* Original eigenvector (dashed, faded) - shows starting direction */}
                        <Line
                            points={[
                                new THREE.Vector3(0, 0, 0),
                                originalConePos,
                            ]}
                            color={color}
                            lineWidth={2}
                            transparent
                            opacity={0.4}
                            dashed
                            dashSize={0.08}
                            gapSize={0.05}
                        />
                        <Cone
                            args={[coneSize * 0.7, coneSize * 2, 8]}
                            position={originalConePos}
                            rotation={getConeRotation(originalDir)}
                        >
                            <meshStandardMaterial color={color} transparent opacity={0.4} />
                        </Cone>

                        {/* Animated eigenvector (solid) - shows current transformed position */}
                        <Line
                            points={[
                                new THREE.Vector3(0, 0, 0),
                                animatedConePos,
                            ]}
                            color={color}
                            lineWidth={3}
                            transparent
                            opacity={0.9}
                        />
                        <Cone
                            args={[coneSize, coneSize * 2.5, 8]}
                            position={animatedConePos}
                            rotation={getConeRotation(animatedDir)}
                        >
                            <meshStandardMaterial color={color} />
                        </Cone>

                        {/* Label */}
                        {showLabels && (
                            <Html
                                position={animatedVec}
                                center
                                style={{
                                    color,
                                    fontSize: '12px',
                                    fontWeight: 'bold',
                                    fontFamily: 'monospace',
                                    textShadow: '0 0 4px rgba(0,0,0,0.9)',
                                    pointerEvents: 'none',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                λ={λ.toFixed(2)}
                            </Html>
                        )}
                    </group>
                );
            })}
        </group>
    );
}
