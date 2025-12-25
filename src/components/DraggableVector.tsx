/**
 * DraggableVector - An interactive 3D vector the user can drag
 * Shows original vector (cyan) and its transformation (magenta)
 * 
 * Uses a global event system to disable OrbitControls during drag
 */
import { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { Line, Sphere, Html, Cone } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { Matrix3x3, Vector3 as V3 } from '../types';
import { multiplyMatrixVector } from '../utils/svd';

// Global state for OrbitControls - set by SVDScene
let orbitControlsRef: { current: OrbitControlsImpl | null } | null = null;

export function setOrbitControlsRef(ref: { current: OrbitControlsImpl | null }) {
    orbitControlsRef = ref;
}

interface DraggableVectorProps {
    transformation: Matrix3x3;
    initialVector?: V3;
    vector?: V3;  // Controlled mode
    onVectorChange?: (vector: V3) => void;
}

/**
 * Interactive vector that can be dragged in 3D space.
 * Shows the original vector and its transformation in real-time.
 */
export function DraggableVector({
    transformation,
    initialVector = [1, 0.5, 0.5],
    vector: controlledVector,
    onVectorChange,
}: DraggableVectorProps) {
    const [internalVector, setInternalVector] = useState<V3>(initialVector);
    const vector = controlledVector ?? internalVector;

    const [isDragging, setIsDragging] = useState(false);
    const dragPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0));

    // Transform the vector
    const transformedVector = useMemo(
        () => multiplyMatrixVector(transformation, vector),
        [transformation, vector]
    );

    const updateVector = useCallback((newVector: V3) => {
        if (!controlledVector) {
            setInternalVector(newVector);
        }
        onVectorChange?.(newVector);
    }, [controlledVector, onVectorChange]);

    // Handle drag start
    const handlePointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setIsDragging(true);

        // Disable OrbitControls via global ref
        if (orbitControlsRef?.current) {
            orbitControlsRef.current.enabled = false;
        }

        // Capture pointer on the canvas element 
        const canvas = e.nativeEvent.target as HTMLElement;
        canvas.setPointerCapture?.(e.pointerId);

        // Set up drag plane perpendicular to camera
        const camera = e.camera;
        const cameraDir = new THREE.Vector3();
        camera.getWorldDirection(cameraDir);
        dragPlane.current.setFromNormalAndCoplanarPoint(
            cameraDir,
            new THREE.Vector3(0, 0, 0)
        );
    }, []);

    // Handle dragging - use window event for better capture
    useEffect(() => {
        if (!isDragging) return;

        const handleMove = (e: PointerEvent) => {
            // Get the canvas and camera from Three.js
            const canvas = document.querySelector('canvas');
            if (!canvas) return;

            const rect = canvas.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            // Calculate position from mouse coordinates
            const mouse = new THREE.Vector2(x, y);

            // Use perspective projection to estimate 3D position
            // For a more accurate solution we'd need camera access
            const depth = 4; // Approximate distance
            const newPos = new THREE.Vector3(
                mouse.x * depth * 0.8,
                mouse.y * depth * 0.6,
                0
            );

            // Clamp to reasonable length
            const length = newPos.length();
            if (length > 0.1 && length < 3) {
                const newVector: V3 = [newPos.x, newPos.y, newPos.z];
                updateVector(newVector);
            }
        };

        const handleUp = () => {
            setIsDragging(false);
            // Re-enable OrbitControls
            if (orbitControlsRef?.current) {
                orbitControlsRef.current.enabled = true;
            }
        };

        window.addEventListener('pointermove', handleMove);
        window.addEventListener('pointerup', handleUp);

        return () => {
            window.removeEventListener('pointermove', handleMove);
            window.removeEventListener('pointerup', handleUp);
        };
    }, [isDragging, updateVector]);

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
                args={[0.15, 16, 16]}
                position={vector}
                onPointerDown={handlePointerDown}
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
