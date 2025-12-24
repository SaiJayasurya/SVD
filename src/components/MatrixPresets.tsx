/**
 * MatrixPresets - Preset buttons for common matrices
 */
import type { Matrix3x3 } from '../types';
import { matrixPresets, generateRandomMatrix } from '../utils/presets';

interface MatrixPresetsProps {
    onSelect: (matrix: Matrix3x3) => void;
}

export function MatrixPresets({ onSelect }: MatrixPresetsProps) {
    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">
                Presets
            </label>
            <div className="flex flex-wrap gap-1.5">
                {matrixPresets.map((preset) => (
                    <button
                        key={preset.name}
                        onClick={() => onSelect(preset.matrix)}
                        className="px-2.5 py-1.5 text-xs rounded-md bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white transition-colors"
                        title={`${preset.name}: ${preset.description}`}
                    >
                        {preset.name}
                    </button>
                ))}
                <button
                    onClick={() => onSelect(generateRandomMatrix())}
                    className="px-2.5 py-1.5 text-xs rounded-md bg-indigo-500/30 text-indigo-300 hover:bg-indigo-500/40 transition-colors"
                    title="Generate a random matrix"
                >
                    🎲 Random
                </button>
            </div>
        </div>
    );
}
