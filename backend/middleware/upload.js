
const multer = require('multer')
const path = require('path')
const fs = require('fs')

// Create upload directory if it does not exist
const uploadDirectory = path.join(
    __dirname,
    '..',
    'uploads',
    'resumes'
)

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true })
}

// Configure file storage
const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, uploadDirectory)
    },

    filename: function (req, file, cb) {

        const uniqueName =
            Date.now() + '-' + Math.round(Math.random() * 1E9)

        cb(
            null,
            uniqueName + path.extname(file.originalname).toLowerCase()
        )
    }

})

// Validate PDF files
function fileFilter(req, file, cb) {

    const extension = path.extname(file.originalname).toLowerCase()

    if (
        extension === '.pdf' &&
        file.mimetype === 'application/pdf'
    ) {
        cb(null, true)
    } else {
        cb(new Error('Only PDF files are allowed!'))
    }
}

// Configure Multer
const upload = multer({

    storage: storage,

    limits: {
        fileSize: 2 * 1024 * 1024
    },

    fileFilter: fileFilter

})

module.exports = upload
