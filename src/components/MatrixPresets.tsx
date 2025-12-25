/**
 * MatrixPresets - Preset buttons for common matrices
 */
import type { MatrixPreset } from '../types';
import { matrixPresets, generateRandomMatrix } from '../utils/presets';
import { cn } from '../utils/cn';

interface MatrixPresetsProps {
    onSelect: (preset: MatrixPreset) => void;
}

export function MatrixPresets({ onSelect }: MatrixPresetsProps) {
    // Group presets by category
    const groupedPresets = matrixPresets.reduce((acc, preset) => {
        const category = preset.category || 'Other';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(preset);
        return acc;
    }, {} as Record<string, typeof matrixPresets>);

    // Order of categories (Compact)
    const categoryOrder = [
        'Clean Geometrics',
        'Rank Deficient',
        'Gotchas',
        'Special Properties',
        'Other'
    ];

    // Button Base Style (Matching Sidebar LabeledToggle)
    // bg-muted/30 border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground
    const buttonBaseClass = "px-2 py-1.5 rounded-md text-xs font-medium transition-all duration-200 border bg-muted/30 border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground truncate text-center select-none shadow-sm hover:shadow active:scale-[0.98]";

    return (
        <div className="space-y-3">
            {categoryOrder.map((category) => {
                let presets = groupedPresets[category] || [];

                // Inject Random into Special Properties
                if (category === 'Special Properties') {
                    // Create a copy to avoid mutating the original grouped array if re-rendered
                    presets = [...presets];
                    presets.push({
                        name: 'Random',
                        description: 'Generate a random matrix',
                        category: 'Special Properties',
                        matrix: [[0, 0, 0], [0, 0, 0], [0, 0, 0]] // Placeholder, handled in click
                    }); // Pseudo-preset
                }

                if (presets.length === 0) return null;

                return (
                    <div key={category} className="space-y-1">
                        <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1 opacity-70">
                            {category}
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                            {presets.map((preset) => {
                                const isRandom = preset.name === 'Random';
                                return (
                                    <button
                                        key={preset.name}
                                        onClick={() => {
                                            if (isRandom) {
                                                onSelect({
                                                    ...preset,
                                                    matrix: generateRandomMatrix()
                                                });
                                            } else {
                                                onSelect(preset);
                                            }
                                        }}
                                        className={cn(
                                            buttonBaseClass,
                                            // Special styling for Random if desired, or keep uniform
                                            isRandom && "text-primary/80 hover:text-primary font-semibold"
                                        )}
                                        title={`${preset.name}: ${preset.description}`}
                                    >
                                        {isRandom ? '🎲 Random' : preset.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
