/**
 * BottomControlBar - Fixed bottom bar for animation controls
 */
import { cn } from '../utils/cn';
import { Play, Pause, RotateCcw, FastForward } from 'lucide-react';

interface BottomControlBarProps {
    progress: number;
    onChange: (progress: number) => void;
    isPlaying: boolean;
    onPlayPause: () => void;
    onReset: () => void;
    speed: number;
    onSpeedChange: (speed: number) => void;
}

const STAGE_LABELS = [
    { value: 0, label: 'Original', description: 'Identity' },
    { value: 1, label: 'Vᵀ Rotation', description: 'First Rotation' },
    { value: 2, label: 'Σ Scaling', description: 'Scaling' },
    { value: 3, label: 'U Rotation', description: 'Final Rotation' },
];

function getProgressDescription(progress: number): string {
    if (progress < 1) {
        return progress === 0 ? 'Identity' : `Vᵀ Rotation (${Math.round(progress * 100)}%)`;
    } else if (progress < 2) {
        if (progress === 1) return 'After Vᵀ';
        const t = progress - 1;
        if (t <= 1 / 3) {
            const pct = Math.round(t * 3 * 100);
            return `Scaling σ₁ (${pct}%)`;
        } else if (t <= 2 / 3) {
            const pct = Math.round((t - 1 / 3) * 3 * 100);
            return `Scaling σ₂ (${pct}%)`;
        } else {
            const pct = Math.round((t - 2 / 3) * 3 * 100);
            return `Scaling σ₃ (${pct}%)`;
        }
    } else if (progress < 3) {
        return progress === 2 ? 'After Σ' : `U Rotation (${Math.round((progress - 2) * 100)}%)`;
    }
    return 'Complete';
}

export function BottomControlBar({
    progress,
    onChange,
    isPlaying,
    onPlayPause,
    onReset,
    speed,
    onSpeedChange,
}: BottomControlBarProps) {
    return (
        <div className="h-16 bg-background/80 backdrop-blur-md border-t border-border flex items-center px-4 gap-4 w-full z-30 shrink-0">
            {/* Playback Controls */}
            <div className="flex items-center gap-2">
                <button
                    onClick={onPlayPause}
                    className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md active:scale-95",
                        isPlaying
                            ? "bg-amber-500 text-white hover:bg-amber-600"
                            : "bg-primary text-primary-foreground hover:bg-primary/90"
                    )}
                    title={isPlaying ? 'Pause' : 'Play'}
                >
                    {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>

                <button
                    onClick={onReset}
                    className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    title="Reset"
                >
                    <RotateCcw className="w-4 h-4" />
                </button>

                {/* Speed Dropdown/Toggle */}
                <div className="flex items-center bg-muted/30 rounded-lg p-0.5 border border-border/20">
                    {[0.5, 1, 2].map((s) => (
                        <button
                            key={s}
                            onClick={() => onSpeedChange(s)}
                            className={cn(
                                "px-2 py-1 text-[10px] font-medium rounded-md transition-all",
                                speed === s
                                    ? "bg-background shadow-sm text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {s}x
                        </button>
                    ))}
                </div>
            </div>

            {/* Slider Section */}
            <div className="flex-1 flex flex-col justify-center gap-1.5 px-4">
                <div className="flex justify-between text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                    {STAGE_LABELS.map((stage) => (
                        <span key={stage.value} className={cn(
                            "cursor-pointer hover:text-primary transition-colors",
                            progress >= stage.value ? "text-primary/70" : ""
                        )} onClick={() => onChange(stage.value)}>
                            {stage.label}
                        </span>
                    ))}
                </div>

                <input
                    type="range"
                    min="0"
                    max="3"
                    step="0.01"
                    value={progress}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="w-full h-1.5 bg-muted rounded-full appearance-none cursor-pointer accent-primary hover:accent-primary/90"
                />
            </div>

            {/* Info Section */}
            <div className="min-w-[120px] flex justify-end">
                <div className="px-3 py-1.5 rounded-md bg-muted/30 border border-border/30 text-xs font-mono text-foreground">
                    {getProgressDescription(progress)}
                </div>
            </div>
        </div>
    );
}
