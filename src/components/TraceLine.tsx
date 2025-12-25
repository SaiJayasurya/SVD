import { useMemo } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { Matrix, EigenvalueDecomposition } from 'ml-matrix';
import type { Matrix3x3, Vector3 } from '../types';
import { multiplyMatrixVector, identityMatrix, createScalingMatrix, multiplyMatrices, computeEigen } from '../utils/svd';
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
    // Visualization flags
    showSphere?: boolean;
    showCube?: boolean;
    showBasisVectors?: boolean;
    showDraggableVector?: boolean;
    draggableVector?: [number, number, number];
    showEigenvectors?: boolean;
    matrix?: Matrix3x3;
}

/**
 * Group of trace lines for multiple vectors on the sphere
 * Dynamically updates based on visible elements
 */
export function TraceLineGroup({
    svd,
    progress,
    radius = 1,
    showSphere,
    showCube,
    showBasisVectors,
    showDraggableVector,
    draggableVector,
    showEigenvectors,
    matrix,
}: TraceLineGroupProps) {
    // Generate trace points based on active visualizations
    const traceVectors: { point: Vector3; color: string }[] = useMemo(() => {
        const points: { point: Vector3; color: string }[] = [];

        // 1. Sphere Points (Fibonacci Sphere)
        if (showSphere) {
            const numPoints = 24;
            const phi = Math.PI * (3 - Math.sqrt(5));

            for (let i = 0; i < numPoints; i++) {
                const y = 1 - (i / (numPoints - 1)) * 2;
                const r = Math.sqrt(1 - y * y);
                const theta = phi * i;
                const x = Math.cos(theta) * r;
                const z = Math.sin(theta) * r;

                const px = x * radius;
                const py = y * radius;
                const pz = z * radius;

                const rCol = Math.round(((x + 1) / 2) * 255);
                const gCol = Math.round(((y + 1) / 2) * 255);
                const bCol = Math.round(((z + 1) / 2) * 255);

                points.push({
                    point: [px, py, pz],
                    color: `rgb(${rCol}, ${gCol}, ${bCol})`
                });
            }
        }

        // 2. Cube Corners
        if (showCube) {
            const size = 0.8;
            const corners: Vector3[] = [
                [size, size, size], [size, size, -size], [size, -size, size], [size, -size, -size],
                [-size, size, size], [-size, size, -size], [-size, -size, size], [-size, -size, -size]
            ];
            corners.forEach(p => points.push({ point: p, color: '#fbbf24' }));
        }

        // 3. Basis Vectors
        if (showBasisVectors) {
            const len = 1.5;
            points.push({ point: [len, 0, 0], color: '#ef4444' });
            points.push({ point: [0, len, 0], color: '#22c55e' });
            points.push({ point: [0, 0, len], color: '#3b82f6' });
        }

        // 4. Draggable Vector
        if (showDraggableVector && draggableVector) {
            points.push({
                point: draggableVector,
                color: '#d946ef' // Magenta/Pink to match UI
            });
        }

        // 5. Eigenvectors
        if (showEigenvectors && matrix) {
            const eigenvectors = computeEigen(matrix);
            const len = 1.5; // Match EigenvectorDisplay length

            eigenvectors.forEach(v => {
                points.push({
                    point: [v[0] * len, v[1] * len, v[2] * len],
                    color: '#fbbf24' // Yellow/Amber to match EigenvectorDisplay
                });
            });
        }

        return points;
    }, [radius, showSphere, showCube, showBasisVectors, showDraggableVector, draggableVector, showEigenvectors, matrix, svd]);

    return (
        <group>
            {traceVectors.map((vec, i) => (
                <TraceLine
                    key={i}
                    startPoint={vec.point}
                    svd={svd}
                    progress={progress}
                    color={vec.color}
                    lineWidth={1.5}
                />
            ))}
        </group>
    );
}
