import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { createTables } from "./database/models.js";
import eventRouter from "./router/eventRoutes.js";
import matricsRouter from "./router/matricsRoutes.js";

dotenv.config();
const app = express();

app.use(
    cors({
        origin: true,
        credentials: true,
        methods: [ "GET", "POST", "PUT", "PATCH", "DELETE" ],
        allowedHeaders: [ "Content-Type", "Authorization", "credentials" ]
    })
);

app.use(express.json());
await createTables();

app.use("/api/event", eventRouter);
app.use("/api/matrics", matricsRouter);

app.get("/", (req, res) => {
    res.send(`Server is running on port: ${process.env.PORT}`);
})

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port: ${process.env.PORT}`);
})