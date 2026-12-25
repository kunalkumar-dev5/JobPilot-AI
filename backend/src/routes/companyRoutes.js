import express from "express";
import {
    getCompanies,
    getMyCompanies,
     addMyCompany,
    removeMyCompany
} from "../controllers/companyController.js";

const router = express.Router();

router.get("/", getCompanies);
router.get("/my-companies", getMyCompanies);

router.post("/my-companies/:companyId", addMyCompany);
router.delete("/my-companies/:companyId", removeMyCompany);

export default router;