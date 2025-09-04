import { io, Socket } from 'socket.io-client';
// import { socket_url } from '@env';

export const socket: Socket = io('http://10.10.100.34:8000', {
  transports: ['websocket'], // force WebSocket, good for React Native
});
