/**
 * SVDScene - Main 3D scene component for SVD visualization
 * 
 * This component renders the Three.js canvas and all visualization elements.
 * It includes both the original sphere/points visualization and the new
 * Vector Laboratory features (basis vectors, cube, grid, etc.)
 */
import { Suspense, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, PerspectiveCamera } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { SVDResult, Matrix3x3 } from '../types';
import { getTransformationAtProgress } from '../utils/svd';

// Original visualization components
import { TransformedSphere, IsoSpherePoints } from './TransformedSphere';
import { TraceLineGroup } from './TraceLine';
import { BoundingBox, ReferenceAxes } from './BoundingBox';

// Vector Laboratory components
import { BasisVectors } from './BasisVectors';
import { Cube } from './Cube';
import { GridPlane } from './GridPlane';
import { DraggableVector, setOrbitControlsRef } from './DraggableVector';
import { EigenvectorDisplay } from './EigenvectorDisplay';

interface SVDSceneProps {
    svd: SVDResult;
    matrix?: Matrix3x3;
    progress: number;
    // Original visualizations
    showSphere?: boolean;
    showPoints?: boolean;
    showTraceLines?: boolean;
    showBoundingBox?: boolean;
    wireframeMode?: boolean;
    // Vector Laboratory
    showBasisVectors?: boolean;
    showCube?: boolean;
    showGridPlane?: boolean;
    showDraggableVector?: boolean;
    draggableVector?: [number, number, number];
    showEigenvectors?: boolean;
}

/**
 * Inner scene content (must be inside Canvas)
 */
function SceneContent({
    svd,
    matrix,
    progress,
    showSphere = true,
    showPoints = true,
    showTraceLines = true,
    showBoundingBox = true,
    wireframeMode = false,
    showBasisVectors = false,
    showCube = false,
    showGridPlane = false,
    showDraggableVector = false,
    draggableVector,
    showEigenvectors = false,
}: SVDSceneProps) {
    // Compute the current transformation matrix based on progress
    const transformation: Matrix3x3 = getTransformationAtProgress(svd, progress);

    // Ref for OrbitControls - shared with DraggableVector
    const controlsRef = useRef<OrbitControlsImpl>(null);

    // Set global ref for DraggableVector to access
    useEffect(() => {
        setOrbitControlsRef(controlsRef);
    }, []);

    return (
        <>
            {/* Camera and Controls */}
            {/* Lowered Y slightly to [4, 2, 4] to improve vertical centering perspective */}
            <PerspectiveCamera makeDefault position={[4, 2, 4]} fov={50} />
            <OrbitControls
                ref={controlsRef}
                target={[0, 0, 0]} // Ensure we look exactly at the center
                enableDamping
                dampingFactor={0.05}
                minDistance={2}
                maxDistance={15}
                autoRotate={false}
                autoRotateSpeed={0.5}
            />

            {/* Lighting */}
            <ambientLight intensity={0.4} />
            <directionalLight position={[5, 5, 5]} intensity={0.8} castShadow color="#fff7ed" /> {/* Warm white */}
            <directionalLight position={[-5, -5, -5]} intensity={0.3} color="#fcd34d" /> {/* Amber tint */}
            <pointLight position={[0, 0, 0]} intensity={0.5} color="#f59e0b" /> {/* Bright Amber center */}

            {/* Environment for reflections */}
            <Environment preset="night" />

            {/* Reference grid */}
            <Grid
                args={[10, 10]}
                position={[0, -2, 0]}
                cellSize={0.5}
                cellThickness={0.5}
                cellColor="#44403c" // Warm grey
                sectionSize={2}
                sectionThickness={1}
                sectionColor="#57534e" // Lighter warm grey
                fadeDistance={15}
                fadeStrength={1}
                followCamera={false}
                infiniteGrid
            />

            {/* Reference axes (static) - Always visible */}
            <ReferenceAxes length={2.5} opacity={0.3} />

            {/* ================================================================ */}
            {/* Original Visualizations */}
            {/* ================================================================ */}

            {/* Main transformed sphere */}
            {/* Main transformed sphere (Surface) */}
            {showSphere && (
                <TransformedSphere
                    transformation={transformation}
                    radius={1}
                    segments={32}
                    opacity={0.85}
                    wireframe={false}
                />
            )}

            {/* Wireframe (Overlay or Standalone) */}
            {wireframeMode && (
                <TransformedSphere
                    transformation={transformation}
                    // Add slight radius offset to prevent z-fighting when overlaying on surface
                    radius={showSphere ? 1.002 : 1}
                    segments={32}
                    opacity={0.4}
                    wireframe={true}
                />
            )}

            {/* Iso-sphere points for vertex tracking */}
            {showPoints && (
                <IsoSpherePoints
                    transformation={transformation}
                    radius={1.01}
                    segments={16}
                    pointSize={0.04}
                />
            )}

            {/* Trace lines showing vector paths */}
            {showTraceLines && (
                <TraceLineGroup
                    svd={svd}
                    progress={progress}
                    radius={1}
                    showSphere={showSphere}
                    showCube={showCube}
                    showBasisVectors={showBasisVectors}
                    showDraggableVector={showDraggableVector}
                    draggableVector={draggableVector}
                    showEigenvectors={showEigenvectors}
                    matrix={matrix}
                />
            )}

            {/* Bounding box */}
            {showBoundingBox && (
                <BoundingBox
                    transformation={transformation}
                    size={1}
                    color="#f59e0b" // Warm Amber
                    lineWidth={1.5}
                    opacity={0.5}
                />
            )}

            {/* ================================================================ */}
            {/* Vector Laboratory Visualizations */}
            {/* ================================================================ */}

            {/* Labeled basis vectors (î, ĵ, k̂) */}
            {showBasisVectors && (
                <BasisVectors
                    transformation={transformation}
                    length={1.5}
                    showLabels
                    showOriginal
                />
            )}

            {/* Unit cube with RGB vertices */}
            {showCube && (
                <Cube
                    transformation={transformation}
                    size={0.8}
                    showVertices
                    showEdges
                />
            )}

            {/* Grid plane (XY) */}
            {showGridPlane && (
                <GridPlane
                    transformation={transformation}
                    size={1.2}
                    divisions={8}
                    orientation="xy"
                    showPoints
                />
            )}

            {/* Interactive draggable vector */}
            {showDraggableVector && (
                <DraggableVector
                    transformation={transformation}
                    initialVector={[1, 0.5, 0.3]}
                />
            )}

            {/* Eigenvector display */}
            {showEigenvectors && matrix && (
                <EigenvectorDisplay
                    matrix={matrix}
                    transformation={transformation}
                    length={1.5}
                    showLabels
                />
            )}
        </>
    );
}

/**
 * Main SVD Scene wrapper with Canvas
 */
export function SVDScene(props: SVDSceneProps) {
    // Determine background color based on theme (approximate match to --background)
    // hsl(20, 20%, 6%) => #120e0b (Very dark warm brown/black)
    const bgColor = '#120e0b';
    const fogColor = '#120e0b';

    return (
        <Canvas
            shadows
            dpr={[1, 2]}
            gl={{
                antialias: true,
                alpha: false,
                powerPreference: 'high-performance',
            }}
            style={{
                background: 'transparent',
            }}
        >
            <color attach="background" args={[bgColor]} />
            <fog attach="fog" args={[fogColor, 10, 25]} />

            <Suspense fallback={null}>
                <SceneContent {...props} />
            </Suspense>
        </Canvas>
    );
}
