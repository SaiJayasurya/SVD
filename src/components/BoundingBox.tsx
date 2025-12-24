/**
 * BoundingBox - Dynamic wireframe box that scales with Σ
 */
import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { Matrix3x3 } from '../types';
import { multiplyMatrixVector } from '../utils/svd';

interface BoundingBoxProps {
    transformation: Matrix3x3;
    size?: number;
    color?: string;
    lineWidth?: number;
    opacity?: number;
}

/**
 * A wireframe bounding box that transforms with the SVD matrix
 */
export function BoundingBox({
    transformation,
    size = 1,
    color = '#6366f1',
    lineWidth = 1.5,
    opacity = 0.6,
}: BoundingBoxProps) {
    // Define cube vertices
    const baseVertices: [number, number, number][] = useMemo(() => {
        const s = size;
        return [
            [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s], // Back face
            [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s],     // Front face
        ];
    }, [size]);

    // Define edges as pairs of vertex indices
    const edges = useMemo(() => [
        // Back face
        [0, 1], [1, 2], [2, 3], [3, 0],
        // Front face
        [4, 5], [5, 6], [6, 7], [7, 4],
        // Connecting edges
        [0, 4], [1, 5], [2, 6], [3, 7],
    ], []);

    // Transform vertices and create line segments
    const linePoints = useMemo(() => {
        const transformedVertices = baseVertices.map(v =>
            multiplyMatrixVector(transformation, v)
        );

        return edges.map(([i, j]) => [
            new THREE.Vector3(...transformedVertices[i]),
            new THREE.Vector3(...transformedVertices[j]),
        ]);
    }, [transformation, baseVertices, edges]);

    return (
        <group>
            {linePoints.map((points, i) => (
                <Line
                    key={i}
                    points={points}
                    color={color}
                    lineWidth={lineWidth}
                    transparent
                    opacity={opacity}
                    dashed
                    dashSize={0.1}
                    gapSize={0.05}
                />
            ))}
        </group>
    );
}

interface AxisIndicatorProps {
    transformation: Matrix3x3;
    length?: number;
}

/**
 * Coordinate axes that transform with the matrix
 */
export function TransformedAxes({
    transformation,
    length = 1.5,
}: AxisIndicatorProps) {
    const axisData = useMemo(() => {
        const origin: [number, number, number] = [0, 0, 0];
        const xAxis: [number, number, number] = [length, 0, 0];
        const yAxis: [number, number, number] = [0, length, 0];
        const zAxis: [number, number, number] = [0, 0, length];

        return [
            {
                start: multiplyMatrixVector(transformation, origin),
                end: multiplyMatrixVector(transformation, xAxis),
                color: '#ef4444', // Red for X
            },
            {
                start: multiplyMatrixVector(transformation, origin),
                end: multiplyMatrixVector(transformation, yAxis),
                color: '#22c55e', // Green for Y
            },
            {
                start: multiplyMatrixVector(transformation, origin),
                end: multiplyMatrixVector(transformation, zAxis),
                color: '#3b82f6', // Blue for Z
            },
        ];
    }, [transformation, length]);

    return (
        <group>
            {axisData.map((axis, i) => (
                <Line
                    key={i}
                    points={[
                        new THREE.Vector3(...axis.start),
                        new THREE.Vector3(...axis.end),
                    ]}
                    color={axis.color}
                    lineWidth={3}
                    transparent
                    opacity={0.8}
                />
            ))}
        </group>
    );
}

/**
 * Static reference axes (not transformed)
 */
export function ReferenceAxes({ length = 2, opacity = 0.3 }: { length?: number; opacity?: number }) {
    return (
        <group>
            <Line
                points={[new THREE.Vector3(0, 0, 0), new THREE.Vector3(length, 0, 0)]}
                color="#ef4444"
                lineWidth={1}
                transparent
                opacity={opacity}
                dashed
                dashSize={0.1}
                gapSize={0.1}
            />
            <Line
                points={[new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, length, 0)]}
                color="#22c55e"
                lineWidth={1}
                transparent
                opacity={opacity}
                dashed
                dashSize={0.1}
                gapSize={0.1}
            />
            <Line
                points={[new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, length)]}
                color="#3b82f6"
                lineWidth={1}
                transparent
                opacity={opacity}
                dashed
                dashSize={0.1}
                gapSize={0.1}
            />
        </group>
    );
}
