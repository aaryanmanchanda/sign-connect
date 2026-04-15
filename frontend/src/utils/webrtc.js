export class WebRTCManager {
    constructor(signalingUrl, roomId, clientId, onRemoteStream, onChatMessage = null) {
        this.signalingUrl = signalingUrl;
        this.roomId = roomId;
        this.clientId = clientId;
        this.onRemoteStream = onRemoteStream;
        this.onChatMessage = onChatMessage;
        this.peerConnection = null;
        this.ws = null;
        this.localStream = null;
        this.pendingCandidates = [];

        this.configuration = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        };
    }

    async start(localStream) {
        this.localStream = localStream;
        this.ws = new WebSocket(`${this.signalingUrl}/${this.roomId}/${this.clientId}`);

        this.ws.onopen = () => {
            console.log('Connected to signaling server');
        };

        this.ws.onmessage = async (message) => {
            const data = JSON.parse(message.data);

            if (data.type === 'offer') {
                await this.handleOffer(data);
            } else if (data.type === 'answer') {
                await this.handleAnswer(data);
            } else if (data.type === 'candidate') {
                await this.handleCandidate(data);
            } else if (data.type === 'peer_joined') {
                await this.initiateCall();
            } else if (data.type === 'chat') {
                if (this.onChatMessage) {
                    this.onChatMessage(data.text);
                }
            }
        };
    }

    createPeerConnection() {
        this.peerConnection = new RTCPeerConnection(this.configuration);

        this.peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                this.ws.send(JSON.stringify({ type: 'candidate', candidate: event.candidate }));
            }
        };

        this.peerConnection.ontrack = (event) => {
            if (event.streams && event.streams[0]) {
                this.onRemoteStream(event.streams[0]);
            }
        };

        if (this.localStream) {
            this.localStream.getTracks().forEach(track => {
                this.peerConnection.addTrack(track, this.localStream);
            });
        }
    }

    async initiateCall() {
        this.createPeerConnection();
        const offer = await this.peerConnection.createOffer();
        await this.peerConnection.setLocalDescription(offer);
        this.ws.send(JSON.stringify({ type: 'offer', sdp: offer.sdp }));
    }

    async handleOffer(data) {
        if (!this.peerConnection) this.createPeerConnection();
        if (this.peerConnection.signalingState !== 'stable') return;

        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(data));
        this.processPendingCandidates();

        const answer = await this.peerConnection.createAnswer();
        await this.peerConnection.setLocalDescription(answer);
        this.ws.send(JSON.stringify({ type: 'answer', sdp: answer.sdp }));
    }

    async handleAnswer(data) {
        if (!this.peerConnection || this.peerConnection.signalingState !== 'have-local-offer') return;
        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(data));
        this.processPendingCandidates();
    }

    async handleCandidate(data) {
        if (!this.peerConnection) return;

        const candidate = new RTCIceCandidate(data.candidate);
        if (this.peerConnection.remoteDescription) {
            await this.peerConnection.addIceCandidate(candidate);
        } else {
            this.pendingCandidates.push(candidate);
        }
    }

    async processPendingCandidates() {
        while (this.pendingCandidates.length > 0) {
            const candidate = this.pendingCandidates.shift();
            await this.peerConnection.addIceCandidate(candidate);
        }
    }

    stop() {
        if (this.peerConnection) {
            this.peerConnection.close();
        }
        if (this.ws) {
            this.ws.close();
        }
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
        }
    }

    sendChat(text) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'chat', text: text }));
        }
    }
}
