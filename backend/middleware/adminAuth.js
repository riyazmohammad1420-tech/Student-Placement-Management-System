
const jwt = require('jsonwebtoken')

function adminAuth(req, res, next) {

    try {

        // Get token from Authorization header
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication token is required.'
            })
        }

        const token = authHeader.split(' ')[1]

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        // Check admin role
        if (decoded.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Admin access denied.'
            })
        }

        // Attach admin details to request
        req.admin = decoded

        next()

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: 'Invalid or expired authentication token.'
        })

    }

}

module.exports = adminAuth
