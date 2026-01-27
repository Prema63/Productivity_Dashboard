import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();


export const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
}).promise();


export const newDataBase = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
}).promise();

// async function checkConnection() {
//     try {
//         const connection = await db.getConnection(); // no callback!
//         console.log("Database connected successfully!");
//         connection.release();
//     } catch (err) {
//         console.log("Database connection failed:", err.message);
//     }
// };
// checkConnection();