import express from "express";
import bootstrap from "./src/app.controller.js";
import { runSocket } from "./src/socket-io/index.js";

const app=express();
let port=3200;
bootstrap(app,express);
const server = app.listen(port,()=>{
    console.log("app is running on port "+port)
})

//handling socket io server for connection and chatting .. it is seperated from the project and the endpoints , so i will make to it a separated folder (socket io) ==> so easy
//creating the socket io server and running it , this function takes from us our express server  .
runSocket(server)



