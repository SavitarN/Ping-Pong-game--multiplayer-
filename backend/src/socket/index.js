// SOCKET CONFIG

import { Server } from "socket.io";

let io;
export const initConnection = (server) => {

    io = new Server(server, {
        cors:{
            origin:'*',
            methods:['GET', 'POST'],
        }
    })
    
    io.on("connection", (socket) => {
        console.log("User Connected: ", socket.id )
        socket.on("disconnect" ,() => {
            console.log("User Disconnected:", socket.id)
        })
    })
    
    return io;

    
} 


export const getIO = () => {
    if(!io){
        throw new Error('Socket is not Initialized yet');

    }
    return io;
}