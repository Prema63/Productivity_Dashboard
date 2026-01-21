import express from "express";
import { getMetrics } from "../controller/matricsController.js";

const router = express.Router();
router.get("/", getMetrics);


export default router;
