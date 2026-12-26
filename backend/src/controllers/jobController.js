
import pool from "../config/db.js";
import { getAuth } from "@clerk/express";

// ==========================================
// 1. SAVE JOB
// ==========================================

export const saveJob = async (req, res) => {
    try {
        const {
            company_id,
            external_job_id,
            title,
            description,
            location,
            experience_level,
            job_url
        } = req.body;

        if (!company_id || !title || !job_url) {
            return res.status(400).json({
                success: false,
                message: "company_id, title and job_url are required."
            });
        }

        const company = await pool.query(
            "SELECT id FROM companies WHERE id = $1 AND is_active = TRUE",
            [company_id]
        );

        if (company.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Company not found or inactive."
            });
        }

        const result = await pool.query(
            `INSERT INTO jobs (
                company_id,
                external_job_id,
                title,
                description,
                location,
                experience_level,
                job_url,
                source_url,
                status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $7, 'unverified')

            ON CONFLICT (company_id, external_job_id)
            WHERE external_job_id IS NOT NULL

            DO UPDATE SET
                title = EXCLUDED.title,
                description = EXCLUDED.description,
                location = EXCLUDED.location,
                experience_level = EXCLUDED.experience_level,
                job_url = EXCLUDED.job_url,
                source_url = EXCLUDED.source_url,
                updated_at = CURRENT_TIMESTAMP

            RETURNING *`,
            [
                company_id,
                external_job_id || null,
                title,
                description || null,
                location || null,
                experience_level || null,
                job_url
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Job saved successfully!",
            job: result.rows[0]
        });

    } catch (error) {
        console.error("Save Job Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to save job."
        });
    }
};


// ==========================================
// 2. SAVE JOB SKILLS
// ==========================================

export const saveJobSkills = async (req, res) => {
    try {
        const { job_id, skills } = req.body;

        if (!job_id || !Array.isArray(skills)) {
            return res.status(400).json({
                success: false,
                message: "job_id and skills array are required."
            });
        }

        const savedSkills = [];

        for (const skill of skills) {
            if (typeof skill !== "string" || !skill.trim()) {
                continue;
            }

            const result = await pool.query(
                `INSERT INTO job_skills (
                    job_id,
                    skill_name,
                    importance
                )
                VALUES ($1, $2, 'required')
                ON CONFLICT (job_id, skill_name)
                DO NOTHING
                RETURNING *`,
                [job_id, skill.trim()]
            );

            if (result.rows.length > 0) {
                savedSkills.push(result.rows[0]);
            }
        }

        return res.status(200).json({
            success: true,
            message: "Job skills saved successfully!",
            newly_saved: savedSkills.length,
            skills: savedSkills
        });

    } catch (error) {
        console.error("Save Job Skills Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to save job skills."
        });
    }
};


// ==========================================
// 3. RESUME TO JOB MATCHING
// ==========================================

export const getJobMatches = async (req, res) => {
    try {
        // Step 1: Get logged-in Clerk user
        const { userId } = getAuth(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        // Step 2: Find user in PostgreSQL
        const userResult = await pool.query(
            `SELECT id
             FROM users
             WHERE clerk_user_id = $1`,
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found in database."
            });
        }

        const dbUserId = userResult.rows[0].id;

        // Step 3: Get latest successfully parsed resume
        const resumeResult = await pool.query(
            `SELECT id, original_filename
             FROM resumes
             WHERE user_id = $1
             AND parsing_status = 'completed'
             ORDER BY created_at DESC
             LIMIT 1`,
            [dbUserId]
        );

        if (resumeResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No successfully parsed resume found."
            });
        }

        const resume = resumeResult.rows[0];

        // Step 4: Get jobs and compare their skills
        const jobsResult = await pool.query(
            `SELECT
                j.id,
                j.company_id,
                j.external_job_id,
                j.title,
                j.location,
                j.experience_level,
                j.job_url,
                j.status,
                c.name AS company_name,

                COALESCE(
                    json_agg(
                        json_build_object(
                            'skill_name', js.skill_name,
                            'matched', (rs.id IS NOT NULL)
                        )
                    ) FILTER (WHERE js.id IS NOT NULL),
                    '[]'::json
                ) AS skills

            FROM jobs j

            JOIN companies c
                ON c.id = j.company_id

            LEFT JOIN job_skills js
                ON js.job_id = j.id

            LEFT JOIN resume_skills rs
                ON rs.resume_id = $1
                AND LOWER(TRIM(rs.skill_name))
                    = LOWER(TRIM(js.skill_name))

            GROUP BY j.id, c.name

            ORDER BY j.created_at DESC`,
            [resume.id]
        );

        // Step 5: Calculate match percentage
        const matchedJobs = jobsResult.rows.map((job) => {
            const skills = job.skills || [];

            const totalSkills = skills.length;

            const matchedSkills = skills
                .filter((skill) => skill.matched)
                .map((skill) => skill.skill_name);

            const missingSkills = skills
                .filter((skill) => !skill.matched)
                .map((skill) => skill.skill_name);

            const matchPercentage = totalSkills > 0
                ? Number(
                    ((matchedSkills.length / totalSkills) * 100).toFixed(2)
                )
                : 0;

            return {
                id: job.id,
                company_id: job.company_id,
                external_job_id: job.external_job_id,
                company: job.company_name,
                title: job.title,
                location: job.location,
                experience_level: job.experience_level,
                job_url: job.job_url,
                status: job.status,

                total_job_skills: totalSkills,
                matched_skills: matchedSkills,
                missing_skills: missingSkills,
                matched_count: matchedSkills.length,

                match_percentage: matchPercentage
            };
        });

        // Step 6: Sort highest match first
        matchedJobs.sort(
            (a, b) => b.match_percentage - a.match_percentage
        );

        return res.status(200).json({
            success: true,
            message: "Job matching completed successfully!",

            resume: {
                id: resume.id,
                filename: resume.original_filename
            },

            total_jobs: matchedJobs.length,
            jobs: matchedJobs
        });

    } catch (error) {
        console.error("Job Matching Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to match jobs."
        });
    }
};
