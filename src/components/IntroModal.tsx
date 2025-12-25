/**
 * IntroModal - Welcome modal explaining SVD and the application
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Video, ExternalLink, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';

interface IntroModalProps {
    onClose: () => void;
}

export function IntroModal({ onClose }: IntroModalProps) {
    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden relative"
                >
                    {/* Decorative geometric background */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

                    {/* Header */}
                    <div className="relative px-8 py-6 pb-4 border-b border-border/50">
                        <div className="flex items-start justify-between">
                            <div>
                                <h2 className="text-3xl font-heading font-bold text-foreground">
                                    Welcome to <span className="text-primary">SVD Visualizer</span>
                                </h2>
                                <p className="text-muted-foreground mt-2">
                                    Interactive 3D exploration of Singular Value Decomposition
                                </p>
                            </div>
                            <div className="hidden sm:block p-3 bg-muted/40 rounded-xl">
                                <span className="text-2xl">⚡️</span>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="px-8 py-6 space-y-8 relative">
                        {/* Explanation Section */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                                <span className="w-1 h-6 bg-primary rounded-full" />
                                The Math Behind the Magic
                            </h3>
                            <p className="text-muted-foreground leading-relaxed">
                                <strong>Singular Value Decomposition</strong> breaks any matrix <span className="font-mono text-primary">A</span> into
                                three simpler geometric transformations:
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <TransformationCard
                                    symbol="Vᵀ"
                                    name="Rotation 1"
                                    desc="Aligns input basis to principal axes"
                                    color="border-cyan-500/50 text-cyan-500"
                                />
                                <TransformationCard
                                    symbol="Σ"
                                    name="Scaling"
                                    desc="Stretches or shrinks along axes"
                                    color="border-amber-500/50 text-amber-500"
                                />
                                <TransformationCard
                                    symbol="U"
                                    name="Rotation 2"
                                    desc="Adjusts final output orientation"
                                    color="border-purple-500/50 text-purple-500"
                                />
                            </div>
                        </div>

                        {/* Guide Section */}
                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">How to Explore</h3>
                                <ul className="space-y-2">
                                    {['Input your own matrix', 'Animate transformations', 'Visualize vectors & sphere', 'Interact with 3D view'].map((item, i) => (
                                        <li key={i} className="flex items-center gap-2 text-sm text-foreground/80">
                                            <div className="w-1.5 h-1.5 rounded-full bg-primary/70" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="space-y-3">
                                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Resources</h3>
                                <div className="flex flex-col gap-2">
                                    <ResourceLink href="https://en.wikipedia.org/wiki/Singular_value_decomposition" label="Wikipedia" icon={<BookOpen size={14} />} />
                                    <ResourceLink href="https://www.youtube.com/watch?v=vSczTbgc8Rc" label="3Blue1Brown" icon={<Video size={14} />} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-8 py-5 bg-muted/20 border-t border-border/50 flex justify-end">
                        <button
                            onClick={onClose}
                            className="group relative inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 hover:-translate-y-0.5"
                        >
                            Start Exploring
                            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

function TransformationCard({ symbol, name, desc, color }: { symbol: string, name: string, desc: string, color: string }) {
    return (
        <div className={cn("p-4 rounded-xl bg-card border hover:bg-muted/30 transition-colors", color)}>
            <div className="text-2xl font-mono font-bold mb-1">{symbol}</div>
            <div className="font-semibold text-foreground text-sm mb-1">{name}</div>
            <div className="text-xs text-muted-foreground">{desc}</div>
        </div>
    );
}

function ResourceLink({ href, label, icon }: { href: string, label: string, icon: React.ReactNode }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between w-full px-4 py-2 rounded-lg bg-muted/40 hover:bg-muted/60 text-sm text-foreground transition-colors group"
        >
            <span className="flex items-center gap-2 text-muted-foreground group-hover:text-foreground transition-colors">
                {icon} {label}
            </span>
            <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
        </a>
    );
}

/**
 * Hook to show intro modal on first visit
 */
export function useIntroModal() {
    const [showIntro, setShowIntro] = useState(false);

    useEffect(() => {
        const hasSeenIntro = localStorage.getItem('svd-intro-seen');
        if (!hasSeenIntro) {
            setShowIntro(true);
        }
    }, []);

    const closeIntro = () => {
        setShowIntro(false);
        localStorage.setItem('svd-intro-seen', 'true');
    };

    const openIntro = () => {
        setShowIntro(true);
    };

    return { showIntro, closeIntro, openIntro };
}
