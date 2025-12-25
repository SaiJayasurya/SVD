/**
 * Sidebar - Control panel for SVD visualization
 * 
 * Includes:
 * - Matrix input (direct values or SVD constructor)
 * - Animation controls
 * - Display options (original visualizations)
 * - Vector Laboratory toggles (new visualizations)
 * - SVD decomposition display
 */
import { useState } from 'react';
import type { Matrix3x3, SVDResult } from '../types';
import { MatrixInput } from './MatrixInput';
import { MatrixPresets } from './MatrixPresets';
import { SVDConstructor } from './SVDConstructor';
import { AnimationSlider } from './AnimationSlider';
import { SVDDisplay, SVDInfoBadge } from './SVDDisplay';

interface SidebarProps {
    matrix: Matrix3x3;
    svd: SVDResult;
    onMatrixChange: (matrix: Matrix3x3) => void;
    progress: number;
    onProgressChange: (progress: number) => void;
    isPlaying: boolean;
    onPlayPause: () => void;
    onReset: () => void;
    speed: number;
    onSpeedChange: (speed: number) => void;
    // Original display options
    showSphere: boolean;
    onShowSphereChange: (show: boolean) => void;
    showPoints: boolean;
    onShowPointsChange: (show: boolean) => void;
    showTraceLines: boolean;
    onShowTraceLinesChange: (show: boolean) => void;
    showBoundingBox: boolean;
    onShowBoundingBoxChange: (show: boolean) => void;
    wireframeMode: boolean;
    onWireframeModeChange: (wireframe: boolean) => void;
    // Vector Laboratory options
    showBasisVectors: boolean;
    onShowBasisVectorsChange: (show: boolean) => void;
    showCube: boolean;
    onShowCubeChange: (show: boolean) => void;
    showGridPlane: boolean;
    onShowGridPlaneChange: (show: boolean) => void;
    showDraggableVector: boolean;
    onShowDraggableVectorChange: (show: boolean) => void;
    draggableVector: [number, number, number];
    onDraggableVectorChange: (vector: [number, number, number]) => void;
    showEigenvectors: boolean;
    onShowEigenvectorsChange: (show: boolean) => void;
}

type InputMode = 'direct' | 'constructor';

