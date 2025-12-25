/**
 * AnimationSlider - Slider to scrub through transformation states
 */
import { useState, useEffect, useCallback } from 'react';
import { cn } from '../utils/cn';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface AnimationSliderProps {
    progress: number;
    onChange: (progress: number) => void;
    isPlaying: boolean;
    onPlayPause: () => void;
    onReset: () => void;
    speed: number;
    onSpeedChange: (speed: number) => void;
}

const STAGE_LABELS = [
    { value: 0, label: 'I', fullLabel: 'Original', description: 'Identity', next: 'Vᵀ Rotation' },
    { value: 1, label: 'Vᵀ', fullLabel: 'V^T', description: 'First Rotation', next: 'Σ Scaling' },
    { value: 2, label: 'Σ', fullLabel: 'Σ', description: 'Scaling', next: 'U Rotation' },
    { value: 3, label: 'U', fullLabel: 'U', description: 'Final Rotation', next: 'Complete' },
];

function getProgressDescription(progress: number): string {
    if (progress < 1) {
        return progress === 0 ? 'Identity' : `Vᵀ Rotation (${Math.round(progress * 100)}%)`;
    } else if (progress < 2) {
        if (progress === 1) return 'After Vᵀ';
        // Axis-by-axis scaling: σ₁ (1.0-1.33), σ₂ (1.33-1.67), σ₃ (1.67-2.0)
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
    return 'Complete (A = UΣVᵀ)';
}

export function AnimationSlider({
    progress,
    onChange,
    isPlaying,
    onPlayPause,
    onReset,
    speed,
    onSpeedChange,
}: AnimationSliderProps) {
    // Get which stage button should be highlighted (the target/completed stage)
    const highlightedStage = progress >= 3 ? 3 : progress >= 2 ? 2 : progress >= 1 ? 1 : 0;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                    Progress
                </label>
                <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                    {getProgressDescription(progress)}
                </span>
            </div>

            {/* Stage markers + slider */}
            <div className="relative space-y-2">
                <div className="flex justify-between">
                    {STAGE_LABELS.map((stage) => (
                        <button
                            key={stage.value}
                            onClick={() => onChange(stage.value)}
                            title={`${stage.fullLabel}: ${stage.description}`}
                            className={cn(
                                "text-xs px-3 py-1.5 rounded-md font-medium transition-all duration-300",
                                highlightedStage === stage.value
                                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            )}
                        >
                            {stage.label}
                        </button>
                    ))}
                </div>

                <div className="relative mx-1 h-6 flex items-center">
                    <input
                        type="range"
                        min="0"
                        max="3"
                        step="0.01"
                        value={progress}
                        onChange={(e) => onChange(Number(e.target.value))}
                        className="slider-track w-full accent-primary cursor-pointer hover:accent-primary/80 transition-colors"
                    />
                </div>
            </div>

            {/* Playback controls */}
            <div className="flex items-center justify-between bg-muted/10 p-2 rounded-xl">
                <div className="flex items-center gap-2">
                    {/* Play/Pause button */}
                    <button
                        onClick={onPlayPause}
                        className={cn(
                            "p-2.5 rounded-lg transition-all shadow-md active:scale-95 flex items-center justify-center",
                            isPlaying
                                ? "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20"
                                : "bg-primary text-primary-foreground hover:bg-primary/90"
                        )}
                        title={isPlaying ? 'Pause' : 'Play'}
                    >
                        {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                    </button>

                    {/* Reset button */}
                    <button
                        onClick={onReset}
                        className="p-2.5 rounded-lg transition-all bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground active:scale-95"
                        title="Reset to start"
                    >
                        <RotateCcw className="w-4 h-4" />
                    </button>
                </div>

                {/* Speed control */}
                <div className="flex items-center gap-1.5 bg-background/50 p-1 rounded-lg border border-border/30">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground px-1">Speed</span>
                    {[0.5, 1, 2].map((s) => (
                        <button
                            key={s}
                            onClick={() => onSpeedChange(s)}
                            className={cn(
                                "px-2 py-1 text-xs rounded-md font-medium transition-all",
                                speed === s
                                    ? "bg-primary text-primary-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            )}
                        >
                            {s}x
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

/**
 * Hook for animation playback
 */
export function useAnimation(initialProgress: number = 0) {
    const [progress, setProgress] = useState(initialProgress);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(1);

    useEffect(() => {
        if (!isPlaying) return;

        const startTime = Date.now();
        const startProgress = progress;

        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000;
            const newProgress = startProgress + elapsed * speed * 0.5;

            if (newProgress >= 3) {
                setProgress(3);
                setIsPlaying(false);
                return;
            }

            setProgress(newProgress);
        };

        const intervalId = setInterval(animate, 16);
        return () => clearInterval(intervalId);
    }, [isPlaying, speed, progress]);

    const handlePlayPause = useCallback(() => {
        if (progress >= 3) {
            setProgress(0);
        }
        setIsPlaying(!isPlaying);
    }, [isPlaying, progress]);

    const handleReset = useCallback(() => {
        setProgress(0);
        setIsPlaying(false);
    }, []);

    return {
        progress,
        setProgress,
        isPlaying,
        setIsPlaying,
        speed,
        setSpeed,
        handlePlayPause,
        handleReset,
    };
}
