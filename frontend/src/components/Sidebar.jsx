import React from 'react';
import AvatarBox from './AvatarBox';
import LiveTranscript from './LiveTranscript';

const Sidebar = ({ isGestureDetected, transcript, liveSpeechDraft }) => {
    return (
        <div className="flex flex-col h-full w-full bg-slate-900 border-l border-slate-800">
            {/* Top: 3D Sign Language Avatar */}
            <div className="h-1/2 min-h-[50%] border-b border-slate-800">
                <AvatarBox isGestureDetected={isGestureDetected} />
            </div>

            {/* Bottom: Live Transcript */}
            <div className="flex-1 min-h-[50%] overflow-hidden">
                <LiveTranscript transcript={transcript} liveSpeechDraft={liveSpeechDraft} />
            </div>
        </div>
    );
};

export default Sidebar;
