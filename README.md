# SignConnect | AI-Powered Sign Language Translation Dashboard

![GitHub License](https://img.shields.io/github/license/Arpit-Rajvanshi/sign-connect)
![GitHub Repo Size](https://img.shields.io/github/repo-size/Arpit-Rajvanshi/sign-connect)
![GitHub contributors](https://img.shields.io/github/contributors/Arpit-Rajvanshi/sign-connect)

**SignConnect** is a cutting-edge, real-time communication platform designed to bridge the gap between sign language users and the digital world. Built with a futuristic **"Luminal Void"** aesthetic, it utilizes advanced computer vision and machine learning (MediaPipe) to translate gestures into live, speech-enabled text.

![SignConnect Header](https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=2070&auto=format&fit=crop)

## ✨ Key Features

- **🧠 Neural Field Tracking**: Real-time hand and gesture detection using MediaPipe Holistic API.
- **🗣️ Live Translation & TTS**: Instant conversion of sign language into clear text, with optional Text-to-Speech narration.
- **✨ Glassmorphic UI**: A premium, "Luminal Void" design system featuring high-end dark mode, neon emerald accents, and depth-focused layouts.
- **📞 WebRTC Communication**: Peer-to-peer video streaming with integrated sign language overlays.
- **📝 Intelligent Transcript**: Persistent session logs with export-to-text functionality and one-click clipboard copying.
- **🧩 3D Neural Aura**: Reactive visual feedback representing the internal state of the ML engine.
- **🛠️ Precision Calibration**: Guided onboarding process ensuring optimal lighting and framing for precise translation.

## 🚀 Supported Gestures (v1.0)

Version 1.0 supports the following foundational signs:
- **Hello**: Open palm facing forward.
- **Peace**: Index and middle fingers extended in a V-shape.
- **I Love You**: Thumb, index, and pinky fingers extended.
- **Call Me**: Thumb and pinky fingers extended (shaka sign).
- **Good / Yes**: Thumbs up.
- **Thank You**: Flat palm held forward (SignConnect heuristic).

## 🛠️ Technology Stack

- **Frontend**: React 19, Vite, Vanilla CSS (Glassmorphism, Neon HUD).
- **Backend**: FastAPI (Python), MediaPipe, OpenCV, WebSockets.
- **Signaling**: Custom WebRTC signaling layer for peer connections.

## 🏁 Getting Started

### Prerequisites
- Python 3.9+ 
- Node.js 18+

### 📦 Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # Windows
   .\venv\Scripts\activate
   # macOS/Linux
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the server:
   ```bash
   uvicorn main:app --reload
   ```

### 💻 Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**. Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
*Created with passion for Accessibility and HCI. © 2026 Arpit Rajvanshi.*
