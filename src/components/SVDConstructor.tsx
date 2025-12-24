/**
 * SVDConstructor - Build a matrix by defining SVD components with full rotation control
 * Syncs with current matrix's SVD when switching tabs
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import type { Matrix3x3, SVDResult } from '../types';
import {
    createRotationMatrix,
    createScalingMatrix,
    multiplyMatrices,
    transposeMatrix,
} from '../utils/svd';

interface SVDConstructorProps {
    onMatrixChange: (matrix: Matrix3x3) => void;
    svd?: SVDResult; // Current SVD to sync from
}

/**
 * Extract Euler angles (XYZ order) from a rotation matrix
 * Returns angles in degrees
 */
function matrixToEulerAngles(m: Matrix3x3): { rx: number; ry: number; rz: number } {
    // For rotation matrix R = Rz * Ry * Rx (our convention)
    // Extract Euler angles using standard decomposition
    let rx: number, ry: number, rz: number;

    // Check for gimbal lock (when cos(ry) ≈ 0)
    const sy = -m[2][0];

    if (Math.abs(sy) > 0.9999) {
        // Gimbal lock: ry ≈ ±90°
        ry = Math.asin(Math.max(-1, Math.min(1, sy)));
        rz = Math.atan2(-m[0][1], m[1][1]);
        rx = 0;
    } else {
        ry = Math.asin(Math.max(-1, Math.min(1, sy)));
        rx = Math.atan2(m[2][1], m[2][2]);
        rz = Math.atan2(m[1][0], m[0][0]);
    }

    // Convert to degrees
    return {
        rx: rx * 180 / Math.PI,
        ry: ry * 180 / Math.PI,
        rz: rz * 180 / Math.PI,
    };
}

export function SVDConstructor({ onMatrixChange, svd }: SVDConstructorProps) {
    // V Rotation - 3 angles (Euler-like)
    const [vRotX, setVRotX] = useState(0);
    const [vRotY, setVRotY] = useState(0);
    const [vRotZ, setVRotZ] = useState(45);

    // Singular values (scale factors)
    const [sigmaX, setSigmaX] = useState(2);
    const [sigmaY, setSigmaY] = useState(1);
    const [sigmaZ, setSigmaZ] = useState(0.5);

    // U Rotation - 3 angles (Euler-like)
    const [uRotX, setURotX] = useState(0);
    const [uRotY, setURotY] = useState(0);
    const [uRotZ, setURotZ] = useState(30);

    // Track if we've synced from SVD prop to avoid loops
    const hasSyncedRef = useRef(false);
    const isFirstMountRef = useRef(true);

    // Initialize from SVD prop on first mount (when switching tabs)
    useEffect(() => {
        if (svd && isFirstMountRef.current) {
            isFirstMountRef.current = false;

            // Extract V rotation from V matrix (not Vt)
            const vAngles = matrixToEulerAngles(svd.V);
            setVRotX(Math.round(vAngles.rx));
            setVRotY(Math.round(vAngles.ry));
            setVRotZ(Math.round(vAngles.rz));

            // Extract singular values
            setSigmaX(svd.S[0]);
            setSigmaY(svd.S[1]);
            setSigmaZ(svd.S[2]);

            // Extract U rotation
            const uAngles = matrixToEulerAngles(svd.U);
            setURotX(Math.round(uAngles.rx));
            setURotY(Math.round(uAngles.ry));
            setURotZ(Math.round(uAngles.rz));

            hasSyncedRef.current = true;
        }
    }, [svd]);

    // Combine rotations: R = Rz * Ry * Rx
    const combineRotations = useCallback((rx: number, ry: number, rz: number): Matrix3x3 => {
        const Rx = createRotationMatrix([1, 0, 0], (rx * Math.PI) / 180);
        const Ry = createRotationMatrix([0, 1, 0], (ry * Math.PI) / 180);
        const Rz = createRotationMatrix([0, 0, 1], (rz * Math.PI) / 180);
        return multiplyMatrices(Rz, multiplyMatrices(Ry, Rx));
    }, []);

    // Construct the matrix A = U * Σ * V^T
    useEffect(() => {
        // Skip the first effect if we just synced from prop
        if (hasSyncedRef.current) {
            hasSyncedRef.current = false;
            return;
        }

        const V = combineRotations(vRotX, vRotY, vRotZ);
        const Vt = transposeMatrix(V);
        const Sigma = createScalingMatrix([sigmaX, sigmaY, sigmaZ]);
        const U = combineRotations(uRotX, uRotY, uRotZ);

        // A = U * Σ * V^T
        const SigmaVt = multiplyMatrices(Sigma, Vt);
        const A = multiplyMatrices(U, SigmaVt);

        onMatrixChange(A);
    }, [vRotX, vRotY, vRotZ, uRotX, uRotY, uRotZ, sigmaX, sigmaY, sigmaZ, onMatrixChange, combineRotations]);

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-300">
                    SVD Constructor
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                    Build A = UΣV<sup>T</sup> by defining each component
                </p>
            </div>

            {/* V Rotation */}
            <div className="space-y-2 p-3 bg-slate-800/30 rounded-lg">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-cyan-400">V Rotation</span>
                    <span className="text-[10px] text-slate-500">First rotation</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <RotationSlider label="X" value={vRotX} onChange={setVRotX} color="text-red-400" />
                    <RotationSlider label="Y" value={vRotY} onChange={setVRotY} color="text-green-400" />
                    <RotationSlider label="Z" value={vRotZ} onChange={setVRotZ} color="text-blue-400" />
                </div>
            </div>

            {/* Singular Values (Σ) */}
            <div className="space-y-2 p-3 bg-slate-800/30 rounded-lg">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-amber-400">Σ Singular Values</span>
                    <span className="text-[10px] text-slate-500">Scaling factors</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <ScaleSlider label="σ₁" value={sigmaX} onChange={setSigmaX} color="text-red-400" />
                    <ScaleSlider label="σ₂" value={sigmaY} onChange={setSigmaY} color="text-green-400" />
                    <ScaleSlider label="σ₃" value={sigmaZ} onChange={setSigmaZ} color="text-blue-400" />
                </div>
            </div>

            {/* U Rotation */}
            <div className="space-y-2 p-3 bg-slate-800/30 rounded-lg">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-purple-400">U Rotation</span>
                    <span className="text-[10px] text-slate-500">Final rotation</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <RotationSlider label="X" value={uRotX} onChange={setURotX} color="text-red-400" />
                    <RotationSlider label="Y" value={uRotY} onChange={setURotY} color="text-green-400" />
                    <RotationSlider label="Z" value={uRotZ} onChange={setURotZ} color="text-blue-400" />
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
