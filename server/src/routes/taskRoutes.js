import express from "express";
import requireAuth from "../middleware/requireAuth.js";

import {
    getTasks,
//    getTask,
//    createTask,
//    updateTask,
//    deleteTask
} from "../controllers/taskController.js";

const router = express.Router();

router.use(requireAuth);

router.get('/', getTasks);
//router.get('/:id', getTask);
//router.post('/', createTask);
//router.put('/:id', updateTask);
//router.delete('/:id', deleteTask);

export default router;