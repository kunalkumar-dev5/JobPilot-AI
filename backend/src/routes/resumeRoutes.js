import express from 'express'
import upload from '../middleware/uploadMiddleware.js'

import {
    uploadResume,
    getMyResumes,
    deleteResume
} from '../controllers/resumeController.js'

const router = express.Router()

// Get all resumes of logged-in user
router.get('/my-resumes', getMyResumes)

// Upload resume
router.post(
    '/upload',
    upload.single('resume'),
    uploadResume
)
router.delete('/:id', deleteResume)


export default router