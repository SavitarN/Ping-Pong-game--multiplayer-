// SOCKET CONFIG
// export {
//   createGame,
//   updateGame,
//   getGameState,
//   updatePaddlePosition,
//   updateGameConfig,
// };

import { Server } from "socket.io";

import {
  createGame,
  updateGame,
  getGameState,
  updatePaddlePosition,
  updateGameConfig,
} from "../game/GameEngine.js";
let io;
const rooms = {};
const roomGames = {};

export const initConnection = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("User Connected: ", socket.id);
    //create room
    socket.on("createRoom", ({ roomId, username }) => {
      const user = { id: socket.id, username };
      createRoom(roomId, user);
      socket.join(roomId);

      if (!roomGames[roomId]) roomGames[roomId] = createGame();
      socket.emit("roomCreated", { roomId, users: getRoomUsers(roomId) });
    });

    //join room
    socket.on("joinRoom", ({ roomId, username }) => {
      const user = { id: socket.id, username };
      const users = joinRoom(roomId, user);

      if (!users) {
        socket.emit("error", { message: "Room full or does not exist" });
        return;
      }
      socket.join(roomId);

      if (!roomGames[roomId]) roomGames[roomId] = createGame();

      // Notify both players
      io.to(roomId).emit("roomUpdated", { roomId, users });
    });

    //get screen dimensions
    socket.on("screenDimensions", ({ roomId, width, height }) => {
      const game = roomGames[roomId];
      if (!game) return;
      updateGameConfig(width, height, game);
      console.log(`Room ${roomId}: screen updated to ${width}x${height}`);
    });

    socket.on("movePaddle", ({ roomId, player, x, y }) => {
      const game = roomGames[roomId];
      if (!game) return;
      updatePaddlePosition(game, player, x, y);
    });

    socket.on("disconnect", () => {
      console.log("User Disconnected:", socket.id);
      leaveRoom(socket.id);
    });
  });

  setInterval(() => {
    for (const roomId in roomGames) {
      const game = roomGames[roomId];
      updateGame(game);
      io.to(roomId).emit("gameState", getGameState(game));
    }
  }, 1000 / 60);

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket is not Initialized yet");
  }
  return io;
};

console.log(rooms);

export const createRoom = (roomId, user) => {
  if (!rooms[roomId]) rooms[roomId] = [];

  rooms[roomId].push(user);
  return rooms[roomId];
};

export const joinRoom = (roomId, user) => {
  if (!rooms[roomId] || rooms[roomId].length >= 2) return null;

  if (!rooms[roomId].some((u) => u.id === user.id)) {
    rooms[roomId].push(user);
  }

  return rooms[roomId];
};

export const leaveRoom = (socketId) => {
  for (const roomId in rooms) {
    rooms[roomId] = rooms[roomId].filter((u) => u.id !== socketId);
  }
};

export const getRoomUsers = (roomId) => rooms[roomId] || [];
