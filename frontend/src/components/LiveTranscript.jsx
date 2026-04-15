import React, { useRef, useEffect, useState } from 'react';

const LiveTranscript = ({ transcript = [], liveSpeechDraft = '' }) => {
    const scrollRef = useRef(null);
    const [isTTSActive, setIsTTSActive] = useState(true);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [transcript]);

    const handleSave = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/transcript/download', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ transcript })
            });
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `SignConnect_Call_${new Date().toISOString().slice(0,10)}.txt`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (err) {
            console.error("Failed to download transcript:", err);
        }
    };

    const handleCopy = (text) => {
        navigator.clipboard.writeText(text);
        // Simple notification/feedback could be added here
    };

    return (
        <div className="flex flex-col h-full bg-surface-container-low rounded-2xl border border-white/5 overflow-hidden shadow-2xl relative">
            
            {/* Header Area */}
            <div className="flex-none p-5 border-b border-white/5 flex justify-between items-center bg-surface/60 backdrop-blur-xl z-10">
                <div className="flex flex-col">
                    <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">Session Logs</h3>
                    <span className="text-lg font-semibold text-white tracking-tight font-display">Live Transcript</span>
                </div>
                
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsTTSActive(!isTTSActive)}
                        className={`p-2 rounded-lg transition-all ${isTTSActive ? 'bg-primary/20 text-primary' : 'bg-slate-800 text-slate-500'}`}
                        title="Toggle Text-to-Speech"
                    >
                        {isTTSActive ? (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                            </svg>
                        ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zm9.95 3.536L14.136 17.136M17.136 14.136l-1.4 1.4M15.536 8.464L14.136 9.864M18.536 11.464L17.136 12.864" />
                            </svg>
                        )}
                    </button>
                    
                    <button
                        onClick={handleSave}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-lg transition-all group shadow-lg shadow-emerald-600/20"
                        title="Download Data"
                    >
                        <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth custom-scrollbar"
            >
                {transcript.map((msg) => (
                    <div key={msg.id} className={`flex flex-col group animate-in fade-in slide-in-from-bottom-2 duration-500 ${msg.speaker.includes('You') ? 'items-end text-right' : 'items-start text-left'}`}>
                        <div className="flex items-center gap-2 mb-1.5 px-0.5">
                            {!msg.speaker.includes('You') && <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>}
                            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">{msg.speaker}</span>
                            <span className="text-[10px] font-mono text-slate-700">{msg.time}</span>
                            {msg.speaker.includes('You') && <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>}
                        </div>
                        
                        <div className={`relative px-4 py-3 rounded-2xl text-sm transition-all ${
                            msg.speaker === 'System'
                            ? 'bg-white/5 text-slate-500 text-[10px] font-mono italic px-4 py-1.5 mx-auto rounded-full border border-white/5 opacity-60'
                            : msg.speaker.includes('You')
                                ? 'bg-primary/20 text-primary border border-primary/20 shadow-[0_0_20px_rgba(134,254,167,0.05)] rounded-tr-sm group-hover:bg-primary/30'
                                : 'bg-surface-container-highest/80 text-white/90 border border-white/5 rounded-tl-sm group-hover:bg-surface-container-highest/100'
                        }`}>
                            {msg.text}
                            
                            {/* Hover Utility (Copy) */}
                            {msg.speaker !== 'System' && (
                                <button 
                                    onClick={() => handleCopy(msg.text)}
                                    className="absolute -top-2 -right-2 p-1.5 bg-slate-900 rounded-full border border-white/10 text-slate-400 opacity-0 group-hover:opacity-100 transition-all hover:text-white"
                                >
                                    <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 012-2v-8a2 2 0 01-2-2h-8a2 2 0 01-2 2v8a2 2 0 012 2z" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {/* Live Speech Draft Visualization */}
                {liveSpeechDraft && (
                    <div className="flex flex-col items-end text-right opacity-60 animate-in fade-in duration-300">
                        <div className="flex items-center gap-2 mb-1.5 px-0.5">
                            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">You (Listening...)</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse"></span>
                        </div>
                        <div className="relative px-4 py-3 rounded-2xl text-sm transition-all bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded-tr-sm italic">
                            {liveSpeechDraft}
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Status */}
            <div className="flex-none p-4 mt-auto border-t border-white/5 bg-surface/40">
                <div className="glass-card w-full h-11 flex items-center px-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    <span className="flex h-1.5 w-1.5 mr-3 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
                    </span>
                    Real-time Analysis Active
                </div>
            </div>
        </div>
    );
};

export default LiveTranscript;
