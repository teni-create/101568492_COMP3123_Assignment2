const { matchedData } = require('express-validator');
const Employee = require('../models/Employee');
const logger = require('../config/logger');
const { removeStoredImage } = require('../utils/files');

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function uploadedPicturePath(req) {
    return req.file ? `/uploads/${req.file.filename}` : undefined;
}

async function createEmployee(req, res, next) {
    try {
        const data = matchedData(req, { locations: ['body'] });

        const employee = await Employee.create({
            ...data,
            ...(uploadedPicturePath(req) ? { profile_picture: uploadedPicturePath(req) } : {}),
            user: req.user._id
        });

        logger.info('Employee created', {
            userId: req.user._id.toString(),
            employeeId: employee._id.toString()
        });

        return res.status(201).json({
            status: 'success',
            employee
        });
    } catch (error) {
        if (req.file) await removeStoredImage(req.file.filename).catch(() => {});
        next(error);
    }
}

async function getEmployees(req, res, next) {
    try {
        const employees = await Employee.find({
            user: req.user._id
        }).sort({ created_at: -1 });

        logger.info('Employees listed', {
            userId: req.user._id.toString(),
            count: employees.length
        });

        return res.status(200).json({
            status: 'success',
            employees
        });
    } catch (error) {
        next(error);
    }
}
async function getOwnedEmployee(req, res) {
    const employee = await Employee.findById(req.params.eid);

    if (!employee) {
        res.status(404).json({
            status: 'error',
            message: 'Employee not found'
        });
        return null;
    }

    if (!employee.user.equals(req.user._id)) {
        logger.warn('Employee access denied', {
            userId: req.user._id.toString(),
            employeeId: employee._id.toString(),
            method: req.method
        });
        res.status(403).json({
            status: 'error',
            message: 'Access denied'
        });
        return null;
    }

    return employee;
}

async function getEmployee(req, res, next) {
    try {
        const employee = await getOwnedEmployee(req, res);
        if (!employee) return;
        logger.info('Employee retrieved', {
            userId: req.user._id.toString(),
            employeeId: employee._id.toString()
        });

        return res.status(200).json({
            status: 'success',
            employee
        });
    } catch (error) {
        next(error);
    }
}

async function updateEmployee(req, res, next) {
    try {
        const employee = await getOwnedEmployee(req, res);
        if (!employee) {
            if (req.file) await removeStoredImage(req.file.filename).catch(() => {});
            return;
        }

        const data = matchedData(req, { locations: ['body'] });
        if (uploadedPicturePath(req)) data.profile_picture = uploadedPicturePath(req);
        const oldPicture = employee.profile_picture;
        employee.set(data);
        await employee.save();
        if (req.file && oldPicture && oldPicture !== employee.profile_picture) {
            await removeStoredImage(oldPicture.replace(/^\/uploads\//, '')).catch((cleanupError) => {
                logger.warn('Old employee image cleanup failed', {
                    employeeId: employee._id.toString(),
                    errorType: cleanupError.name
                });
            });
        }
        logger.info('Employee updated', {
            userId: req.user._id.toString(),
            employeeId: employee._id.toString()
        });

        return res.status(200).json({
            status: 'success',
            employee
        });
    } catch (error) {
        if (req.file) await removeStoredImage(req.file.filename).catch(() => {});
        next(error);
    }
}

async function deleteEmployee(req, res, next) {
    try {
        const employee = await Employee.findById(req.query.eid);

        if (!employee) {
            return res.status(404).json({
                status: 'error',
                message: 'Employee not found'
            });
        }

        if (!employee.user.equals(req.user._id)) {
            logger.warn('Employee access denied', {
                userId: req.user._id.toString(),
                employeeId: employee._id.toString(),
                method: req.method
            });
            return res.status(403).json({
                status: 'error',
                message: 'Access denied'
            });
        }

        await Employee.deleteOne({
            _id: employee._id,
            user: req.user._id
        });
        if (employee.profile_picture) {
            await removeStoredImage(employee.profile_picture.replace(/^\/uploads\//, '')).catch((cleanupError) => {
                logger.warn('Deleted employee image cleanup failed', {
                    employeeId: employee._id.toString(),
                    errorType: cleanupError.name
                });
            });
        }
        logger.info('Employee deleted', {
            userId: req.user._id.toString(),
            employeeId: employee._id.toString()
        });

        return res.status(204).send();
    } catch (error) {
        next(error);
    }
}

async function searchEmployees(req, res, next) {
    try {
        const filters = [];
        if (req.query.department) {
            filters.push({ department: { $regex: escapeRegex(req.query.department), $options: 'i' } });
        }
        if (req.query.position) {
            filters.push({ position: { $regex: escapeRegex(req.query.position), $options: 'i' } });
        }
        const employees = await Employee.find({
            user: req.user._id,
            ...(filters.length === 1 ? filters[0] : { $and: filters })
        }).sort({ created_at: -1 });

        logger.info('Employees searched', {
            userId: req.user._id.toString(),
            count: employees.length,
            fields: Object.keys(req.query).filter((key) => ['department', 'position'].includes(key))
        });

        return res.status(200).json({ status: 'success', employees });
    } catch (error) {
        return next(error);
    }
}

module.exports = {
    createEmployee,
    getEmployees,
    getEmployee,
    updateEmployee,
    deleteEmployee,
    searchEmployees
};
