import React, { useEffect, useRef, useState } from 'react';

const CalibrationScreen = ({ onComplete, roomId }) => {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const [step, setStep] = useState(1);
    const [checks, setChecks] = useState({
        camera: false,
        framing: false,
        lighting: false
    });

    useEffect(() => {
        let activeStream = null;

        navigator.mediaDevices.getUserMedia({ video: true })
            .then((s) => {
                activeStream = s;
                streamRef.current = s;
                if (videoRef.current) {
                    videoRef.current.srcObject = s;
                }
                setChecks(prev => ({ ...prev, camera: true }));
                
                // Simulate auto-checking framing and lighting after a small delay
                setTimeout(() => {
                    setChecks(prev => ({ ...prev, framing: true }));
                    setStep(2);
                }, 2000);
                
                setTimeout(() => {
                    setChecks(prev => ({ ...prev, lighting: true }));
                    setStep(3);
                }, 4000);
            })
            .catch((err) => console.error("Error accessing camera:", err));

        return () => {
            if (activeStream) {
                activeStream.getTracks().forEach((track) => track.stop());
            }
        };
    }, []);

    const handleComplete = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
        }
        onComplete();
    };

    const isAllChecked = checks.camera && checks.framing && checks.lighting;

    return (
        <div className="flex flex-col items-center justify-center w-full h-full bg-background text-slate-100 p-8">
            <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Onboarding Steps */}
                <div className="lg:col-span-3 space-y-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 mb-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 w-fit">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                            <span className="text-[9px] font-bold text-primary uppercase tracking-widest">Session ID: {roomId}</span>
                        </div>
                        <h2 className="text-display text-xs font-bold uppercase tracking-[0.2em] text-primary/60">Step {step} of 3</h2>
                        <h1 className="text-3xl font-bold text-white tracking-tight font-display">System Calibration</h1>
                    </div>
                    
                    <div className="space-y-6">
                        <div className={`flex items-start gap-4 transition-all duration-500 ${checks.camera ? 'opacity-100' : 'opacity-40'}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${checks.camera ? 'bg-primary text-on-primary-container' : 'bg-slate-800'}`}>
                                {checks.camera ? '✓' : '1'}
                            </div>
                            <div>
                                <h3 className="font-semibold text-sm">Camera Access</h3>
                                <p className="text-xs text-slate-400">Requesting sensor input</p>
                            </div>
                        </div>
                        
                        <div className={`flex items-start gap-4 transition-all duration-500 ${checks.framing ? 'opacity-100' : 'opacity-40'}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${checks.framing ? 'bg-primary text-on-primary-container' : 'bg-slate-800'}`}>
                                {checks.framing ? '✓' : '2'}
                            </div>
                            <div>
                                <h3 className="font-semibold text-sm">Hand Framing</h3>
                                <p className="text-xs text-slate-400">Positioning check in 2D space</p>
                            </div>
                        </div>
                        
                        <div className={`flex items-start gap-4 transition-all duration-500 ${checks.lighting ? 'opacity-100' : 'opacity-40'}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${checks.lighting ? 'bg-primary text-on-primary-container' : 'bg-slate-800'}`}>
                                {checks.lighting ? '✓' : '3'}
                            </div>
                            <div>
                                <h3 className="font-semibold text-sm">Lighting Optix</h3>
                                <p className="text-xs text-slate-400">Optimizing for ML detection</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Center: Video Preview (The Luminal Void Style) */}
                <div className="lg:col-span-6">
                    <div className="relative aspect-square max-w-md mx-auto group">
                        {/* Glowing Background Aura */}
                        <div className="absolute -inset-4 bg-primary/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                        
                        <div className="relative w-full h-full glass-panel rounded-full overflow-hidden border-2 border-white/5 neon-glow">
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="w-full h-full object-cover transform scale-x-[-1] opacity-70 contrast-125 saturate-50"
                            />
                            
                            {/* Scanning Overlay */}
                            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                <div className={`w-64 h-64 border border-primary/20 rounded-2xl flex items-center justify-center ${isAllChecked ? 'animate-none' : 'animate-pulse'}`}>
                                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary"></div>
                                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary"></div>
                                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary"></div>
                                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary"></div>
                                    
                                    <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-primary animate-pulse">
                                        {isAllChecked ? 'System Ready' : 'Analyzing Field'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Pre-flight & Button */}
                <div className="lg:col-span-3 h-full flex flex-col justify-between py-12">
                    <div className="glass-card p-6 space-y-4">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">ML Diagnostics</h4>
                        <ul className="space-y-3">
                            <li className="flex items-center gap-2 text-xs text-slate-300">
                                <span className={`w-1.5 h-1.5 rounded-full ${checks.camera ? 'bg-primary' : 'bg-slate-700'}`}></span>
                                Signal: Operational
                            </li>
                            <li className="flex items-center gap-2 text-xs text-slate-300">
                                <span className={`w-1.5 h-1.5 rounded-full ${checks.framing ? 'bg-primary' : 'bg-slate-700'}`}></span>
                                Hand Matrix: Locked
                            </li>
                            <li className="flex items-center gap-2 text-xs text-slate-300">
                                <span className={`w-1.5 h-1.5 rounded-full ${checks.lighting ? 'bg-primary' : 'bg-slate-700'}`}></span>
                                Lux Level: Optimal
                            </li>
                        </ul>
                    </div>

                    <button
                        onClick={handleComplete}
                        disabled={!isAllChecked}
                        className={`w-full py-4 rounded-xl font-bold tracking-widest uppercase text-xs transition-all duration-500 ${
                            isAllChecked 
                            ? 'bg-primary text-on-primary-container shadow-[0_0_30px_rgba(134,254,167,0.3)] hover:scale-[1.02] active:scale-[0.98]' 
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                    >
                        Initiate Connection
                    </button>
                </div>
            </div>
            
            {/* Background Texture */}
            <div className="fixed inset-0 pointer-events-none opacity-[0.03] select-none z-[-1]" style={{ backgroundImage: 'radial-gradient(#86fea7 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }}></div>
        </div>
    );
};

export default CalibrationScreen;
