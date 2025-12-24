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
        <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-300">
                Presets
            </label>
            <div className="flex flex-wrap gap-2">
                {matrixPresets.map((preset) => (
                    <button
                        key={preset.name}
                        onClick={() => onSelect(preset.matrix)}
                        className="btn-secondary text-xs py-1.5 px-3"
                        title={preset.description}
                    >
                        {preset.name}
                    </button>
                ))}
                <button
                    onClick={() => onSelect(generateRandomMatrix())}
                    className="btn-primary text-xs py-1.5 px-3"
                    title="Generate a random matrix"
                >
                    🎲 Random
                </button>
            </div>
        </div>
    );
}
