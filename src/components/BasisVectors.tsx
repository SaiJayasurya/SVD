/**
 * BasisVectors - Standard basis vectors (î, ĵ, k̂) with labels and arrowheads
 * Shows how the unit basis vectors transform under the matrix
 */
import { useMemo } from 'react';
import { Line, Html, Cone } from '@react-three/drei';
import * as THREE from 'three';
import type { Matrix3x3 } from '../types';
import { multiplyMatrixVector } from '../utils/svd';

interface BasisVectorsProps {
    transformation: Matrix3x3;
    length?: number;
    showLabels?: boolean;
    showOriginal?: boolean;
}

/**
 * Labeled basis vectors that transform with the matrix.
 * Shows î (red), ĵ (green), k̂ (blue) with arrowheads and labels.
 */
export function BasisVectors({
    transformation,
    length = 1.5,
    showLabels = true,
    showOriginal = true,
}: BasisVectorsProps) {
    // Define basis vectors
    const basisData = useMemo(() => {
        const xEnd: [number, number, number] = [length, 0, 0];
        const yEnd: [number, number, number] = [0, length, 0];
        const zEnd: [number, number, number] = [0, 0, length];

        // Transform the endpoints
        const transformedX = multiplyMatrixVector(transformation, xEnd);
        const transformedY = multiplyMatrixVector(transformation, yEnd);
        const transformedZ = multiplyMatrixVector(transformation, zEnd);

        return [
            {
                name: 'î',
                original: xEnd,
                transformed: transformedX,
                color: '#ef4444', // Red
            },
            {
                name: 'ĵ',
                original: yEnd,
                transformed: transformedY,
                color: '#22c55e', // Green
            },
            {
                name: 'k̂',
                original: zEnd,
                transformed: transformedZ,
                color: '#3b82f6', // Blue
            },
        ];
    }, [transformation, length]);

    return (
        <group>
            {basisData.map((axis, i) => (
                <group key={i}>
                    {/* Original vector (dashed) */}
                    {showOriginal && (
                        <Line
                            points={[
                                new THREE.Vector3(0, 0, 0),
                                new THREE.Vector3(...axis.original),
                            ]}
                            color={axis.color}
                            lineWidth={1}
                            transparent
                            opacity={0.25}
                            dashed
                            dashSize={0.08}
                            gapSize={0.05}
                        />
                    )}

                    {/* Transformed vector (solid with arrow) */}
                    <ArrowVector
                        start={[0, 0, 0]}
                        end={axis.transformed}
                        color={axis.color}
                        lineWidth={3}
                    />

                    {/* Label at the tip */}
                    {showLabels && (
                        <Html
                            position={axis.transformed}
                            center
                            style={{
                                color: axis.color,
                                fontSize: '14px',
                                fontWeight: 'bold',
                                textShadow: '0 0 4px rgba(0,0,0,0.8)',
                                pointerEvents: 'none',
                                userSelect: 'none',
                            }}
                        >
                            {axis.name}
                        </Html>
                    )}
                </group>
            ))}
        </group>
    );
}

interface ArrowVectorProps {
    start: [number, number, number];
    end: [number, number, number];
    color: string;
    lineWidth?: number;
    coneSize?: number;
}

/**
 * A vector arrow with a cone at the tip
 */
function ArrowVector({
    start,
    end,
    color,
    lineWidth = 2,
    coneSize = 0.08,
}: ArrowVectorProps) {
    // Calculate direction and rotation for cone
    const direction = useMemo(() => {
        const dir = new THREE.Vector3(
            end[0] - start[0],
            end[1] - start[1],
            end[2] - start[2]
        );
        return dir.normalize();
    }, [start, end]);

    // Position cone slightly before end point
    const conePosition = useMemo(() => {
        const offset = coneSize * 1.5;
        return [
            end[0] - direction.x * offset,
            end[1] - direction.y * offset,
            end[2] - direction.z * offset,
        ] as [number, number, number];
    }, [end, direction, coneSize]);

    // Calculate rotation to point cone in direction
    const rotation = useMemo(() => {
        const quaternion = new THREE.Quaternion();
        quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0), // Default cone points up (+Y)
            direction
        );
        return new THREE.Euler().setFromQuaternion(quaternion);
    }, [direction]);

    return (
        <group>
            {/* Line segment */}
            <Line
                points={[
                    new THREE.Vector3(...start),
                    new THREE.Vector3(...conePosition),
                ]}
                color={color}
                lineWidth={lineWidth}
                transparent
                opacity={0.9}
            />
            {/* Arrow cone */}
            <Cone
                args={[coneSize, coneSize * 2.5, 8]}
                position={conePosition}
                rotation={rotation}
            >
                <meshStandardMaterial color={color} />
            </Cone>
        </group>
    );
}

interface SingleVectorProps {
    vector: [number, number, number];
    transformation: Matrix3x3;
    showTransformed?: boolean;
}

/**
 * Display a single vector and its transformation
 * Shows original (cyan) and transformed (magenta) vectors
 */
export function SingleVector({
    vector,
    transformation,
    showTransformed = true,
}: SingleVectorProps) {
    const transformedVector = useMemo(
        () => multiplyMatrixVector(transformation, vector),
        [transformation, vector]
    );

    return (
        <group>
            {/* Original vector */}
            <ArrowVector
                start={[0, 0, 0]}
                end={vector}
                color="#06b6d4" // Cyan
            />
            <Html
                position={vector}
                center
                style={{
                    color: '#06b6d4',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    textShadow: '0 0 4px rgba(0,0,0,0.8)',
                    pointerEvents: 'none',
                }}
            >
                v
            </Html>

            {/* Transformed vector */}
            {showTransformed && (
                <>
                    <ArrowVector
                        start={[0, 0, 0]}
                        end={transformedVector}
                        color="#d946ef" // Magenta
                    />
                    <Html
                        position={transformedVector}
                        center
                        style={{
                            color: '#d946ef',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            textShadow: '0 0 4px rgba(0,0,0,0.8)',
                            pointerEvents: 'none',
                        }}
                    >
                        Av
                    </Html>
                </>
            )}
        </group>
    );
}