export function Sidebar({
    matrix,
    svd,
    onMatrixChange,
    progress,
    onProgressChange,
    isPlaying,
    onPlayPause,
    onReset,
    speed,
    onSpeedChange,
    showSphere,
    onShowSphereChange,
    showPoints,
    onShowPointsChange,
    showTraceLines,
    onShowTraceLinesChange,
    showBoundingBox,
    onShowBoundingBoxChange,
    wireframeMode,
    onWireframeModeChange,
    showBasisVectors,
    onShowBasisVectorsChange,
    showCube,
    onShowCubeChange,
    showGridPlane,
    onShowGridPlaneChange,
    showDraggableVector,
    onShowDraggableVectorChange,
    draggableVector,
    onDraggableVectorChange,
    showEigenvectors,
    onShowEigenvectorsChange,
}: SidebarProps) {
    const [inputMode, setInputMode] = useState<InputMode>('direct');
    const [showSVDDetails, setShowSVDDetails] = useState(false);

    return (
        <div className="w-[22rem] h-full overflow-y-auto glass-card flex flex-col gap-5 p-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                    SVD Visualizer
                </h1>
                <SVDInfoBadge svd={svd} />
            </div>

            {/* Input Mode Tabs */}
            <div className="flex gap-2">
                <button
                    onClick={() => setInputMode('direct')}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors border ${inputMode === 'direct'
                        ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50'
                        : 'bg-slate-700/30 text-slate-400 hover:text-slate-200 border-transparent'
                        }`}
                >
                    Matrix
                </button>
                <button
                    onClick={() => setInputMode('constructor')}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors border ${inputMode === 'constructor'
                        ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50'
                        : 'bg-slate-700/30 text-slate-400 hover:text-slate-200 border-transparent'
                        }`}
                >
                    Constructor
                </button>
            </div>

            {/* Matrix Input Section */}
            {inputMode === 'direct' ? (
                <div className="space-y-4">
                    <MatrixInput
                        matrix={matrix}
                        onChange={onMatrixChange}
                        label="Matrix A"
                    />
                    <MatrixPresets onSelect={onMatrixChange} />
                </div>
            ) : (
                <SVDConstructor onMatrixChange={onMatrixChange} svd={svd} />
            )}

            <hr className="border-slate-700/50" />

            {/* Animation Controls */}
            <AnimationSlider
                progress={progress}
                onChange={onProgressChange}
                isPlaying={isPlaying}
                onPlayPause={onPlayPause}
                onReset={onReset}
                speed={speed}
                onSpeedChange={onSpeedChange}
            />

            <hr className="border-slate-700/50" />

            {/* Display Options - Original */}
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-300">Display</span>
                <div className="flex gap-1.5">
                    <IconToggle
                        icon={<SphereIcon />}
                        tooltip="RGB Sphere"
                        checked={showSphere}
                        onChange={onShowSphereChange}
                    />
                    <IconToggle
                        icon={<PointsIcon />}
                        tooltip="Points"
                        checked={showPoints}
                        onChange={onShowPointsChange}
                    />
                    <IconToggle
                        icon={<TraceIcon />}
                        tooltip="Trace Lines"
                        checked={showTraceLines}
                        onChange={onShowTraceLinesChange}
                    />
                    <IconToggle
                        icon={<BoxIcon />}
                        tooltip="Bounding Box"
                        checked={showBoundingBox}
                        onChange={onShowBoundingBoxChange}
                    />
                    <IconToggle
                        icon={<WireframeIcon />}
                        tooltip="Wireframe"
                        checked={wireframeMode}
                        onChange={onWireframeModeChange}
                    />
                </div>
            </div>

            {/* Vector Laboratory */}
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-amber-400">Vector Lab</span>
                <div className="flex gap-1.5">
                    <IconToggle
                        icon={<BasisIcon />}
                        tooltip="Basis Vectors (î,ĵ,k̂)"
                        checked={showBasisVectors}
                        onChange={onShowBasisVectorsChange}
                    />
                    <IconToggle
                        icon={<CubeIcon />}
                        tooltip="Cube"
                        checked={showCube}
                        onChange={onShowCubeChange}
                    />
                    <IconToggle
                        icon={<GridIcon />}
                        tooltip="Grid Plane"
                        checked={showGridPlane}
                        onChange={onShowGridPlaneChange}
                    />
                    <IconToggle
                        icon={<VectorIcon />}
                        tooltip="Draggable Vector"
                        checked={showDraggableVector}
                        onChange={onShowDraggableVectorChange}
                    />
                    <IconToggle
                        icon={<EigenIcon />}
                        tooltip="Eigenvectors"
                        checked={showEigenvectors}
                        onChange={onShowEigenvectorsChange}
                    />
                </div>
            </div>

            {/* Vector Input - shows when Draggable Vector is enabled */}
            {showDraggableVector && (
                <div className="space-y-2">
                    <span className="text-xs font-medium text-cyan-400">Vector v</span>
                    <div className="flex gap-2">
                        <div className="flex-1">
                            <label className="text-[10px] text-slate-500">X</label>
                            <input
                                type="number"
                                step="0.1"
                                value={draggableVector[0].toFixed(2)}
                                onChange={(e) => onDraggableVectorChange([
                                    parseFloat(e.target.value) || 0,
                                    draggableVector[1],
                                    draggableVector[2]
                                ])}
                                className="w-full bg-slate-800/50 border border-slate-700 rounded px-2 py-1 text-sm text-cyan-300 font-mono"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="text-[10px] text-slate-500">Y</label>
                            <input
                                type="number"
                                step="0.1"
                                value={draggableVector[1].toFixed(2)}
                                onChange={(e) => onDraggableVectorChange([
                                    draggableVector[0],
                                    parseFloat(e.target.value) || 0,
                                    draggableVector[2]
                                ])}
                                className="w-full bg-slate-800/50 border border-slate-700 rounded px-2 py-1 text-sm text-cyan-300 font-mono"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="text-[10px] text-slate-500">Z</label>
                            <input
                                type="number"
                                step="0.1"
                                value={draggableVector[2].toFixed(2)}
                                onChange={(e) => onDraggableVectorChange([
                                    draggableVector[0],
                                    draggableVector[1],
                                    parseFloat(e.target.value) || 0
                                ])}
                                className="w-full bg-slate-800/50 border border-slate-700 rounded px-2 py-1 text-sm text-cyan-300 font-mono"
                            />
                        </div>
                    </div>
                </div>
            )}

            <hr className="border-slate-700/50" />

            {/* SVD Display - Collapsible */}
            <div>
                <button
                    onClick={() => setShowSVDDetails(!showSVDDetails)}
                    className="flex items-center justify-between w-full text-sm font-medium text-slate-300 hover:text-slate-100"
                >
                    <span>SVD Decomposition</span>
                    <svg
                        className={`w-5 h-5 transition-transform ${showSVDDetails ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                {showSVDDetails ? (
                    <div className="mt-3">
                        <SVDDisplay svd={svd} showExplanation />
                    </div>
                ) : (
                    <div className="mt-3">
                        <SVDDisplay svd={svd} compact />
                    </div>
                )}
            </div>
        </div>
    );
}

// ============================================================================
// Icon Toggle Button
// ============================================================================

interface IconToggleProps {
    icon: React.ReactNode;
    tooltip: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

function IconToggle({ icon, tooltip, checked, onChange }: IconToggleProps) {
    return (
        <button
            onClick={() => onChange(!checked)}
            title={tooltip}
            className={`p-2 rounded-lg transition-all ${checked
                ? 'bg-indigo-500/30 text-indigo-300'
                : 'bg-slate-700/30 text-slate-500 hover:text-slate-300'
                }`}
        >
            {icon}
        </button>
    );
}

// ============================================================================
// Icons - Original Display Options
// ============================================================================

function SphereIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="9" />
            <ellipse cx="12" cy="12" rx="9" ry="4" />
            <path d="M12 3v18" />
        </svg>
    );
}

function PointsIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="6" cy="6" r="2.5" />
            <circle cx="18" cy="6" r="2.5" />
            <circle cx="6" cy="18" r="2.5" />
            <circle cx="18" cy="18" r="2.5" />
            <circle cx="12" cy="12" r="2.5" />
        </svg>
    );
}

function TraceIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 12 Q12 4, 20 12" strokeDasharray="2 2" />
            <path d="M4 12 Q12 20, 20 12" />
        </svg>
    );
}

function BoxIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="4" y="4" width="16" height="16" />
            <path d="M4 4 L10 10 M20 4 L14 10 M4 20 L10 14 M20 20 L14 14" />
        </svg>
    );
}

function WireframeIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polygon points="12,2 22,8 22,16 12,22 2,16 2,8" />
            <path d="M12 2 V22 M2 8 L22 16 M22 8 L2 16" />
        </svg>
    );
}

// ============================================================================
// Icons - Vector Laboratory
// ============================================================================

function BasisIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20 V6 M12 6 L9 10 M12 6 L15 10" stroke="#ef4444" />
            <path d="M4 12 H16 M16 12 L12 9 M16 12 L12 15" stroke="#22c55e" />
            <circle cx="18" cy="6" r="2" fill="#3b82f6" stroke="none" />
        </svg>
    );
}

function CubeIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2 L21 7 L21 17 L12 22 L3 17 L3 7 Z" />
            <path d="M12 12 L12 22" />
            <path d="M12 12 L21 7" />
            <path d="M12 12 L3 7" />
        </svg>
    );
}

function GridIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="4" y="4" width="16" height="16" />
            <path d="M4 8 H20 M4 12 H20 M4 16 H20" />
            <path d="M8 4 V20 M12 4 V20 M16 4 V20" />
        </svg>
    );
}

function VectorIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <path d="M4 20 L16 8" stroke="#06b6d4" />
            <path d="M16 8 L12 9 M16 8 L15 12" stroke="#06b6d4" />
            <path d="M4 20 L18 4" stroke="#d946ef" strokeDasharray="2 2" />
        </svg>
    );
}

function EigenIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 12 H20" stroke="#fbbf24" />
            <path d="M20 12 L16 9 M20 12 L16 15" stroke="#fbbf24" />
            <text x="10" y="9" fontSize="8" fill="#fbbf24" stroke="none">λ</text>
        </svg>
    );
}
