import React, { useEffect, useRef, useState } from 'react';
import { WebRTCManager } from '../utils/webrtc';

const VideoCanvas = ({ onGestureDetect, onTranslation, onRemoteTranslation, isMicOn, isCameraOn, roomId }) => {
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const hiddenCanvasRef = useRef(null);
    const [isConnected, setIsConnected] = useState(false);
    const rtcManagerRef = useRef(null);
    const mlWsRef = useRef(null);
    const animationFrameRef = useRef(null);
    const lastTranslationRef = useRef({ text: null, time: 0 });

    useEffect(() => {
        const initWebRTC = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                if (localVideoRef.current) localVideoRef.current.srcObject = stream;

                // Initialize connection to FastAPI backend dynamically
                const clientId = `peer-${Math.floor(Math.random() * 1000)}`;
                const wsHost = window.location.hostname;
                const manager = new WebRTCManager(`ws://${wsHost}:8000/ws/signal`, roomId, clientId, 
                (remoteStream) => {
                    if (remoteVideoRef.current) {
                        remoteVideoRef.current.srcObject = remoteStream;
                        setIsConnected(true);
                    }
                }, 
                (remoteText) => {
                    // Send to dashboard transcript
                    if (onRemoteTranslation) onRemoteTranslation(remoteText);
                });

                await manager.start(stream);
                rtcManagerRef.current = manager;

                // Initialize ML WebSocket Connection
                mlWsRef.current = new WebSocket(`ws://${wsHost}:8000/ws/video`);

                mlWsRef.current.onopen = () => {
                    console.log('Connected to ML Pipeline via WebSocket');
                    startFrameExtraction();
                };

                mlWsRef.current.onmessage = (event) => {
                    const data = JSON.parse(event.data);
                    if (data.status === 'success') {
                        if (onGestureDetect) onGestureDetect(data.hands_detected);

                        // Live ML translation logic (throttled to avoid spamming the chat log)
                        if (data.translation && onTranslation) {
                            const now = Date.now();
                            const last = lastTranslationRef.current;

                            if (data.translation !== "Thinking...") {
                                const isCooldownPassed = (now - last.time) > 4000;
                                
                                // FORCE a strict 4-second minimum cooldown between ANY log entry!
                                // This completely eliminates "Good/Yes" spam matching the user's manual sign speed.
                                if (isCooldownPassed) {
                                    if (rtcManagerRef.current) rtcManagerRef.current.sendChat(data.translation);
                                    onTranslation(data.translation);
                                    lastTranslationRef.current = { text: data.translation, time: now };
                                }
                            }
                        }
                    }
                };

            } catch (err) {
                console.error("Camera access denied or WebRTC error:", err);
            }
        };

        const startFrameExtraction = () => {
            const video = localVideoRef.current;
            const canvas = hiddenCanvasRef.current;

            if (!video || !canvas || !mlWsRef.current) return;

            const ctx = canvas.getContext('2d');

            const extractFrame = () => {
                if (mlWsRef.current.readyState === WebSocket.OPEN && video.videoWidth > 0) {
                    // Draw current video frame to hidden canvas
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    // Extract as base64 jpeg
                    const frameData = canvas.toDataURL('image/jpeg', 0.5); // 50% quality to save bandwidth
                    // Send to backend
                    mlWsRef.current.send(frameData);
                }

                // Sample at roughly 10fps for ML (100ms delay) to prevent overwhelming the socket
                setTimeout(() => {
                    animationFrameRef.current = requestAnimationFrame(extractFrame);
                }, 100);
            };

            extractFrame();
        };

        initWebRTC();

        // Listen for Voice Transcripts to broadcast
        const handleSendRemoteChat = (e) => {
            if (rtcManagerRef.current) rtcManagerRef.current.sendChat(e.detail);
        };
        window.addEventListener('sendRemoteChat', handleSendRemoteChat);

        return () => {
            if (rtcManagerRef.current) rtcManagerRef.current.stop();
            if (mlWsRef.current) mlWsRef.current.close();
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            window.removeEventListener('sendRemoteChat', handleSendRemoteChat);
        };
    }, []);

    // Handle Audio Mute/Unmute
    useEffect(() => {
        if (localVideoRef.current && localVideoRef.current.srcObject) {
            localVideoRef.current.srcObject.getAudioTracks().forEach(track => {
                track.enabled = isMicOn;
            });
        }
    }, [isMicOn]);

    // Handle Video Start/Stop
    useEffect(() => {
        if (localVideoRef.current && localVideoRef.current.srcObject) {
            localVideoRef.current.srcObject.getVideoTracks().forEach(track => {
                track.enabled = isCameraOn;
            });
        }
    }, [isCameraOn]);

    return (
        <div className="relative w-full h-full bg-black flex items-center justify-center">
            {/* Remote Video Stream (Main Canvas) */}
            <video
                ref={remoteVideoRef}
                className="w-full h-full object-cover"
                autoPlay
                playsInline
            />

            {!isConnected && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 bg-slate-900/80 backdrop-blur-sm z-10">
                    <svg className="w-16 h-16 mb-4 opacity-50 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span className="text-lg font-medium">Waiting for remote participant...</span>
                </div>
            )}

            {/* Local Video Stream (Picture-in-Picture) */}
            <div className="absolute top-6 right-6 w-48 aspect-video bg-slate-800 rounded-lg overflow-hidden shadow-2xl border-2 border-slate-700 z-20">
                <video
                    ref={localVideoRef}
                    className="w-full h-full object-cover transform scale-x-[-1]"
                    autoPlay
                    playsInline
                    muted
                />
            </div>

            {/* Remote Participant Name */}
            {isConnected && (
                <div className="absolute bottom-6 left-6 bg-black/60 backdrop-blur-md px-4 py-2 rounded-lg text-white font-medium shadow-lg border border-white/10 z-20">
                    Remote Peer
                </div>
            )}

            {/* Hidden canvas for extracting frames to send to ML backend */}
            <canvas ref={hiddenCanvasRef} width={640} height={480} className="hidden" />
        </div>
    );
};

export default VideoCanvas;
