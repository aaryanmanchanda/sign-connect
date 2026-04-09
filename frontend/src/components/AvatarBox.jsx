import React, { useEffect, useRef } from 'react';

const AvatarBox = ({ isGestureDetected }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let particles = [];
        const particleCount = 40;

        // Initialize particles
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2 + 1,
                speedX: Math.random() * 1 - 0.5,
                speedY: Math.random() * 1 - 0.5,
                opacity: Math.random()
            });
        }

        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw Aura Gradient
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const radius = isGestureDetected ? 70 : 50;
            const color = isGestureDetected ? '134, 254, 167' : '100, 116, 139';
            
            const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
            gradient.addColorStop(0, `rgba(${color}, 0.2)`);
            gradient.addColorStop(1, `rgba(${color}, 0)`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.fill();

            // Animate Particles
            particles.forEach(p => {
                p.x += p.speedX * (isGestureDetected ? 2 : 1);
                p.y += p.speedY * (isGestureDetected ? 2 : 1);
                
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                ctx.fillStyle = `rgba(${color}, ${p.opacity})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });

            // Draw Core Pulse
            const corePulse = Math.sin(Date.now() / 500) * 5;
            ctx.strokeStyle = `rgba(${color}, 0.5)`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(centerX, centerY, 30 + corePulse, 0, Math.PI * 2);
            ctx.stroke();

            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            cancelAnimationFrame(animationFrameId);
        };
    }, [isGestureDetected]);

    return (
        <div className="w-full h-full bg-surface-container/30 relative flex flex-col items-center justify-center p-6 border-b border-white/5 group overflow-hidden">
            
            {/* Label Overlay */}
            <div className="absolute top-6 left-6 text-[9px] font-bold text-slate-500 uppercase tracking-[0.3em] bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/5">
                Neural Field
            </div>

            {/* Aura Canvas */}
            <canvas
                ref={canvasRef}
                width={280}
                height={280}
                className="block z-10 filter blur-[1px] transition-all duration-1000 transform scale-125"
            />

            {/* Floating Interaction Status */}
            <div className={`mt-4 text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border transition-all duration-700 z-20 ${
                isGestureDetected
                ? 'bg-primary/20 text-primary border-primary/30 shadow-[0_0_20px_rgba(134,254,167,0.15)]'
                : 'text-slate-500 bg-slate-900 border-white/5'
            }`}>
                {isGestureDetected ? 'Tracking Sequence Active' : 'Waiting for Input Matrix'}
            </div>
            
            {/* Background Light Refraction */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
        </div>
    );
};

export default AvatarBox;
