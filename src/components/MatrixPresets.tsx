/**
 * MatrixPresets - Compact preset buttons for common matrices
 */
import type { Matrix3x3 } from '../types';
import { matrixPresets, generateRandomMatrix } from '../utils/presets';

interface MatrixPresetsProps {
    onSelect: (matrix: Matrix3x3) => void;
}

// Shorter labels for compactness
const shortLabels: Record<string, string> = {
    'Identity': 'I',
    'Pure Shear': 'Shear',
    'Rotation 45°': 'Rot',
    'Stretch X': 'Str',
    'Rank 1': 'R1',
    'Rank 2': 'R2',
    'Reflection': 'Ref',
    'Combined': 'Mix',
};

export function MatrixPresets({ onSelect }: MatrixPresetsProps) {
    return (
        <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">
                Presets
            </label>
            <div className="flex flex-wrap gap-1">
                {matrixPresets.map((preset) => (
                    <button
                        key={preset.name}
                        onClick={() => onSelect(preset.matrix)}
                        className="px-2 py-1 text-[10px] rounded bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 transition-colors"
                        title={`${preset.name}: ${preset.description}`}
                    >
                        {shortLabels[preset.name] || preset.name}
                    </button>
                ))}
                <button
                    onClick={() => onSelect(generateRandomMatrix())}
                    className="px-2 py-1 text-[10px] rounded bg-indigo-500/30 text-indigo-300 hover:bg-indigo-500/40 transition-colors"
                    title="Generate a random matrix"
                >
                    🎲
                </button>
            </div>
        </div>
    );
}
