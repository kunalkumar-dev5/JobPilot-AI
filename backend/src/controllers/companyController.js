
import pool from "../config/db.js";

export const getCompanies = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                name,
                website,
                careers_url,
                industry,
                headquarters,
                ats_type,
                is_active
            FROM companies
            WHERE is_active = TRUE
            ORDER BY name ASC
        `);

        res.status(200).json({
            success: true,
            total: result.rows.length,
            companies: result.rows
        });

    } catch (error) {
        console.error("Get Companies Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch companies"
        });
    }
};



import { getAuth } from "@clerk/express";

export const getMyCompanies = async (req, res) => {
    try {
        const { userId } = getAuth(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const userResult = await pool.query(
            "SELECT id FROM users WHERE clerk_user_id = $1",
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const dbUserId = userResult.rows[0].id;

        const result = await pool.query(
            `SELECT
                c.id,
                c.name,
                c.website,
                c.careers_url,
                c.industry,
                c.headquarters,
                c.ats_type
             FROM user_companies uc
             JOIN companies c ON uc.company_id = c.id
             WHERE uc.user_id = $1
             AND c.is_active = TRUE
             ORDER BY c.name ASC`,
            [dbUserId]
        );

        res.status(200).json({
            success: true,
            total: result.rows.length,
            companies: result.rows
        });

    } catch (error) {
        console.error("Get My Companies Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch selected companies"
        });
    }
};



export const addMyCompany = async (req, res) => {
    try {
        const { userId } = getAuth(req);
        const { companyId } = req.params;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const userResult = await pool.query(
            "SELECT id FROM users WHERE clerk_user_id = $1",
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const companyResult = await pool.query(
            "SELECT id FROM companies WHERE id = $1 AND is_active = TRUE",
            [companyId]
        );

        if (companyResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        await pool.query(
            `INSERT INTO user_companies (user_id, company_id)
             VALUES ($1, $2)
             ON CONFLICT (user_id, company_id) DO NOTHING`,
            [userResult.rows[0].id, companyId]
        );

        res.status(200).json({
            success: true,
            message: "Company added successfully"
        });

    } catch (error) {
        console.error("Add Company Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add company"
        });
    }
};


export const removeMyCompany = async (req, res) => {
    try {
        const { userId } = getAuth(req);
        const { companyId } = req.params;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const userResult = await pool.query(
            "SELECT id FROM users WHERE clerk_user_id = $1",
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const result = await pool.query(
            `DELETE FROM user_companies
             WHERE user_id = $1 AND company_id = $2
             RETURNING id`,
            [userResult.rows[0].id, companyId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Selected company not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Company removed successfully"
        });

    } catch (error) {
        console.error("Remove Company Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to remove company"
        });
    }
};
