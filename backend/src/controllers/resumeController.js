
import pool from '../config/db.js'
import { getAuth } from '@clerk/express'
import fs from 'fs/promises'

export const uploadResume = async (req, res) => {
    let filePath = req.file?.path

    try {
        // 1. Get authenticated Clerk user
        const { userId, isAuthenticated } = getAuth(req)

        if (!isAuthenticated || !userId) {
            return res.status(401).json({
                success: false,
                message: 'Please login first.'
            })
        }

        // 2. Check uploaded file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a PDF resume.'
            })
        }

        // 3. Find user in PostgreSQL
        const userResult = await pool.query(
            'SELECT id FROM users WHERE clerk_user_id = $1',
            [userId]
        )

        if (userResult.rows.length === 0) {
            await fs.unlink(filePath)
            filePath = null

            return res.status(404).json({
                success: false,
                message: 'User not found in database.'
            })
        }

        const dbUserId = userResult.rows[0].id

        // 4. Save resume details in PostgreSQL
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

        // 5. Send success response
        res.status(201).json({
            success: true,
            message: 'Resume uploaded successfully!',
            resume: result.rows[0]
        })

    } catch (error) {
        console.error('Resume Upload Error:', error.message)

        // Remove uploaded file if database operation fails
        if (filePath) {
            await fs.unlink(filePath).catch(() => {})
        }

        res.status(500).json({
            success: false,
            message: 'Resume upload failed.'
        })
    }
}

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
                created_at
             FROM resumes
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [dbUserId]
        )

        res.status(200).json({
            success: true,
            count: result.rows.length,
            resumes: result.rows
        })

    } catch (error) {
        console.error('Get Resumes Error:', error.message)

        res.status(500).json({
            success: false,
            message: 'Failed to fetch resumes.'
        })
    }
}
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

        res.status(200).json({
            success: true,
            message: 'Resume deleted successfully!'
        })

    } catch (error) {
        console.error('Delete Resume Error:', error.message)

        res.status(500).json({
            success: false,
            message: 'Resume deletion failed.'
        })
    }
}