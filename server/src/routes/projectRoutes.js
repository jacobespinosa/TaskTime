import express from "express";
import requireAuth from "../middleware/requireAuth.js";

import {
    getProjects,
//    getProject,
//    createProject,
//    updateProject,
//    deleteProject
} from "../controllers/projectController.js";

const router = express.Router();

router.use(requireAuth);

router.get('/', getProjects);
//router.get('/:id', getProject);
//router.post('/', createProject);
//router.patch('/:id', updateProject);
//router.delete('/:id', deleteProject);

export default router;