import { io } from 'socket.io-client';

// Nos conectamos al namespace /notifications que configuramos en Express
const SOCKET_URL = import.meta.env.VITE_BFF_URL || 'http://localhost:4000/notifications';

export const socket = io(SOCKET_URL, {
    autoConnect: true,
    transports: ['websocket', 'polling']
});