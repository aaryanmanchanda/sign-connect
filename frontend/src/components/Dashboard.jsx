import React, { useState, useEffect } from 'react';
import "regenerator-runtime/runtime";
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import VideoCanvas from './VideoCanvas';
import Sidebar from './Sidebar';
import Toolbar from './Toolbar';

const Dashboard = ({ roomId }) => {
    const [isGestureDetected, setIsGestureDetected] = useState(false);
    const [isMicOn, setIsMicOn] = useState(true);
    const [isCameraOn, setIsCameraOn] = useState(true);
    const [sessionTime, setSessionTime] = useState(0);
    const [transcript, setTranscript] = useState([
        { id: 1, speaker: 'System', text: 'SignConnect Session Initialized.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]);

    // Timer for session duration
    useEffect(() => {
        const timer = setInterval(() => {
            setSessionTime(prev => prev + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Speech Recognition via React Library
    const { transcript: speechTranscript, browserSupportsSpeechRecognition, resetTranscript } = useSpeechRecognition();

    // Push live draft into the arrays cleanly if needed, but primarily hook via user triggers
    useEffect(() => {
        if (!browserSupportsSpeechRecognition) {
            setTranscript(prev => [...prev, {
                id: Date.now() + Math.random(),
                speaker: 'System',
                text: 'Warning: Browser does not support native Speech API. Edge or Chrome is highly recommended.',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
            return;
        }

        // On first mount, if mic is default ON, we must attempt to start.
        // Chrome might still block it until the user physically clicks.
        if (isMicOn) {
            try {
                SpeechRecognition.startListening({ continuous: true });
            } catch (e) {
                console.error("Auto-start blocked by browser. Please toggle mic.", e);
            }
        }
    }, []);

    // Commit speech strings functionally based on user pauses
    useEffect(() => {
        if (!speechTranscript || !speechTranscript.trim()) return;

        // Debounce: Wait for user to pause for 0.6 seconds before solidifying the sentence
        const timeout = setTimeout(() => {
            const finalSpeech = speechTranscript.trim();
            const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            setTranscript(prev => [
                ...prev,
                {
                    id: Date.now() + Math.random(),
                    speaker: 'You (Voice)',
                    text: finalSpeech,
                    time: now
                }
            ]);

            window.dispatchEvent(new CustomEvent('sendRemoteChat', { detail: finalSpeech }));
            resetTranscript(); // Wipe buffer ready for next phrase
        }, 600);

        return () => clearTimeout(timeout);
    }, [speechTranscript, resetTranscript]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Handle incoming translation strings from the ML Pipeline (VideoCanvas)
    const handleTranslation = (text) => {
        if (!text || text === "Thinking...") return; // Filter out passive states
        
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setTranscript(prev => [
            ...prev,
            {
                id: Date.now(),
                speaker: 'You (Sign)',
                text: text,
                time: now
            }
        ]);
        
        // Optional: Trigger browser TTS if enabled
        if (window.speechSynthesis) {
            // Uncomment to speak signs
            // const utterance = new SpeechSynthesisUtterance(text);
            // utterance.rate = 1.1;
            // window.speechSynthesis.speak(utterance);
        }
    };

    const handleRemoteTranslation = (text) => {
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setTranscript(prev => [
            ...prev,
            {
                id: Date.now(),
                speaker: 'Remote Peer',
                text: text,
                time: now
            }
        ]);
        
        // Trigger browser TTS for remote peer
        if (window.speechSynthesis) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.1;
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <div className="flex flex-col w-full h-full bg-background overflow-hidden">
            {/* Top Header / Toolbar */}
            <Toolbar
                isMicOn={isMicOn}
                onToggleMic={() => {
                    const next = !isMicOn;
                    setIsMicOn(next);
                    if (next) {
                        SpeechRecognition.startListening({ continuous: true });
                    } else {
                        SpeechRecognition.stopListening();
                    }
                }}
                isCameraOn={isCameraOn}
                onToggleCamera={() => setIsCameraOn(!isCameraOn)}
                roomId={roomId}
            />

            {/* Main Content Area */}
            <div className="flex flex-1 overflow-hidden relative p-4 gap-4">
                {/* Main Canvas Area (Neon Glassmorphism) */}
                <div className="flex-1 h-full glass-panel rounded-2xl overflow-hidden relative group">
                    <VideoCanvas
                        onGestureDetect={setIsGestureDetected}
                        onTranslation={handleTranslation}
                        onRemoteTranslation={handleRemoteTranslation}
                        isMicOn={isMicOn}
                        isCameraOn={isCameraOn}
                        roomId={roomId}
                    />
                    
                    {/* Floating Call Info Badge */}
                    <div className="absolute top-6 left-6 flex items-center gap-3 px-4 py-2 bg-black/40 backdrop-blur-md rounded-full border border-white/10 z-30">
                        <div className="flex items-center gap-2">
                             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                             <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">Live Connection</span>
                        </div>
                        <div className="w-[1px] h-3 bg-white/20"></div>
                        <span className="font-mono text-xs text-white/80">{formatTime(sessionTime)}</span>
                    </div>
                </div>

                {/* Communication Sidebar (The Void Style) */}
                <div className="w-[380px] h-full flex flex-col gap-4">
                    <Sidebar 
                        isGestureDetected={isGestureDetected} 
                        transcript={transcript} 
                        setTranscript={setTranscript} 
                        liveSpeechDraft={speechTranscript}
                    />
                </div>
            </div>

            {/* Footer Status Bar (Minimalist) */}
            <div className="h-10 bg-surface-container-lowest/50 border-t border-white/5 flex items-center px-6 justify-between text-[10px] text-slate-500 uppercase tracking-widest">
                <div className="flex items-center space-x-6">
                    <div className="flex items-center space-x-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${isGestureDetected ? 'bg-primary' : 'bg-slate-700'}`}></span>
                        <span>ML Engine: {isGestureDetected ? 'Tracking' : 'Passive'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>Encryption: Active</span>
                    </div>
                </div>
                <div>Server Load: 12ms (Optimal)</div>
            </div>
            
            {/* Background Texture Overlay */}
            <div className="fixed inset-0 pointer-events-none opacity-[0.02] z-[-1] overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: 'radial-gradient(#86fea7 0.5px, transparent 0.5px)', backgroundSize: '60px 60px' }}></div>
            </div>
        </div>
    );
};

export default Dashboard;
