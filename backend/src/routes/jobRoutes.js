
import express from "express";

import {
    saveJob,
    saveJobSkills,
    getJobMatches
} from "../controllers/jobController.js";

const router = express.Router();

// Save job
router.post("/save", saveJob);

// Save extracted job skills
router.post("/save-skills", saveJobSkills);

// Match logged-in user's resume with jobs
router.get("/match", getJobMatches);

export default router;
