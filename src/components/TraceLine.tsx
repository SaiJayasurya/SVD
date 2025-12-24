/**
 * TraceLine - Ghost trajectory paths showing vector journey through SVD phases
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import type { Matrix3x3, Vector3 } from '../types';
import { multiplyMatrixVector, identityMatrix, createScalingMatrix, multiplyMatrices } from '../utils/svd';
import type { SVDResult } from '../types';

interface TraceLineProps {
    startPoint: Vector3;
    svd: SVDResult;
    progress: number;
    color?: string;
    lineWidth?: number;
    numSegments?: number;
}

/**
 * Single trace line showing the path of one vector through the transformation
 */
export function TraceLine({
    startPoint,
    svd,
    progress,
    color = '#00ffff',
    lineWidth = 2,
    numSegments = 50,
}: TraceLineProps) {
    const { U, S, Vt } = svd;
    const sigmaMatrix = createScalingMatrix(S);

    // Compute the path points from t=0 to t=progress
    const points = useMemo(() => {
        const pts: THREE.Vector3[] = [];
        const I = identityMatrix();

        // Generate points along the transformation path
        for (let i = 0; i <= numSegments; i++) {
            const t = (i / numSegments) * Math.min(progress, 3);

            let matrix: Matrix3x3;

            if (t <= 1) {
                // Interpolate from Identity to V^T
                matrix = lerpMatrix(I, Vt, t);
            } else if (t <= 2) {
                // Interpolate from V^T to Σ*V^T
                const localT = t - 1;
                const sigmaVt = multiplyMatrices(sigmaMatrix, Vt);
                matrix = lerpMatrix(Vt, sigmaVt, localT);
            } else {
                // Interpolate from Σ*V^T to U*Σ*V^T
                const localT = t - 2;
                const sigmaVt = multiplyMatrices(sigmaMatrix, Vt);
                const uSigmaVt = multiplyMatrices(U, sigmaVt);
                matrix = lerpMatrix(sigmaVt, uSigmaVt, localT);
            }

            const transformed = multiplyMatrixVector(matrix, startPoint);
            pts.push(new THREE.Vector3(transformed[0], transformed[1], transformed[2]));
        }

        return pts;
    }, [startPoint, svd, progress, numSegments, U, S, Vt, sigmaMatrix]);

    if (points.length < 2) return null;

    return (
        <Line
            points={points}
            color={color}
            lineWidth={lineWidth}
            transparent
            opacity={0.7}
        />
    );
}

// Helper function for matrix interpolation
function lerpMatrix(a: Matrix3x3, b: Matrix3x3, t: number): Matrix3x3 {
    return [
        [lerp(a[0][0], b[0][0], t), lerp(a[0][1], b[0][1], t), lerp(a[0][2], b[0][2], t)],
        [lerp(a[1][0], b[1][0], t), lerp(a[1][1], b[1][1], t), lerp(a[1][2], b[1][2], t)],
        [lerp(a[2][0], b[2][0], t), lerp(a[2][1], b[2][1], t), lerp(a[2][2], b[2][2], t)],
    ];
}

function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

interface TraceLineGroupProps {
    svd: SVDResult;
    progress: number;
    radius?: number;
}

/**
 * Group of trace lines for multiple vectors on the sphere
 */
export function TraceLineGroup({
    svd,
    progress,
    radius = 1,
}: TraceLineGroupProps) {
    // Select representative vectors on the sphere
    const traceVectors: { point: Vector3; color: string }[] = useMemo(() => [
        { point: [radius, 0, 0], color: '#ff4444' },      // +X (red)
        { point: [-radius, 0, 0], color: '#ff8888' },     // -X (light red)
        { point: [0, radius, 0], color: '#44ff44' },      // +Y (green)
        { point: [0, -radius, 0], color: '#88ff88' },     // -Y (light green)
        { point: [0, 0, radius], color: '#4444ff' },      // +Z (blue)
        { point: [0, 0, -radius], color: '#8888ff' },     // -Z (light blue)
        // Diagonal vectors
        { point: [radius * 0.577, radius * 0.577, radius * 0.577], color: '#ffff44' },
        { point: [-radius * 0.577, -radius * 0.577, -radius * 0.577], color: '#ff44ff' },
    ], [radius]);

    return (
        <group>
            {traceVectors.map((vec, i) => (
                <TraceLine
                    key={i}
                    startPoint={vec.point}
                    svd={svd}
                    progress={progress}
                    color={vec.color}
                    lineWidth={2}
                />
            ))}
        </group>
    );
}
