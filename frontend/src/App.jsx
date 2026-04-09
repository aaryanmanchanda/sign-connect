import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import CalibrationScreen from './components/CalibrationScreen';

function App() {
  const [isCalibrated, setIsCalibrated] = useState(false);
  const [roomId, setRoomId] = useState(() => {
    // Check URL for existing room ID
    const urlParams = new URLSearchParams(window.location.search);
    const room = urlParams.get('room');
    if (room) return room;
    // Generate a simple unique ID for a new room
    return Math.random().toString(36).substring(2, 9);
  });

  return (
    <div className="w-full h-screen bg-background text-slate-100 font-sans overflow-hidden selection:bg-primary/30 selection:text-primary">
      {!isCalibrated ? (
        <CalibrationScreen onComplete={() => setIsCalibrated(true)} roomId={roomId} />
      ) : (
        <Dashboard roomId={roomId} />
      )}
    </div>
  );
}

export default App;
