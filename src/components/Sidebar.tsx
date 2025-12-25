/**
 * Sidebar - Control panel for SVD visualization
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Matrix3x3, SVDResult, MatrixPreset } from '../types';
import { MatrixInput } from './MatrixInput';
import { MatrixPresets } from './MatrixPresets';
import { SVDConstructor } from './SVDConstructor';
import { SVDDisplay, SVDInfoBadge } from './SVDDisplay';
import { cn } from '../utils/cn';
import { ChevronDown, ChevronRight, Info } from 'lucide-react';

interface SidebarProps {
    matrix: Matrix3x3;
    svd: SVDResult;
    onMatrixChange: (matrix: Matrix3x3) => void;
    onPresetSelect: (preset: MatrixPreset) => void;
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
    onPresetSelect,
}: SidebarProps) {
    const [inputMode, setInputMode] = useState<InputMode>('direct');
    const [showSVDDetails, setShowSVDDetails] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-[22rem] h-full shrink-0 overflow-y-auto bg-card/80 backdrop-blur-md border-r border-border flex flex-col gap-3 p-4 pb-8 shadow-2xl z-20"
        >
            {/* Header */}
            <div className="flex items-center justify-between shrink-0">
                <h1 className="text-xl font-bold font-heading bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                    SVD Visualizer
                </h1>
                <SVDInfoBadge svd={svd} />
            </div>

            {/* Input Mode Tabs */}
            <div className="grid grid-cols-2 gap-1 bg-muted/50 p-1 rounded-lg shrink-0">
                <button
                    onClick={() => setInputMode('direct')}
                    className={cn(
                        "py-1.5 px-3 rounded-md text-xs font-medium transition-all duration-300",
                        inputMode === 'direct'
                            ? "bg-background text-primary shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    Matrix
                </button>
                <button
                    onClick={() => setInputMode('constructor')}
                    className={cn(
                        "py-1.5 px-3 rounded-md text-xs font-medium transition-all duration-300",
                        inputMode === 'constructor'
                            ? "bg-background text-primary shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    Constructor
                </button>
            </div>

            {/* Matrix Input Section */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={inputMode}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="shrink-0"
                >
                    {inputMode === 'direct' ? (
                        <div className="space-y-4">
                            <MatrixInput
                                matrix={matrix}
                                onChange={onMatrixChange}
                                label="Matrix A"
                            />
                            <MatrixPresets onSelect={onPresetSelect} />
                        </div>
                    ) : (
                        <SVDConstructor onMatrixChange={onMatrixChange} svd={svd} />
                    )}
                </motion.div>
            </AnimatePresence>

            <div className="h-px bg-border/50 shrink-0" />

            {/* Visualization Groups - Labeled Compact Grid */}
            <div className="space-y-3 shrink-0">
                {/* Visuals */}
                <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1">Visuals</span>
                    <div className="grid grid-cols-2 gap-2">
                        <LabeledToggle label="Surface" icon={<SphereIcon />} checked={showSphere} onChange={onShowSphereChange} />
                        <LabeledToggle label="Wireframe" icon={<WireframeIcon />} checked={wireframeMode} onChange={onWireframeModeChange} />
                        <LabeledToggle label="Points" icon={<PointsIcon />} checked={showPoints} onChange={onShowPointsChange} />
                        <LabeledToggle label="Bounding Box" icon={<BoxIcon />} checked={showBoundingBox} onChange={onShowBoundingBoxChange} />
                    </div>
                </div>

                {/* Geometry */}
                <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1">Geometry</span>
                    <div className="grid grid-cols-2 gap-2">
                        <LabeledToggle label="Basis Vectors" icon={<BasisIcon />} checked={showBasisVectors} onChange={onShowBasisVectorsChange} />
                        <LabeledToggle label="Grid Plane" icon={<GridIcon />} checked={showGridPlane} onChange={onShowGridPlaneChange} />
                        <LabeledToggle label="Unit Cube" icon={<CubeIcon />} checked={showCube} onChange={onShowCubeChange} />
                        <LabeledToggle label="Custom Vector" icon={<VectorIcon />} checked={showDraggableVector} onChange={onShowDraggableVectorChange} />
                    </div>
                </div>

                {/* Analysis */}
                <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1">Analysis</span>
                    <div className="grid grid-cols-2 gap-2">
                        <LabeledToggle label="Trace Lines" icon={<TraceIcon />} checked={showTraceLines} onChange={onShowTraceLinesChange} />
                        <LabeledToggle label="Eigenvectors" icon={<EigenIcon />} checked={showEigenvectors} onChange={onShowEigenvectorsChange} />
                    </div>
                </div>
            </div>

            {/* Vector Input - shows when Draggable Vector is enabled */}
            <AnimatePresence>
                {showDraggableVector && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-2 overflow-hidden shrink-0"
                    >
                        <span className="text-xs font-medium text-accent-foreground/80 flex items-center gap-2">
                            <VectorIcon /> Custom Vector
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                            {['X', 'Y', 'Z'].map((axis, i) => (
                                <div key={axis} className="space-y-1">
                                    <label className="text-[10px] text-muted-foreground font-bold">{axis}</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={draggableVector[i].toFixed(2)}
                                        onChange={(e) => {
                                            const newVec = [...draggableVector] as [number, number, number];
                                            newVec[i] = parseFloat(e.target.value) || 0;
                                            onDraggableVectorChange(newVec);
                                        }}
                                        className="w-full bg-input/50 border border-input rounded-md px-2 py-1 text-xs font-mono text-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="h-px bg-border/50 shrink-0" />

            {/* SVD Display - Collapsible with compact mode */}
            <div className="bg-muted/30 rounded-xl overflow-hidden border border-border/50 shrink-0">
                <button
                    onClick={() => setShowSVDDetails(!showSVDDetails)}
                    className="flex items-center justify-between w-full p-3 text-xs font-medium hover:bg-muted/50 transition-colors"
                >
                    <span className="flex items-center gap-2 text-foreground">
                        <Info className="w-3.5 h-3.5 text-primary" />
                        SVD Decomposition
                    </span>
                    {showSVDDetails ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>

                <AnimatePresence>
                    <motion.div
                        initial={false}
                        animate={{ height: showSVDDetails ? 'auto' : 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-3 pt-0">
                            {showSVDDetails ? <SVDDisplay svd={svd} showExplanation /> : null}
                        </div>
                    </motion.div>
                </AnimatePresence>

                {!showSVDDetails && (
                    <div className="px-3 pb-3">
                        <SVDDisplay svd={svd} compact />
                    </div>
                )}
            </div>
        </motion.div>
    );
}

// ============================================================================
// Icon Toggle Button
// ============================================================================


function LabeledToggle({
    label,
    icon,
    checked,
    onChange
}: {
    label: string;
    icon: React.ReactNode;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <button
            onClick={() => onChange(!checked)}
            className={cn(
                "flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium transition-all duration-200 border",
                checked
                    ? "bg-primary/15 border-primary/30 text-primary shadow-[0_0_10px_-3px_var(--primary)]" // Active State
                    : "bg-muted/30 border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground" // Inactive State
            )}
        >
            <span className={cn("shrink-0", checked ? "text-primary" : "opacity-70")}>
                {/* Clone icon to enforce size consistency if needed, though usually handled by SVGs */}
                {React.cloneElement(icon as React.ReactElement, { className: "w-3.5 h-3.5" })}
            </span>
            <span className="truncate">{label}</span>
        </button>
    );
}

function IconToggle({ icon, tooltip, checked, onChange }: { icon: React.ReactNode, tooltip: string, checked: boolean, onChange: (v: boolean) => void }) {
    return (
        <button
            onClick={() => onChange(!checked)}
            className={cn(
                "p-2 rounded-lg transition-all duration-200 border",
                checked
                    ? "bg-primary/20 border-primary/50 text-primary shadow-[0_0_10px_rgba(251,191,36,0.2)]"
                    : "bg-muted/20 border-border/10 text-muted-foreground hover:bg-muted/40 hover:text-foreground hover:border-border/30"
            )}
            title={tooltip}
        >
            <div className="w-4 h-4 flex items-center justify-center">
                {icon}
            </div>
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
            <path d="M4 20 L16 8" stroke="currentColor" className="text-accent-foreground" />
            <path d="M16 8 L12 9 M16 8 L15 12" stroke="currentColor" className="text-accent-foreground" />
            <path d="M4 20 L18 4" stroke="currentColor" strokeDasharray="2 2" className="text-muted-foreground" />
        </svg>
    );
}

function EigenIcon() {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 12 H20" className="text-primary" />
            <path d="M20 12 L16 9 M20 12 L16 15" className="text-primary" />
            <text x="10" y="9" fontSize="8" fill="currentColor" stroke="none" className="text-primary">λ</text>
        </svg>
    );
}
