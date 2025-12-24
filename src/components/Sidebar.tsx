/**
 * Sidebar - Compact container for all UI controls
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
    const [showSVDDetails, setShowSVDDetails] = useState(false);

    return (
        <div className="w-80 h-full overflow-y-auto glass-card flex flex-col gap-4 p-4">
            {/* Header - Compact */}
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                    SVD Visualizer
                </h1>
                <SVDInfoBadge svd={svd} />
            </div>

            {/* Input Mode Tabs - Compact */}
            <div className="flex gap-1">
                <button
                    onClick={() => setInputMode('direct')}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${inputMode === 'direct'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50'
                            : 'bg-slate-700/30 text-slate-400 hover:text-slate-200'
                        }`}
                >
                    Matrix
                </button>
                <button
                    onClick={() => setInputMode('constructor')}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${inputMode === 'constructor'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50'
                            : 'bg-slate-700/30 text-slate-400 hover:text-slate-200'
                        }`}
                >
                    Constructor
                </button>
            </div>

            {/* Matrix Input Section */}
            {inputMode === 'direct' ? (
                <div className="space-y-3">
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

            {/* Display Options - Icon-based inline */}
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Display</span>
                <div className="flex gap-1">
                    <IconToggle
                        icon={<SphereIcon />}
                        tooltip="Sphere"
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
                        icon={<AxesIcon />}
                        tooltip="Axes"
                        checked={showAxes}
                        onChange={onShowAxesChange}
                    />
                    <IconToggle
                        icon={<WireframeIcon />}
                        tooltip="Wireframe"
                        checked={wireframeMode}
                        onChange={onWireframeModeChange}
                    />
                </div>
            </div>

            <hr className="border-slate-700/50" />

            {/* SVD Display - Collapsible for space */}
            <div>
                <button
                    onClick={() => setShowSVDDetails(!showSVDDetails)}
                    className="flex items-center justify-between w-full text-sm font-medium text-slate-300 hover:text-slate-100"
                >
                    <span>SVD Decomposition</span>
                    <svg
                        className={`w-4 h-4 transition-transform ${showSVDDetails ? 'rotate-180' : ''}`}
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
                    <div className="mt-2">
                        <SVDDisplay svd={svd} compact />
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="mt-auto pt-2 text-center text-[10px] text-slate-500">
                <p>Drag to rotate • Scroll to zoom</p>
            </div>
        </div>
    );
}

// Icon toggle button with tooltip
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
            className={`p-1.5 rounded transition-all ${checked
                    ? 'bg-indigo-500/30 text-indigo-300'
                    : 'bg-slate-700/30 text-slate-500 hover:text-slate-300'
                }`}
        >
            {icon}
        </button>
    );
}

// Icons
function SphereIcon() {
    return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="9" />
            <ellipse cx="12" cy="12" rx="9" ry="4" />
            <path d="M12 3v18" />
        </svg>
    );
}

function PointsIcon() {
    return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="6" cy="6" r="2" />
            <circle cx="18" cy="6" r="2" />
            <circle cx="6" cy="18" r="2" />
            <circle cx="18" cy="18" r="2" />
            <circle cx="12" cy="12" r="2" />
        </svg>
    );
}

function TraceIcon() {
    return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 12 Q12 4, 20 12" strokeDasharray="2 2" />
            <path d="M4 12 Q12 20, 20 12" />
        </svg>
    );
}

function BoxIcon() {
    return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="4" y="4" width="16" height="16" />
            <path d="M4 4 L10 10 M20 4 L14 10 M4 20 L10 14 M20 20 L14 14" />
        </svg>
    );
}

function AxesIcon() {
    return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20 V4 M12 4 L9 7 M12 4 L15 7" className="text-green-400" stroke="currentColor" />
            <path d="M4 12 H20 M20 12 L17 9 M20 12 L17 15" className="text-red-400" stroke="currentColor" />
        </svg>
    );
}

function WireframeIcon() {
    return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polygon points="12,2 22,8 22,16 12,22 2,16 2,8" />
            <path d="M12 2 V22 M2 8 L22 16 M22 8 L2 16" />
        </svg>
    );
}
