import { io, Socket } from 'socket.io-client';

export const socket: Socket = io('http://10.10.100.34:42875 ', {
  transports: ['websocket'], // force WebSocket, good for RN
});
