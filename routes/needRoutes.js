import express from "express";
import { getNeeds } from "../controllers/needController.js";

const router = express.Router();

router.get("/", getNeeds);

export default router;