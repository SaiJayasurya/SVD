/**
 * EigenvectorDisplay - Shows eigenvectors of the matrix
 * 
 * Eigenvectors only scale (don't rotate direction) when multiplied by A.
 * This visualization shows:
 * - Original eigenvector direction (dashed)
 * - Transformed eigenvector (solid) - should point in SAME direction, just scaled
 * 
 * Key insight: For eigenvector v with eigenvalue λ, Av = λv
 * So the transformed vector is just the original vector scaled by λ
 */
import { useMemo } from 'react';
import { Line, Html, Cone } from '@react-three/drei';
import * as THREE from 'three';
import type { Matrix3x3, Vector3 } from '../types';

interface EigenvectorDisplayProps {
    matrix: Matrix3x3;
    transformation: Matrix3x3;  // Current animated transformation
    length?: number;
    showLabels?: boolean;
}

interface EigenResult {
    eigenvalue: number;
    eigenvector: Vector3;
    isReal: boolean;
}

/**
 * Compute eigenvalues and eigenvectors of a 3x3 matrix.
 * Uses power iteration - simplified implementation for visualization.
 */
function computeEigen(matrix: Matrix3x3): EigenResult[] {
    const results: EigenResult[] = [];

    // Helper: matrix-vector multiply
    const matVec = (m: Matrix3x3, v: Vector3): Vector3 => [
        m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
        m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
        m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
    ];

    // Normalize vector
    const normalize = (v: Vector3): Vector3 => {
        const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        return len > 1e-10 ? [v[0] / len, v[1] / len, v[2] / len] : [1, 0, 0];
    };

    // Rayleigh quotient for eigenvalue estimate
    const rayleigh = (m: Matrix3x3, v: Vector3): number => {
        const mv = matVec(m, v);
        const dot = v[0] * mv[0] + v[1] * mv[1] + v[2] * mv[2];
        const vNorm = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
        return dot / vNorm;
    };

    // Power iteration with deflation
    const initVectors: Vector3[] = [
        [1, 0.1, 0.1],
        [0.1, 1, 0.1],
        [0.1, 0.1, 1],
    ];

    const foundEigenvectors: Vector3[] = [];

    for (const init of initVectors) {
        let v = normalize(init);

        for (let i = 0; i < 30; i++) {
            // Deflate
            for (const ev of foundEigenvectors) {
                const dot = v[0] * ev[0] + v[1] * ev[1] + v[2] * ev[2];
                v = [v[0] - dot * ev[0], v[1] - dot * ev[1], v[2] - dot * ev[2]];
            }
            const vLen = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
            if (vLen < 1e-8) break;
            v = normalize(matVec(matrix, v));
        }

        const vLen = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        if (vLen < 0.5) continue;

        // Check if new
        let isNew = true;
        for (const ev of foundEigenvectors) {
            const dot = Math.abs(v[0] * ev[0] + v[1] * ev[1] + v[2] * ev[2]);
            if (dot > 0.95) {
                isNew = false;
                break;
            }
        }

        if (isNew) {
            foundEigenvectors.push(v);
            results.push({
                eigenvalue: rayleigh(matrix, v),
                eigenvector: v,
                isReal: true,
            });
        }
    }

    return results;
}

/**
 * Display eigenvectors showing how they transform.
 * 
 * Key: The "transformation" prop is the animated matrix at current progress.
 * When progress=3, transformation = A = UΣV^T (the full matrix)
 * 
 * For a true eigenvector v of A: Av = λv (same direction, scaled by λ)
 * So at progress=3, the transformed eigenvector should be colinear with original.
 */
export function EigenvectorDisplay({
    matrix,
    transformation,
    length = 1.5,
    showLabels = true,
}: EigenvectorDisplayProps) {
    const eigenData = useMemo(() => computeEigen(matrix), [matrix]);

    // Colors for different eigenvectors
    const colors = ['#fbbf24', '#fb923c', '#f472b6']; // Amber, Orange, Pink

    return (
        <group>
            {eigenData.map((eigen, i) => {
                if (!eigen.isReal) return null;

                const color = colors[i % colors.length];
                const λ = eigen.eigenvalue;

                // Original eigenvector (unit direction, scaled to length)
                const originalVec: Vector3 = [
                    eigen.eigenvector[0] * length,
                    eigen.eigenvector[1] * length,
                    eigen.eigenvector[2] * length,
                ];

                // Expected final position after full A transformation is λ*v (same direction, scaled)
                // At progress=3, animatedVec should align with this direction

                // What the animated transformation actually produces
                const animatedVec: Vector3 = [
                    transformation[0][0] * originalVec[0] + transformation[0][1] * originalVec[1] + transformation[0][2] * originalVec[2],
                    transformation[1][0] * originalVec[0] + transformation[1][1] * originalVec[1] + transformation[1][2] * originalVec[2],
                    transformation[2][0] * originalVec[0] + transformation[2][1] * originalVec[1] + transformation[2][2] * originalVec[2],
                ];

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
                        {/* Original eigenvector direction (dashed, faded) */}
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

                        {/* Animated/transformed eigenvector (solid) */}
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

                        {/* Label with eigenvalue */}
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
