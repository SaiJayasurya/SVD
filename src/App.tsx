/**
 * SVD 3D Visualization Application
 * Interactive visualization of Matrix Multiplication via Singular Value Decomposition
 * 
 * Features:
 * - Multiple visualization modes (Vector Laboratory)
 * - Animated SVD decomposition stages
 * - Direct matrix input and SVD Constructor
 */
import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Analytics } from '@vercel/analytics/react';
import './index.css';
import type { Matrix3x3, MatrixPreset } from './types';
import { computeSVD } from './utils/svd';
import { SVDScene } from './components/SVDScene';
import { Sidebar } from './components/Sidebar';
import { BottomControlBar } from './components/BottomControlBar';
import { useAnimation } from './components/AnimationSlider';
import { IntroModal, useIntroModal } from './components/IntroModal';
import { generateRandomMatrix } from './utils/presets';

function App() {
  // Matrix state - Default to Random
  const [matrix, setMatrix] = useState<Matrix3x3>(() => generateRandomMatrix());

  // Compute SVD whenever matrix changes
  const svd = useMemo(() => computeSVD(matrix), [matrix]);

  // Animation state
  const {
    progress,
    setProgress,
    isPlaying,
    speed,
    setSpeed,
    handlePlayPause,
    handleReset,
  } = useAnimation(0);

  // Intro modal
  const { showIntro, closeIntro, openIntro } = useIntroModal();

  // Ref to track if we have already auto-played to prevent loops on reset
  const hasAutoplayed = useRef(false);

  // Autoplay Logic:
  // Trigger when intro is NOT shown (either closed by user OR previously closed/hidden on load)
  useEffect(() => {
    if (!showIntro && !hasAutoplayed.current) {
      if (progress === 0 && !isPlaying) {
        handlePlayPause();
        hasAutoplayed.current = true;
      }
    }
  }, [showIntro, progress, isPlaying, handlePlayPause]);


  // ==========================================================================
  // Display Options
  // ==========================================================================
  // Default visualization settings (Showcase-like: Sphere + Points + Box + Trace)
  const [showSphere, setShowSphere] = useState(true);
  const [showPoints, setShowPoints] = useState(true);
  const [showTraceLines, setShowTraceLines] = useState(false); // Enable by default for random loop
  const [showBoundingBox, setShowBoundingBox] = useState(true);
  const [wireframeMode, setWireframeMode] = useState(false);

  // ==========================================================================
  // Vector Laboratory
  // ==========================================================================
  const [showBasisVectors, setShowBasisVectors] = useState(false);
  const [showCube, setShowCube] = useState(false);
  const [showGridPlane, setShowGridPlane] = useState(false);
  const [showDraggableVector, setShowDraggableVector] = useState(false);
  const [draggableVector, setDraggableVector] = useState<[number, number, number]>([1, 0.5, 0.3]);
  const [showEigenvectors, setShowEigenvectors] = useState(false);

  // Handle matrix changes
  const handleMatrixChange = useCallback((newMatrix: Matrix3x3) => {
    setMatrix(newMatrix);
  }, []);

  // Handle progress changes
  const handleProgressChange = useCallback((newProgress: number) => {
    setProgress(newProgress);
  }, [setProgress]);

  // Handle preset selection
  const handlePresetSelect = useCallback((preset: MatrixPreset) => {
    // 1. Set the matrix
    setMatrix(preset.matrix);

    // 2. Reset animation
    handleReset();

    // 3. Reset ALL visuals to false first (clean slate)
    setShowSphere(false);
    setShowPoints(false);
    setShowTraceLines(false);
    setShowBoundingBox(false);
    setShowBasisVectors(false);
    setShowCube(false);
    setShowGridPlane(false);
    setShowDraggableVector(false);
    setShowEigenvectors(false);
    setWireframeMode(false);

    // 4. Apply auto-options OR defaults
    if (preset.autoOptions) {
      // Apply specific options
      if (preset.autoOptions.showSphere) setShowSphere(true);
      if (preset.autoOptions.showPoints) setShowPoints(true);
      if (preset.autoOptions.showTraceLines) setShowTraceLines(true);
      if (preset.autoOptions.showBoundingBox) setShowBoundingBox(true);
      if (preset.autoOptions.showBasisVectors) setShowBasisVectors(true);
      if (preset.autoOptions.showCube) setShowCube(true);
      if (preset.autoOptions.showGridPlane) setShowGridPlane(true);
      if (preset.autoOptions.showDraggableVector) setShowDraggableVector(true);
      if (preset.autoOptions.showEigenvectors) setShowEigenvectors(true);
    } else {
      // Default view for presets without specific config (e.g. Identity, Rotation)
      // Standard geometric view: Sphere + Points + Bounding Box
      setShowSphere(true);
      setShowPoints(true);
      setShowBoundingBox(true);
    }
  }, [handleReset]);

  return (
    <main className="w-full h-full flex relative overflow-hidden bg-background text-foreground selection:bg-primary/30">
      <Analytics />
      
      {/* Atmospheric Background with warm amber gradient */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background opacity-50" />
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-background to-transparent" />
      </div>

      {/* Intro Modal */}
      {showIntro && <IntroModal onClose={closeIntro} />}

      {/* Main Content Layout: Sidebar | Right Column */}

      {/* 1. Sidebar (Full Height, Left) */}
      <Sidebar
        matrix={matrix}
        svd={svd}
        onMatrixChange={handleMatrixChange}
        onPresetSelect={handlePresetSelect}
        // Original display options
        showSphere={showSphere}
        onShowSphereChange={setShowSphere}
        showPoints={showPoints}
        onShowPointsChange={setShowPoints}
        showTraceLines={showTraceLines}
        onShowTraceLinesChange={setShowTraceLines}
        showBoundingBox={showBoundingBox}
        onShowBoundingBoxChange={setShowBoundingBox}
        wireframeMode={wireframeMode}
        onWireframeModeChange={setWireframeMode}
        // Vector Laboratory
        showBasisVectors={showBasisVectors}
        onShowBasisVectorsChange={setShowBasisVectors}
        showCube={showCube}
        onShowCubeChange={setShowCube}
        showGridPlane={showGridPlane}
        onShowGridPlaneChange={setShowGridPlane}
        showDraggableVector={showDraggableVector}
        onShowDraggableVectorChange={setShowDraggableVector}
        draggableVector={draggableVector}
        onDraggableVectorChange={setDraggableVector}
        showEigenvectors={showEigenvectors}
        onShowEigenvectorsChange={setShowEigenvectors}
      />

      {/* 2. Right Column: Scene + Bottom Bar */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* 3D Scene (Takes remaining space) */}
        <div className="flex-1 relative w-full min-w-0">
          <SVDScene
            svd={svd}
            matrix={matrix}
            progress={progress}
            showSphere={showSphere}
            showPoints={showPoints}
            showTraceLines={showTraceLines}
            showBoundingBox={showBoundingBox}
            wireframeMode={wireframeMode}
            // Vector Laboratory
            showBasisVectors={showBasisVectors}
            showCube={showCube}
            showGridPlane={showGridPlane}
            showDraggableVector={showDraggableVector}
            draggableVector={draggableVector}
            showEigenvectors={showEigenvectors}
          />

          {/* Floating info overlay */}
          <div className="absolute top-4 left-4 glass px-4 py-2 rounded-lg border border-border/50">
            <div className="text-xs text-muted-foreground font-medium">
              Stage: <span className="text-foreground">{getStageLabel(progress)}</span>
            </div>
          </div>

          {/* Help button to reopen intro */}
          <button
            onClick={openIntro}
            className="absolute top-4 right-4 glass p-2 rounded-lg hover:bg-muted/50 transition-colors border border-border/50"
            title="About SVD Visualizer"
          >
            <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>

          {/* Controls hint */}
          <div className="absolute bottom-4 left-4 glass px-4 py-2 rounded-lg text-xs text-muted-foreground border border-border/50">
            <span className="text-foreground font-semibold">Controls:</span> Drag to rotate • Scroll to zoom
          </div>
        </div>

        {/* Bottom Control Bar (Fixed Height) */}
        <BottomControlBar
          progress={progress}
          onChange={handleProgressChange}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          onReset={handleReset}
          speed={speed}
          onSpeedChange={setSpeed}
        />
      </div>
    </main>
  );
}

/**
 * Get human-readable label for current animation stage
 */
function getStageLabel(progress: number): string {
  if (progress < 1) return progress === 0 ? 'Identity' : 'V^T Rotation';
  if (progress < 2) {
    if (progress === 1) return 'After V^T';
    const t = progress - 1;
    if (t <= 1 / 3) return 'Scaling σ₁';
    if (t <= 2 / 3) return 'Scaling σ₂';
    return 'Scaling σ₃';
  }
  if (progress < 3) return progress === 2 ? 'After Σ' : 'U Rotation';
  return 'Complete (UΣV^T)';
}

export default App;
