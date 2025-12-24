/**
 * AnimationSlider - Slider to scrub through transformation states
 */
import { useState, useEffect, useCallback } from 'react';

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
    { value: 0, label: 'Original', description: 'Identity' },
    { value: 1, label: 'V^T', description: 'First Rotation' },
    { value: 2, label: 'Σ', description: 'Scaling' },
    { value: 3, label: 'U', description: 'Final Rotation' },
];

export function AnimationSlider({
    progress,
    onChange,
    isPlaying,
    onPlayPause,
    onReset,
    speed,
    onSpeedChange,
}: AnimationSliderProps) {
    // Get current stage info
    const currentStage = Math.floor(Math.min(progress, 2.99));
    const currentLabel = STAGE_LABELS[currentStage];

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300">
                    Transformation Progress
                </label>
                <span className="text-xs font-mono text-indigo-400">
                    {progress.toFixed(2)} / 3.00
                </span>
            </div>

            {/* Stage markers */}
            <div className="relative">
                <div className="flex justify-between mb-1">
                    {STAGE_LABELS.map((stage) => (
                        <button
                            key={stage.value}
                            onClick={() => onChange(stage.value)}
                            className={`text-xs px-2 py-1 rounded transition-all ${currentStage === stage.value
                                    ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                                }`}
                        >
                            {stage.label}
                        </button>
                    ))}
                </div>

                {/* Main slider */}
                <input
                    type="range"
                    min="0"
                    max="3"
                    step="0.01"
                    value={progress}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="slider-track w-full"
                />

                {/* Stage description */}
                <div className="mt-2 text-center">
                    <span className="text-xs text-slate-400">
                        {currentLabel?.description}
                    </span>
                </div>
            </div>

            {/* Playback controls */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <button
                        onClick={onPlayPause}
                        className={`p-2 rounded-lg transition-all ${isPlaying
                                ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                                : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                            }`}
                        title={isPlaying ? 'Pause' : 'Play'}
                    >
                        {isPlaying ? (
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                            </svg>
                        )}
                    </button>

                    <button
                        onClick={onReset}
                        className="p-2 rounded-lg bg-slate-700/50 text-slate-400 hover:text-slate-200 hover:bg-slate-600/50 transition-all"
                        title="Reset"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </button>
                </div>

                {/* Speed control */}
                <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Speed:</span>
                    <select
                        value={speed}
                        onChange={(e) => onSpeedChange(Number(e.target.value))}
                        className="bg-slate-700 text-white text-xs rounded px-2 py-1 border border-slate-600"
                    >
                        <option value={0.25}>0.25x</option>
                        <option value={0.5}>0.5x</option>
                        <option value={1}>1x</option>
                        <option value={2}>2x</option>
                        <option value={4}>4x</option>
                    </select>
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

    // Animation loop
    useEffect(() => {
        if (!isPlaying) return;

        const startTime = Date.now();
        const startProgress = progress;

        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000;
            const newProgress = startProgress + elapsed * speed * 0.5; // 0.5 = 6 seconds for full animation at 1x

            if (newProgress >= 3) {
                setProgress(3);
                setIsPlaying(false);
                return;
            }

            setProgress(newProgress);
        };

        const intervalId = setInterval(animate, 16); // ~60fps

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
