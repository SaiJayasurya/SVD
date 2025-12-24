/**
 * SVDConstructor - Controlled component that displays/edits the current matrix via SVD components
 * Always shows the current SVD values - both tabs are views of the same state
 */
import { useCallback, useMemo } from 'react';
import type { Matrix3x3, SVDResult } from '../types';
import {
    createRotationMatrix,
    createScalingMatrix,
    multiplyMatrices,
    transposeMatrix,
} from '../utils/svd';

interface SVDConstructorProps {
    onMatrixChange: (matrix: Matrix3x3) => void;
    svd: SVDResult; // Current SVD - this is the source of truth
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
    // Extract current values from SVD prop (controlled component pattern)
    const vAngles = useMemo(() => matrixToEulerAngles(svd.V), [svd.V]);
    const uAngles = useMemo(() => matrixToEulerAngles(svd.U), [svd.U]);

    const vRotX = Math.round(vAngles.rx);
    const vRotY = Math.round(vAngles.ry);
    const vRotZ = Math.round(vAngles.rz);

    const sigmaX = svd.S[0];
    const sigmaY = svd.S[1];
    const sigmaZ = svd.S[2];

    const uRotX = Math.round(uAngles.rx);
    const uRotY = Math.round(uAngles.ry);
    const uRotZ = Math.round(uAngles.rz);

    // Build and send new matrix when any value changes
    const updateMatrix = useCallback((
        newVRotX: number, newVRotY: number, newVRotZ: number,
        newSigmaX: number, newSigmaY: number, newSigmaZ: number,
        newURotX: number, newURotY: number, newURotZ: number
    ) => {
        const V = combineRotations(newVRotX, newVRotY, newVRotZ);
        const Vt = transposeMatrix(V);
        const Sigma = createScalingMatrix([newSigmaX, newSigmaY, newSigmaZ]);
        const U = combineRotations(newURotX, newURotY, newURotZ);
        const A = multiplyMatrices(U, multiplyMatrices(Sigma, Vt));
        onMatrixChange(A);
    }, [onMatrixChange]);

    // Handler factories for each slider
    const handleVRotX = (v: number) => updateMatrix(v, vRotY, vRotZ, sigmaX, sigmaY, sigmaZ, uRotX, uRotY, uRotZ);
    const handleVRotY = (v: number) => updateMatrix(vRotX, v, vRotZ, sigmaX, sigmaY, sigmaZ, uRotX, uRotY, uRotZ);
    const handleVRotZ = (v: number) => updateMatrix(vRotX, vRotY, v, sigmaX, sigmaY, sigmaZ, uRotX, uRotY, uRotZ);

    const handleSigmaX = (v: number) => updateMatrix(vRotX, vRotY, vRotZ, v, sigmaY, sigmaZ, uRotX, uRotY, uRotZ);
    const handleSigmaY = (v: number) => updateMatrix(vRotX, vRotY, vRotZ, sigmaX, v, sigmaZ, uRotX, uRotY, uRotZ);
    const handleSigmaZ = (v: number) => updateMatrix(vRotX, vRotY, vRotZ, sigmaX, sigmaY, v, uRotX, uRotY, uRotZ);

    const handleURotX = (v: number) => updateMatrix(vRotX, vRotY, vRotZ, sigmaX, sigmaY, sigmaZ, v, uRotY, uRotZ);
    const handleURotY = (v: number) => updateMatrix(vRotX, vRotY, vRotZ, sigmaX, sigmaY, sigmaZ, uRotX, v, uRotZ);
    const handleURotZ = (v: number) => updateMatrix(vRotX, vRotY, vRotZ, sigmaX, sigmaY, sigmaZ, uRotX, uRotY, v);

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-300">
                    SVD Constructor
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                    Build A = UΣV<sup>T</sup>
                </p>
            </div>

            {/* V Rotation */}
            <div className="space-y-2 p-3 bg-slate-800/30 rounded-lg">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-cyan-400">V Rotation</span>
                    <span className="text-[10px] text-slate-500">First rotation</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <RotationSlider label="X" value={vRotX} onChange={handleVRotX} color="text-red-400" />
                    <RotationSlider label="Y" value={vRotY} onChange={handleVRotY} color="text-green-400" />
                    <RotationSlider label="Z" value={vRotZ} onChange={handleVRotZ} color="text-blue-400" />
                </div>
            </div>

            {/* Singular Values (Σ) */}
            <div className="space-y-2 p-3 bg-slate-800/30 rounded-lg">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-amber-400">Σ Singular Values</span>
                    <span className="text-[10px] text-slate-500">Scaling factors</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <ScaleSlider label="σ₁" value={sigmaX} onChange={handleSigmaX} color="text-red-400" />
                    <ScaleSlider label="σ₂" value={sigmaY} onChange={handleSigmaY} color="text-green-400" />
                    <ScaleSlider label="σ₃" value={sigmaZ} onChange={handleSigmaZ} color="text-blue-400" />
                </div>
            </div>

            {/* U Rotation */}
            <div className="space-y-2 p-3 bg-slate-800/30 rounded-lg">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-purple-400">U Rotation</span>
                    <span className="text-[10px] text-slate-500">Final rotation</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <RotationSlider label="X" value={uRotX} onChange={handleURotX} color="text-red-400" />
                    <RotationSlider label="Y" value={uRotY} onChange={handleURotY} color="text-green-400" />
                    <RotationSlider label="Z" value={uRotZ} onChange={handleURotZ} color="text-blue-400" />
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
        <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
                <span className={color}>{label}</span>
                <span className="font-mono text-slate-400">{value}°</span>
            </div>
            <input
                type="range"
                min="-180"
                max="180"
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="slider-track w-full"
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
        <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
                <span className={color}>{label}</span>
                <span className="font-mono text-slate-400">{value.toFixed(1)}</span>
            </div>
            <input
                type="range"
                min="0"
                max="3"
                step="0.1"
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="slider-track w-full"
            />
        </div>
    );
}
