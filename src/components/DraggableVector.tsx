/**
 * DraggableVector - An interactive 3D vector the user can drag
 * Shows original vector (cyan) and its transformation (magenta)
 * 
 * Uses useThree to access and temporarily disable OrbitControls during drag
 */
import { useState, useCallback, useRef, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Line, Sphere, Html, Cone } from '@react-three/drei';
import * as THREE from 'three';
import type { Matrix3x3, Vector3 as V3 } from '../types';
import { multiplyMatrixVector } from '../utils/svd';

interface DraggableVectorProps {
    transformation: Matrix3x3;
    initialVector?: V3;
    onVectorChange?: (vector: V3) => void;
}

/**
 * Interactive vector that can be dragged in 3D space.
 * Shows the original vector and its transformation in real-time.
 * Disables OrbitControls while dragging to prevent view rotation.
 */
export function DraggableVector({
    transformation,
    initialVector = [1, 0.5, 0.5],
    onVectorChange,
}: DraggableVectorProps) {
    const [vector, setVector] = useState<V3>(initialVector);
    const [isDragging, setIsDragging] = useState(false);
    const dragPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0));
    const intersection = useRef(new THREE.Vector3());

    // Access the controls from the scene to disable during drag
    const { controls } = useThree();

    // Transform the vector
    const transformedVector = useMemo(
        () => multiplyMatrixVector(transformation, vector),
        [transformation, vector]
    );

    // Handle drag start
    const handlePointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setIsDragging(true);

        // Disable OrbitControls while dragging
        if (controls) {
            (controls as any).enabled = false;
        }

        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);

        // Set up drag plane perpendicular to camera
        const camera = e.camera;
        const cameraDir = new THREE.Vector3();
        camera.getWorldDirection(cameraDir);
        dragPlane.current.setFromNormalAndCoplanarPoint(
            cameraDir,
            new THREE.Vector3(0, 0, 0)
        );
    }, [controls]);

    // Handle dragging
    const handlePointerMove = useCallback((e: ThreeEvent<PointerEvent>) => {
        if (!isDragging) return;
        e.stopPropagation();

        // Cast ray to drag plane
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(
            new THREE.Vector2(
                (e.nativeEvent.clientX / window.innerWidth) * 2 - 1,
                -(e.nativeEvent.clientY / window.innerHeight) * 2 + 1
            ),
            e.camera
        );

        if (raycaster.ray.intersectPlane(dragPlane.current, intersection.current)) {
            // Clamp to reasonable length
            const length = intersection.current.length();
            if (length > 0.1 && length < 3) {
                const newVector: V3 = [
                    intersection.current.x,
                    intersection.current.y,
                    intersection.current.z,
                ];
                setVector(newVector);
                onVectorChange?.(newVector);
            }
        }
    }, [isDragging, onVectorChange]);

    // Handle drag end
    const handlePointerUp = useCallback((e: ThreeEvent<PointerEvent>) => {
        setIsDragging(false);

        // Re-enable OrbitControls
        if (controls) {
            (controls as any).enabled = true;
        }

        (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    }, [controls]);

    // Calculate cone orientation for arrows
    const originalDir = useMemo(() => {
        const v = new THREE.Vector3(...vector);
        return v.length() > 0.01 ? v.normalize() : new THREE.Vector3(1, 0, 0);
    }, [vector]);

    const transformedDir = useMemo(() => {
        const v = new THREE.Vector3(...transformedVector);
        return v.length() > 0.01 ? v.normalize() : new THREE.Vector3(1, 0, 0);
    }, [transformedVector]);

    const getConeRotation = (dir: THREE.Vector3) => {
        const quaternion = new THREE.Quaternion();
        quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        return new THREE.Euler().setFromQuaternion(quaternion);
    };

    const coneSize = 0.06;

    return (
        <group>
            {/* Original vector (cyan) */}
            <Line
                points={[
                    new THREE.Vector3(0, 0, 0),
                    new THREE.Vector3(...vector).sub(originalDir.clone().multiplyScalar(coneSize * 1.5)),
                ]}
                color="#06b6d4"
                lineWidth={3}
                transparent
                opacity={0.9}
            />
            <Cone
                args={[coneSize, coneSize * 2.5, 8]}
                position={new THREE.Vector3(...vector).sub(originalDir.clone().multiplyScalar(coneSize * 1.5))}
                rotation={getConeRotation(originalDir)}
            >
                <meshStandardMaterial color="#06b6d4" />
            </Cone>

            {/* Draggable handle - larger for easier interaction */}
            <Sphere
                args={[0.12, 16, 16]}
                position={vector}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
            >
                <meshStandardMaterial
                    color={isDragging ? '#22d3ee' : '#06b6d4'}
                    emissive={isDragging ? '#06b6d4' : '#000000'}
                    emissiveIntensity={isDragging ? 0.5 : 0}
                    transparent
                    opacity={0.9}
                />
            </Sphere>

            {/* Transformed vector (magenta) */}
            <Line
                points={[
                    new THREE.Vector3(0, 0, 0),
                    new THREE.Vector3(...transformedVector).sub(transformedDir.clone().multiplyScalar(coneSize * 1.5)),
                ]}
                color="#d946ef"
                lineWidth={3}
                transparent
                opacity={0.9}
            />
            <Cone
                args={[coneSize, coneSize * 2.5, 8]}
                position={new THREE.Vector3(...transformedVector).sub(transformedDir.clone().multiplyScalar(coneSize * 1.5))}
                rotation={getConeRotation(transformedDir)}
            >
                <meshStandardMaterial color="#d946ef" />
            </Cone>

            {/* Labels */}
            <Html
                position={vector}
                center
                style={{
                    color: '#06b6d4',
                    fontSize: '13px',
                    fontWeight: 'bold',
                    fontFamily: 'monospace',
                    textShadow: '0 0 4px rgba(0,0,0,0.9)',
                    pointerEvents: 'none',
                    whiteSpace: 'nowrap',
                    transform: 'translate(15px, -15px)',
                }}
            >
                v = [{vector[0].toFixed(2)}, {vector[1].toFixed(2)}, {vector[2].toFixed(2)}]
            </Html>

            <Html
                position={transformedVector}
                center
                style={{
                    color: '#d946ef',
                    fontSize: '13px',
                    fontWeight: 'bold',
                    fontFamily: 'monospace',
                    textShadow: '0 0 4px rgba(0,0,0,0.9)',
                    pointerEvents: 'none',
                    whiteSpace: 'nowrap',
                    transform: 'translate(15px, -15px)',
                }}
            >
                Av = [{transformedVector[0].toFixed(2)}, {transformedVector[1].toFixed(2)}, {transformedVector[2].toFixed(2)}]
            </Html>
        </group>
    );
}
