
import pool from "../config/db.js";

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

        // Validate required fields
        if (
            !company_id ||
            !title ||
            !job_url
        ) {
            return res.status(400).json({
                success: false,
                message: "company_id, title and job_url are required."
            });
        }

        // Check whether company exists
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

        // Insert or update job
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