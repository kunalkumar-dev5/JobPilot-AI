
import pool from '../config/db.js'
import { getAuth } from '@clerk/express'
import fs from 'fs/promises'
import { parseResumeWithAI } from '../services/aiService.js'


// Helper: Save extracted resume skills
const saveResumeSkills = async (resumeId, skills) => {
    if (!Array.isArray(skills)) {
        return 0
    }

    let savedCount = 0

    for (const skill of skills) {

        const skillName =
            typeof skill === 'string'
                ? skill.trim()
                : skill?.skill_name?.trim() || skill?.name?.trim()

        if (!skillName) {
            continue
        }

        const category =
            typeof skill === 'object'
                ? skill.skill_category || skill.category || null
                : null

        const result = await pool.query(
            `INSERT INTO resume_skills (
                resume_id,
                skill_name,
                skill_category
            )
            VALUES ($1, $2, $3)
            ON CONFLICT (resume_id, skill_name)
            DO NOTHING
            RETURNING id`,
            [resumeId, skillName, category]
        )

        if (result.rows.length > 0) {
            savedCount++
        }
    }

    return savedCount
}


// 1. Upload Resume and Parse with AI
export const uploadResume = async (req, res) => {
    let filePath = req.file?.path

    try {
        const { userId, isAuthenticated } = getAuth(req)

        if (!isAuthenticated || !userId) {
            return res.status(401).json({
                success: false,
                message: 'Please login first.'
            })
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a PDF resume.'
            })
        }

        // Find user
        const userResult = await pool.query(
            'SELECT id FROM users WHERE clerk_user_id = $1',
            [userId]
        )

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found in database.'
            })
        }

        const dbUserId = userResult.rows[0].id

        // Save original resume details
        const result = await pool.query(
            `INSERT INTO resumes
                (user_id, original_filename, file_path, file_size, mime_type)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                dbUserId,
                req.file.originalname,
                req.file.path,
                req.file.size,
                req.file.mimetype
            ]
        )

        const resumeId = result.rows[0].id

        // Parse resume using Python AI service
        try {
            const parsedResume = await parseResumeWithAI(filePath)

            // Save parsed JSON in PostgreSQL
            const updateResult = await pool.query(
                `UPDATE resumes
                 SET parsed_data = $1,
                     parsing_status = 'completed',
                     parsed_at = CURRENT_TIMESTAMP,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = $2
                 RETURNING *`,
                [
                    JSON.stringify(parsedResume),
                    resumeId
                ]
            )

            // Save extracted skills separately
            let savedSkills = 0
            let skillsSaveError = null

            try {
                savedSkills = await saveResumeSkills(
                    resumeId,
                    parsedResume.skills
                )
            } catch (skillError) {
                console.error(
                    'Resume Skills Save Error:',
                    skillError.message
                )
                skillsSaveError = skillError.message
            }

            return res.status(201).json({
                success: true,
                message: 'Resume uploaded and parsed successfully!',
                resume: updateResult.rows[0],
                skills_saved: savedSkills,
                skills_save_error: skillsSaveError
            })

        } catch (aiError) {
            console.error('Resume Parsing Error:', aiError.message)

            // Keep uploaded PDF even if parsing fails
            await pool.query(
                `UPDATE resumes
                 SET parsing_status = 'failed',
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = $1`,
                [resumeId]
            ).catch(console.error)

            return res.status(201).json({
                success: true,
                message: 'Resume uploaded, but AI parsing failed.',
                parsing_status: 'failed',
                resume_id: resumeId
            })
        }

    } catch (error) {
        console.error('Resume Upload Error:', error.message)

        if (filePath) {
            await fs.unlink(filePath).catch(() => {})
        }

        return res.status(500).json({
            success: false,
            message: 'Resume upload failed.'
        })
    }
}


// 2. Get My Resumes
export const getMyResumes = async (req, res) => {
    try {
        const { userId, isAuthenticated } = getAuth(req)

        if (!isAuthenticated || !userId) {
            return res.status(401).json({
                success: false,
                message: 'Please login first.'
            })
        }

        const userResult = await pool.query(
            'SELECT id FROM users WHERE clerk_user_id = $1',
            [userId]
        )

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            })
        }

        const dbUserId = userResult.rows[0].id

        const result = await pool.query(
            `SELECT
                id,
                original_filename,
                file_size,
                mime_type,
                parsed_data,
                parsing_status,
                parsed_at,
                created_at
             FROM resumes
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [dbUserId]
        )

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            resumes: result.rows
        })

    } catch (error) {
        console.error('Get Resumes Error:', error.message)

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch resumes.'
        })
    }
}


// 3. Delete Resume
export const deleteResume = async (req, res) => {
    try {
        const { userId, isAuthenticated } = getAuth(req)

        if (!isAuthenticated || !userId) {
            return res.status(401).json({
                success: false,
                message: 'Please login first.'
            })
        }

        const userResult = await pool.query(
            'SELECT id FROM users WHERE clerk_user_id = $1',
            [userId]
        )

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            })
        }

        const dbUserId = userResult.rows[0].id
        const resumeId = req.params.id

        const resumeResult = await pool.query(
            `SELECT file_path FROM resumes
             WHERE id = $1 AND user_id = $2`,
            [resumeId, dbUserId]
        )

        if (resumeResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found.'
            })
        }

        const filePath = resumeResult.rows[0].file_path

        await fs.unlink(filePath)

        await pool.query(
            'DELETE FROM resumes WHERE id = $1 AND user_id = $2',
            [resumeId, dbUserId]
        )

        return res.status(200).json({
            success: true,
            message: 'Resume deleted successfully!'
        })

    } catch (error) {
        console.error('Delete Resume Error:', error.message)

        return res.status(500).json({
            success: false,
            message: 'Resume deletion failed.'
        })
    }
}
