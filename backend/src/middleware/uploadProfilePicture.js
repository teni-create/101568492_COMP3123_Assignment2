const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const multer = require('multer');
const { uploadsDirectory, removeStoredImage } = require('../utils/files');

const extensions = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};

const storage = multer.diskStorage({
    destination: async (req, file, callback) => {
        try {
            await fs.mkdir(uploadsDirectory, { recursive: true });
            callback(null, uploadsDirectory);
        } catch (error) {
            callback(error);
        }
    },
    filename: (req, file, callback) => {
        callback(null, `${randomUUID()}${extensions[file.mimetype] || ''}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, callback) => {
        if (!extensions[file.mimetype]) {
            const error = new Error('Upload a JPEG, PNG, or WebP image');
            error.status = 400;
            return callback(error);
        }
        callback(null, true);
    }
}).single('profile_picture');

function hasValidSignature(buffer, mimeType) {
    if (mimeType === 'image/jpeg') {
        return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (mimeType === 'image/png') {
        return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    }
    if (mimeType === 'image/webp') {
        return buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
    }
    return false;
}

module.exports = function uploadProfilePicture(req, res, next) {
    upload(req, res, async (error) => {
        if (error) return next(error);
        if (!req.file) return next();

        try {
            const handle = await fs.open(path.join(uploadsDirectory, req.file.filename), 'r');
            const header = Buffer.alloc(12);
            const { bytesRead } = await handle.read(header, 0, header.length, 0);
            await handle.close();
            if (!hasValidSignature(header.subarray(0, bytesRead), req.file.mimetype)) {
                await removeStoredImage(req.file.filename);
                const invalidImage = new Error('The uploaded file is not a valid image');
                invalidImage.status = 400;
                return next(invalidImage);
            }
            return next();
        } catch (signatureError) {
            await removeStoredImage(req.file.filename).catch(() => {});
            return next(signatureError);
        }
    });
};
