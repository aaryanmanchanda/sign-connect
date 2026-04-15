from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from typing import Dict
import uuid
import cv2
import numpy as np
import base64
import asyncio
import json
from ml_pipeline import SignGestureAnalyzer

app = FastAPI(title="SignConnect Backend")

# Allow React app (Vite runs on 5173 default)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev purposes
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory connection manager for WebRTC Signaling (Room-based)
class ConnectionManager:
    def __init__(self):
        # Maps room_id -> {client_id -> WebSocket}
        self.rooms: Dict[str, Dict[str, WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room_id: str, client_id: str):
        await websocket.accept()
        if room_id not in self.rooms:
            self.rooms[room_id] = {}
        self.rooms[room_id][client_id] = websocket
        print(f"Client {client_id} joined room {room_id}")
        
        # Notify others in the room that a new peer joined
        join_msg = json.dumps({"type": "peer_joined", "client_id": client_id})
        await self.broadcast_except(join_msg, room_id, client_id)

    def disconnect(self, room_id: str, client_id: str):
        if room_id in self.rooms and client_id in self.rooms[room_id]:
            del self.rooms[room_id][client_id]
            if not self.rooms[room_id]:
                del self.rooms[room_id]
            print(f"Client {client_id} left room {room_id}")

    async def broadcast_except(self, message: str, room_id: str, sender_id: str):
        if room_id in self.rooms:
            for client_id, connection in self.rooms[room_id].items():
                if client_id != sender_id:
                    try:
                        await connection.send_text(message)
                    except Exception:
                        pass

manager = ConnectionManager()

@app.get("/")
def read_root():
    return {"status": "SignConnect API is running"}

# WebSocket Endpoint for ML Video Processing
@app.websocket("/ws/video")
async def video_endpoint(websocket: WebSocket):
    await websocket.accept()
    analyzer = SignGestureAnalyzer()
    try:
        while True:
            # Receive base64 encoded image frame
            data = await websocket.receive_text()
            
            try:
                # Decode image
                img_data = base64.b64decode(data.split(',')[1])
                nparr = np.frombuffer(img_data, np.uint8)
                frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                
                if frame is not None:
                    # Process frame synchronously. MediaPipe crashes if run in a different thread than initialization
                    annotated_image, keypoints, translation_text = analyzer.process_frame(frame)
                    
                    # Check if hands are detected
                    hands_detected = np.any(keypoints[-126:]) 
                    
                    payload = {
                        "status": "success",
                        "hands_detected": bool(hands_detected)
                    }
                    
                    if translation_text:
                        payload["translation"] = translation_text
                        
                    await websocket.send_json(payload)
            except Exception as e:
                import traceback
                traceback.print_exc()
                # Continue processing future frames even if one frame throws an exception
                pass
    except WebSocketDisconnect:
        print("Video client disconnected")

# WebSocket Endpoint for Signaling (Updated for Rooms)
@app.websocket("/ws/signal/{room_id}/{client_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str, client_id: str):
    await manager.connect(websocket, room_id, client_id)
    try:
        while True:
            data = await websocket.receive_text()
            # Relay signaling messages ONLY to others in the same room
            await manager.broadcast_except(data, room_id=room_id, sender_id=client_id)
    except WebSocketDisconnect:
        manager.disconnect(room_id, client_id)

# Endpoint for downloading transcript
@app.post("/api/transcript/download")
async def download_transcript(data: dict):
    # data expects {"transcript": [{"speaker": "You", "text": "...", "time": "..."}, ...]}
    transcript = data.get("transcript", [])
    
    content = "SignConnect - Call Transcript\n"
    content += "=" * 30 + "\n\n"
    
    for item in transcript:
        speaker = item.get("speaker", "Unknown")
        time = item.get("time", "")
        text = item.get("text", "")
        content += f"[{time}] {speaker}: {text}\n"
    
    return PlainTextResponse(content, headers={
        "Content-Disposition": "attachment; filename=SignConnect_Transcript.txt"
    })
