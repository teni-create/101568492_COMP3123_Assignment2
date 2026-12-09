const logger = require('../config/logger');
function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    logger.log({
        level:
            error.code === 11000 ||
            ['ValidationError', 'CastError'].includes(error.name) ||
            ['entity.parse.failed', 'entity.too.large'].includes(error.type)
                ? 'warn'
                : 'error',
        message: 'Request error',
        method: req.method,
        path: req.originalUrl.split('?')[0],
        errorType: error.type || error.name || 'Error'
    });

    if (error instanceof require('multer').MulterError) {
        const tooLarge = error.code === 'LIMIT_FILE_SIZE';
        return res.status(tooLarge ? 413 : 400).json({
            status: 'error',
            message: tooLarge ? 'Profile picture must be 2 MB or smaller' : 'Invalid profile picture upload'
        });
    }

    if (error.status === 400 || error.status === 403 || error.status === 404) {
        return res.status(error.status).json({ status: 'error', message: error.message });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            status: 'error',
            message: 'Username or email already exists'
        });
    }

    if (error.name === 'ValidationError') {
        return res.status(400).json({
            status: 'error',
            message: 'Invalid data'
        });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({
            status: 'error',
            message: 'Invalid field value or ID'
        });
    }

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            status: 'error',
            message: 'Request body must contain valid JSON'
        });
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            status: 'error',
            message: 'Request body is too large'
        });
    }

    return res.status(500).json({
        status: 'error',
        message: 'An unexpected server error occurred'
    });
}

module.exports = errorHandler;
