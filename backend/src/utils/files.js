const fs = require('node:fs/promises');
const path = require('node:path');

const uploadsDirectory = path.resolve(__dirname, '../../uploads');

async function removeStoredImage(filename) {
    if (!filename || path.basename(filename) !== filename) return;
    const target = path.resolve(uploadsDirectory, filename);
    if (!target.startsWith(`${uploadsDirectory}${path.sep}`)) return;
    try {
        await fs.unlink(target);
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
    }
}

module.exports = { uploadsDirectory, removeStoredImage };
