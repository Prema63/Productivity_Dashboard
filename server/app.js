import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "http"
import { Server, Socket } from "socket.io";
import { createTables,createDataBase } from "./database/models.js";
// import eventRouter from "./router/eventRoutes.js";
import matricsRouter from "./router/matricsRoutes.js";
import { streamDummyEvents } from "./controller/eventController.js";


dotenv.config();
const app = express();

app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
    })
);

createDataBase(process.env.DB_NAME);
await createTables();
const server = http.createServer(app);


export const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        credentials: true,
    },
});

io.on("connection", (socket) => {
    console.log("Client side is connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("Client side is disconnected:", socket.id);
    })
});



app.use(express.json());
// app.use("/api/event", eventRouter);
app.use("/api/matrics", matricsRouter);
streamDummyEvents();

app.get("/", (req, res) => {
    res.send(`Server is running on port: ${process.env.PORT}`);
})

server.listen(process.env.PORT, () => {
    console.log(`Server is running on port: ${process.env.PORT}`);
})