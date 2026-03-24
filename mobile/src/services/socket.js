import io from 'socket.io-client';

const SOCKET_URL = 'http://localhost:4000'; // Replace with server IP for physical devices

let socket;

export const connectSocket = (companyId, userId) => {
    socket = io(SOCKET_URL, {
        query: { companyId, userId }
    });

    socket.on('connect', () => {
        console.log('Connected to socket server');
    });

    return socket;
};

export const sendMessage = (to, text) => {
    if (socket) {
        socket.emit('message', { to, text });
    }
};

export const sendWebRTCSignal = (to, signal) => {
    if (socket) {
        socket.emit('webrtc-signal', { to, signal });
    }
};

export const getSocket = () => socket;
