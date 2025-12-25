/**
 * SVDConstructor - Controlled component that displays/edits the current matrix via SVD components
 * Uses local state to ensure smooth slider operation without jumping values due to SVD re-calculation
 */
import { useCallback, useEffect, useState, useRef } from 'react';
import type { Matrix3x3, SVDResult } from '../types';
import {
    createRotationMatrix,
    createScalingMatrix,
    multiplyMatrices,
    transposeMatrix,
} from '../utils/svd';
import { cn } from '../utils/cn';

interface SVDConstructorProps {
    onMatrixChange: (matrix: Matrix3x3) => void;
    svd: SVDResult;
}

/**
 * Extract Euler angles (XYZ order) from a rotation matrix
 * Returns angles in degrees
 */
function matrixToEulerAngles(m: Matrix3x3): { rx: number; ry: number; rz: number } {
    let rx: number, ry: number, rz: number;

    const sy = -m[2][0];

    if (Math.abs(sy) > 0.9999) {
        ry = Math.asin(Math.max(-1, Math.min(1, sy)));
        rz = Math.atan2(-m[0][1], m[1][1]);
        rx = 0;
    } else {
        ry = Math.asin(Math.max(-1, Math.min(1, sy)));
        rx = Math.atan2(m[2][1], m[2][2]);
        rz = Math.atan2(m[1][0], m[0][0]);
    }

    return {
        rx: rx * 180 / Math.PI,
        ry: ry * 180 / Math.PI,
        rz: rz * 180 / Math.PI,
    };
}

/**
 * Combine Euler rotations: R = Rz * Ry * Rx
 */
function combineRotations(rx: number, ry: number, rz: number): Matrix3x3 {
    const Rx = createRotationMatrix([1, 0, 0], (rx * Math.PI) / 180);
    const Ry = createRotationMatrix([0, 1, 0], (ry * Math.PI) / 180);
    const Rz = createRotationMatrix([0, 0, 1], (rz * Math.PI) / 180);
    return multiplyMatrices(Rz, multiplyMatrices(Ry, Rx));
}

export function SVDConstructor({ onMatrixChange, svd }: SVDConstructorProps) {
    // Initialize local state from props ONCE on mount
    // This effectively "forks" the state. The sliders control this local model.
    // The visualizer displays the result of re-decomposing the resulting matrix,
    // which might differ mathematically but will look identical.
    const [state, setState] = useState(() => {
        const vAngles = matrixToEulerAngles(svd.V);
        const uAngles = matrixToEulerAngles(svd.U);
        return {
            vRotX: Math.round(vAngles.rx),
            vRotY: Math.round(vAngles.ry),
            vRotZ: Math.round(vAngles.rz),
            sigmaX: svd.S[0],
            sigmaY: svd.S[1],
            sigmaZ: svd.S[2],
            uRotX: Math.round(uAngles.rx),
            uRotY: Math.round(uAngles.ry),
            uRotZ: Math.round(uAngles.rz),
        };
    });

    // We use a ref to prevent the effect from firing on the initial render
    // and entering an infinite loop if onMatrixChange is unstable
    const isFirstRender = useRef(true);

    // When local state changes, compute matrix and notify parent
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const V = combineRotations(state.vRotX, state.vRotY, state.vRotZ);
        const Vt = transposeMatrix(V);
        const Sigma = createScalingMatrix([state.sigmaX, state.sigmaY, state.sigmaZ]);
        const U = combineRotations(state.uRotX, state.uRotY, state.uRotZ);

        const A = multiplyMatrices(U, multiplyMatrices(Sigma, Vt));
        onMatrixChange(A);
    }, [state, onMatrixChange]);

    const updateState = (key: keyof typeof state, value: number) => {
        setState(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                    SVD Constructor
                </label>
                <p className="text-xs text-muted-foreground/70 mt-0.5">
                    Build A = UΣV<sup>T</sup>
                </p>
            </div>

            {/* V Rotation */}
            <div className="space-y-3 p-3 bg-muted/20 rounded-xl border border-border/50">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-cyan-400">V Rotation</span>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">First rotation</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <RotationSlider label="X" value={state.vRotX} onChange={(v) => updateState('vRotX', v)} color="text-red-400" />
                    <RotationSlider label="Y" value={state.vRotY} onChange={(v) => updateState('vRotY', v)} color="text-green-400" />
                    <RotationSlider label="Z" value={state.vRotZ} onChange={(v) => updateState('vRotZ', v)} color="text-blue-400" />
                </div>
            </div>

            {/* Singular Values (Σ) */}
            <div className="space-y-3 p-3 bg-muted/20 rounded-xl border border-border/50">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-amber-400">Σ Singular Values</span>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Scaling factors</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <ScaleSlider label="σ₁" value={state.sigmaX} onChange={(v) => updateState('sigmaX', v)} color="text-red-400" />
                    <ScaleSlider label="σ₂" value={state.sigmaY} onChange={(v) => updateState('sigmaY', v)} color="text-green-400" />
                    <ScaleSlider label="σ₃" value={state.sigmaZ} onChange={(v) => updateState('sigmaZ', v)} color="text-blue-400" />
                </div>
            </div>

            {/* U Rotation */}
            <div className="space-y-3 p-3 bg-muted/20 rounded-xl border border-border/50">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-purple-400">U Rotation</span>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Final rotation</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <RotationSlider label="X" value={state.uRotX} onChange={(v) => updateState('uRotX', v)} color="text-red-400" />
                    <RotationSlider label="Y" value={state.uRotY} onChange={(v) => updateState('uRotY', v)} color="text-green-400" />
                    <RotationSlider label="Z" value={state.uRotZ} onChange={(v) => updateState('uRotZ', v)} color="text-blue-400" />
                </div>
            </div>
        </div>
    );
}

interface RotationSliderProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
    color: string;
}

function RotationSlider({ label, value, onChange, color }: RotationSliderProps) {
    return (
        <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
                <span className={cn("font-bold", color)}>{label}</span>
                <span className="font-mono text-muted-foreground">{value}°</span>
            </div>
            <input
                type="range"
                min="-180"
                max="180"
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="slider-track w-full accent-primary"
            />
        </div>
    );
}

interface ScaleSliderProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
    color: string;
}

function ScaleSlider({ label, value, onChange, color }: ScaleSliderProps) {
    return (
        <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
                <span className={cn("font-bold", color)}>{label}</span>
                <span className="font-mono text-muted-foreground">{value.toFixed(1)}</span>
            </div>
            <input
                type="range"
                min="0"
                max="3"
                step="0.1"
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="slider-track w-full accent-primary"
            />
        </div>
    );
}
