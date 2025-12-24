/**
 * GridPlane - A 2D grid mesh that transforms with the matrix
 * Shows how a flat plane deforms under the SVD transformation
 */
import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { Matrix3x3 } from '../types';
import { multiplyMatrixVector } from '../utils/svd';

type PlaneOrientation = 'xy' | 'xz' | 'yz';

interface GridPlaneProps {
    transformation: Matrix3x3;
    size?: number;
    divisions?: number;
    orientation?: PlaneOrientation;
    showPoints?: boolean;
    pointSize?: number;
}

/**
 * A 2D grid of points connected by lines.
 * The grid lies in the XY plane by default and transforms with the matrix.
 * Color is based on position for tracking deformation.
 */
export function GridPlane({
    transformation,
    size = 1.5,
    divisions = 8,
    orientation = 'xy',
    showPoints = true,
    pointSize = 0.04,
}: GridPlaneProps) {
    const pointsRef = useRef<THREE.Points>(null);
    const geometryRef = useRef<THREE.BufferGeometry>(null);

    // Generate grid vertices based on orientation
    const { baseVertices, colors, gridLines } = useMemo(() => {
        const vertices: [number, number, number][] = [];
        const colorArray: number[] = [];
        const step = (size * 2) / divisions;

        // Generate grid points
        for (let i = 0; i <= divisions; i++) {
            for (let j = 0; j <= divisions; j++) {
                const u = -size + i * step;
                const v = -size + j * step;

                let point: [number, number, number];
                switch (orientation) {
                    case 'xy':
                        point = [u, v, 0];
                        break;
                    case 'xz':
                        point = [u, 0, v];
                        break;
                    case 'yz':
                        point = [0, u, v];
                        break;
                }
                vertices.push(point);

                // Color based on normalized position
                const r = (u / size + 1) / 2;
                const g = (v / size + 1) / 2;
                const b = 0.5; // Fixed blue for plane indicator
                colorArray.push(r, g, b);
            }
        }

        // Generate line segments for grid
        const lines: { start: number; end: number }[] = [];
        const n = divisions + 1; // points per row/column

        // Horizontal lines
        for (let i = 0; i <= divisions; i++) {
            for (let j = 0; j < divisions; j++) {
                lines.push({
                    start: i * n + j,
                    end: i * n + j + 1,
                });
            }
        }

        // Vertical lines
        for (let i = 0; i < divisions; i++) {
            for (let j = 0; j <= divisions; j++) {
                lines.push({
                    start: i * n + j,
                    end: (i + 1) * n + j,
                });
            }
        }

        return {
            baseVertices: vertices,
            colors: new Float32Array(colorArray),
            gridLines: lines,
        };
    }, [size, divisions, orientation]);

    // Set up geometry attributes
    useEffect(() => {
        if (geometryRef.current) {
            const positions = new Float32Array(baseVertices.length * 3);
            baseVertices.forEach((v, i) => {
                positions[i * 3] = v[0];
                positions[i * 3 + 1] = v[1];
                positions[i * 3 + 2] = v[2];
            });
            geometryRef.current.setAttribute(
                'position',
                new THREE.BufferAttribute(positions, 3)
            );
            geometryRef.current.setAttribute(
                'color',
                new THREE.BufferAttribute(colors, 3)
            );
        }
    }, [baseVertices, colors]);

    // Transform vertices each frame
    useFrame(() => {
        if (!geometryRef.current) return;
        const posAttr = geometryRef.current.attributes.position;
        if (!posAttr) return;

        const positions = posAttr.array as Float32Array;
        baseVertices.forEach((v, i) => {
            const transformed = multiplyMatrixVector(transformation, v);
            positions[i * 3] = transformed[0];
            positions[i * 3 + 1] = transformed[1];
            positions[i * 3 + 2] = transformed[2];
        });
        posAttr.needsUpdate = true;
    });

    // Compute transformed line positions
    const transformedLines = useMemo(() => {
        return gridLines.map(({ start, end }) => {
            const p1 = multiplyMatrixVector(transformation, baseVertices[start]);
            const p2 = multiplyMatrixVector(transformation, baseVertices[end]);
            // Blend colors of connected vertices
            const r = (colors[start * 3] + colors[end * 3]) / 2;
            const g = (colors[start * 3 + 1] + colors[end * 3 + 1]) / 2;
            const b = (colors[start * 3 + 2] + colors[end * 3 + 2]) / 2;
            return {
                points: [p1, p2],
                color: new THREE.Color(r, g, b),
            };
        });
    }, [transformation, baseVertices, gridLines, colors]);

    return (
        <group>
            {/* Grid points */}
            {showPoints && (
                <points ref={pointsRef}>
                    <bufferGeometry ref={geometryRef} />
                    <pointsMaterial
                        size={pointSize}
                        vertexColors
                        sizeAttenuation
                        transparent
                        opacity={0.9}
                    />
                </points>
            )}

            {/* Grid lines */}
            {transformedLines.map((line, i) => (
                <Line
                    key={i}
                    points={[
                        new THREE.Vector3(...line.points[0]),
                        new THREE.Vector3(...line.points[1]),
                    ]}
                    color={line.color}
                    lineWidth={1.5}
                    transparent
                    opacity={0.6}
                />
            ))}
        </group>
    );
}
