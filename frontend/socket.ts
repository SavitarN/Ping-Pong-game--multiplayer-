import { io, Socket } from 'socket.io-client';
// import { socket_url } from '@env';

export const socket: Socket = io('http://192.168.1.19:8000', {
  transports: ['websocket'], // force WebSocket, good for React Native
});
