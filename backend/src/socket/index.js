// SOCKET CONFIG

import { Server } from "socket.io";

let io;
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

      // Notify both players
      io.to(roomId).emit("roomUpdated", { roomId, users });
    });
    socket.on("disconnect", () => {
      console.log("User Disconnected:", socket.id);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket is not Initialized yet");
  }
  return io;
};

const rooms = {};

console.log(rooms);
export const createRoom = (roomId, user) => {
  if (!rooms[roomId]) rooms[roomId] = [];

  rooms[roomId].push(user);
  return rooms[roomId];
  socket;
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
