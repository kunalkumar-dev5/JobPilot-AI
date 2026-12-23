
import multer from 'multer'
import path from 'path'
import crypto from 'crypto'

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, path.resolve('uploads/resumes'))
    },

    filename: (req, file, cb) => {
        const uniqueName = crypto.randomUUID() + '.pdf'
        cb(null, uniqueName)
    }

})

const fileFilter = (req, file, cb) => {

    if (
        file.mimetype === 'application/pdf' &&
        path.extname(file.originalname).toLowerCase() === '.pdf'
    ) {
        cb(null, true)
    } else {
        cb(new Error('Only PDF files are allowed!'), false)
    }

}

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
})

export default upload
