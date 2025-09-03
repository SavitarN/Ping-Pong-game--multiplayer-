import express from "express";
import http from "http";
// const express = require("express");
import { initConnection } from "./src/socket/index.js";
// require("dotenv").config();

// const http = require("http");
// const { initConnection } = require("./src/socket");

const app = express();

const server = http.createServer(app);

server.listen(8000, () => {
  // const { address, port } = server.address();
  initConnection(server);
  console.log(`\Server Running ON port 8000 `);
});
