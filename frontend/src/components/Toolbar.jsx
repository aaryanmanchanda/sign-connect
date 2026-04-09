import React, { useState } from 'react';

const Toolbar = ({ isMicOn, onToggleMic, isCameraOn, onToggleCamera, roomId }) => {
    const [isHighContrast, setIsHighContrast] = useState(false);
    const [copied, setCopied] = useState(false);

    const copyInviteLink = () => {
        const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${roomId}`;
        navigator.clipboard.writeText(inviteUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="h-20 w-full bg-surface/40 backdrop-blur-3xl border-b border-white/5 flex items-center justify-between px-10 shadow-2xl z-50">
            
            {/* Logo/Identity */}
            <div className="flex items-center space-x-4 group cursor-default">
                <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-container flex items-center justify-center overflow-hidden shadow-[0_0_20px_rgba(134,254,167,0.3)]">
                    <span className="text-on-primary-container font-display font-bold text-2xl tracking-tighter">SC</span>
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>
                <div className="flex flex-col">
                    <span className="text-lg font-bold text-white font-display tracking-tight leading-none">SignConnect</span>
                    <span className="text-[10px] text-primary font-bold uppercase tracking-[0.3em] mt-1">Enterprise HUD v1.0</span>
                </div>
            </div>

            {/* Central Controls (Floating HUD style) */}
            <div className="flex items-center gap-6 bg-slate-900/60 backdrop-blur-2xl px-8 py-3 rounded-2xl border border-white/5 shadow-inner neon-border">
                <ControlBtn 
                    active={isMicOn} 
                    onClick={onToggleMic} 
                    title={isMicOn ? "Mute Mic" : "Unmute Mic"}
                    icon={isMicOn 
                        ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                        : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3l18 18M9 9v3a3 3 0 005.12 2.12M15 9.34V4a3 3 0 00-5.94-.6" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16.95A7 7 0 015 12h2a5 5 0 008.45 3.55" /></svg>
                    }
                />

                <ControlBtn 
                    active={isCameraOn} 
                    onClick={onToggleCamera} 
                    title={isCameraOn ? "Stop Cam" : "Start Cam"}
                    icon={isCameraOn 
                        ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                        : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2zM3 3l18 18" /></svg>
                    }
                />
                
                <div className="w-[1px] h-6 bg-white/10 mx-2"></div>
                
                <button className="p-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl transition-all shadow-[0_0_15px_rgba(244,63,94,0.3)] hover:scale-110 active:scale-95 group">
                    <svg className="w-5 h-5 group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                </button>
            </div>

            {/* Right Utilities */}
            <div className="flex items-center space-x-4">
                <button
                    onClick={copyInviteLink}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-300 ${copied ? 'bg-primary/20 border-primary text-primary' : 'bg-slate-800/40 border-white/5 text-slate-400 hover:text-white hover:bg-slate-800'}`}
                    title="Copy Invite Link"
                >
                    {copied ? (
                        <>
                            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-[10px] font-bold uppercase tracking-widest">Link Copied</span>
                        </>
                    ) : (
                        <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 012-2v-8a2 2 0 01-2-2h-8a2 2 0 01-2 2v8a2 2 0 012 2z" />
                            </svg>
                            <span className="text-[10px] font-bold uppercase tracking-widest">Invite Peer</span>
                        </>
                    )}
                </button>

                <div className="hidden md:flex flex-col items-end mr-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest uppercase mb-0.5">Latency</span>
                    <span className="text-xs font-mono text-primary/80">0.02ms</span>
                </div>
                
                <button
                    onClick={() => {
                        setIsHighContrast(!isHighContrast);
                        document.documentElement.classList.toggle('high-contrast');
                    }}
                    className={`p-3 rounded-xl transition-all border ${isHighContrast ? 'bg-primary/20 border-primary text-primary shadow-lg shadow-primary/20' : 'bg-slate-800/40 border-white/5 text-slate-400 hover:text-white hover:bg-slate-800'}`}
                    title="Contrast Overhaul"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

const ControlBtn = ({ active, onClick, title, icon }) => (
    <button
        onClick={onClick}
        className={`p-3 rounded-xl transition-all duration-300 transform hover:scale-110 active:scale-95 ${
            !active 
            ? 'bg-rose-500/10 text-rose-500 border border-rose-500/30' 
            : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-white/5'
        }`}
        title={title}
    >
        {icon}
    </button>
);

export default Toolbar;
