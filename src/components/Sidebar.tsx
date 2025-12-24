/**
 * Sidebar - Container for all UI controls with modern styling
 */
import { useState } from 'react';
import type { Matrix3x3, SVDResult } from '../types';
import { MatrixInput } from './MatrixInput';
import { MatrixPresets } from './MatrixPresets';
import { SVDConstructor } from './SVDConstructor';
import { AnimationSlider, useAnimation } from './AnimationSlider';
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
    // Display options
    showSphere: boolean;
    onShowSphereChange: (show: boolean) => void;
    showPoints: boolean;
    onShowPointsChange: (show: boolean) => void;
    showTraceLines: boolean;
    onShowTraceLinesChange: (show: boolean) => void;
    showBoundingBox: boolean;
    onShowBoundingBoxChange: (show: boolean) => void;
    showAxes: boolean;
    onShowAxesChange: (show: boolean) => void;
    wireframeMode: boolean;
    onWireframeModeChange: (wireframe: boolean) => void;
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
    showAxes,
    onShowAxesChange,
    wireframeMode,
    onWireframeModeChange,
}: SidebarProps) {
    const [inputMode, setInputMode] = useState<InputMode>('direct');
    const [showDisplayOptions, setShowDisplayOptions] = useState(false);

    return (
        <div className="w-96 h-full overflow-y-auto glass-card flex flex-col gap-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                        SVD Visualizer
                    </h1>
                    <p className="text-xs text-slate-400 mt-1">
                        Interactive 3D Matrix Decomposition
                    </p>
                </div>
                <SVDInfoBadge svd={svd} />
            </div>

            <hr className="border-slate-700/50" />

            {/* Input Mode Tabs */}
            <div className="flex gap-2">
                <button
                    onClick={() => setInputMode('direct')}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${inputMode === 'direct'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50'
                            : 'bg-slate-700/30 text-slate-400 hover:text-slate-200'
                        }`}
                >
                    Direct Input
                </button>
                <button
                    onClick={() => setInputMode('constructor')}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${inputMode === 'constructor'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50'
                            : 'bg-slate-700/30 text-slate-400 hover:text-slate-200'
                        }`}
                >
                    SVD Constructor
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
                <SVDConstructor onMatrixChange={onMatrixChange} />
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

            {/* Display Options (Collapsible) */}
            <div>
                <button
                    onClick={() => setShowDisplayOptions(!showDisplayOptions)}
                    className="flex items-center justify-between w-full text-sm font-medium text-slate-300 hover:text-slate-100"
                >
                    Display Options
                    <svg
                        className={`w-4 h-4 transition-transform ${showDisplayOptions ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                {showDisplayOptions && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                        <ToggleOption
                            label="Sphere"
                            checked={showSphere}
                            onChange={onShowSphereChange}
                        />
                        <ToggleOption
                            label="Points"
                            checked={showPoints}
                            onChange={onShowPointsChange}
                        />
                        <ToggleOption
                            label="Trace Lines"
                            checked={showTraceLines}
                            onChange={onShowTraceLinesChange}
                        />
                        <ToggleOption
                            label="Bounding Box"
                            checked={showBoundingBox}
                            onChange={onShowBoundingBoxChange}
                        />
                        <ToggleOption
                            label="Axes"
                            checked={showAxes}
                            onChange={onShowAxesChange}
                        />
                        <ToggleOption
                            label="Wireframe"
                            checked={wireframeMode}
                            onChange={onWireframeModeChange}
                        />
                    </div>
                )}
            </div>

            <hr className="border-slate-700/50" />

            {/* SVD Display */}
            <SVDDisplay svd={svd} showExplanation />

            {/* Footer */}
            <div className="mt-auto pt-4 text-center text-xs text-slate-500">
                <p>Drag to rotate • Scroll to zoom</p>
            </div>
        </div>
    );
}

interface ToggleOptionProps {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

function ToggleOption({ label, checked, onChange }: ToggleOptionProps) {
    return (
        <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-slate-700/30 transition-colors">
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-indigo-500 focus:ring-indigo-500 focus:ring-offset-0"
            />
            <span className="text-xs text-slate-400">{label}</span>
        </label>
    );
}
