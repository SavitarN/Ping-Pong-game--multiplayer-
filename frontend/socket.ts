import { io, Socket } from 'socket.io-client';
import { socket_url } from '@env';

export const socket: Socket = io(socket_url, {
  transports: ['websocket'], // force WebSocket, good for React Native
});
