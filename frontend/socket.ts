import { io, Socket } from 'socket.io-client';

// export const socket: Socket = io('http://10.10.100.34:42875 ', {
export const socket: Socket = io(`${process.env.socket_url}`, {
  transports: ['websocket'], // force WebSocket, good for RN
});
