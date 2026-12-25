
import express from "express";

import {
    saveJob,
    saveJobSkills
} from "../controllers/jobController.js";

const router = express.Router();

// Save job in PostgreSQL
router.post("/save", saveJob);

// Save extracted job skills
router.post("/save-skills", saveJobSkills);

export default router;
