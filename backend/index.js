const express = require('express');

require('dotenv').config();

const http =require('http');
const { initConnection } = require('./src/socket');


const app = express();

const server = http.createServer(app);

server.listen(process.env.SERVER_PORT, () => {
    const { address, port } = server.address();
    initConnection(server);
    console.log(`\Server Running ON ${ process.env.SERVER_HOST ||  address}:${process.env.SERVER_PORT || port} `)
    
})



