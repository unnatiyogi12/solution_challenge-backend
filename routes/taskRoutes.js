
import express from "express";
import { assignTask, getMyTasks, updateTask, deleteTask } from "../controllers/taskController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/assign", protect, assignTask);
router.get("/my", protect, getMyTasks);
router.post("/update", protect, updateTask);
router.delete("/:id", protect, deleteTask);

export default router;