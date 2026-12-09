const express = require('express');
const authenticate = require('../middleware/authenticate');
const validateRequest = require('../middleware/validateRequest');

const {
    createEmployee,
    getEmployees,
    getEmployee,
    updateEmployee,
    deleteEmployee,
    searchEmployees
} = require('../controllers/employeeController');
const uploadProfilePicture = require('../middleware/uploadProfilePicture');

const {
    employeeValidation,
    employeeIdValidation,
    deleteEmployeeValidation,
    employeeSearchValidation
} = require('../validators/employeeValidators');

const router = express.Router();

router.use(authenticate);

router.get('/employees/search', (req, res, next) => {
    if (!req.query.department && !req.query.position) {
        return res.status(400).json({
            status: 'error',
            message: 'Provide department, position, or both to search'
        });
    }
    return next();
}, employeeSearchValidation, validateRequest, searchEmployees);

router.get('/employees', getEmployees);

router.post(
    '/employees',
    uploadProfilePicture,
    employeeValidation,
    validateRequest,
    createEmployee
);

router.get(
    '/employees/:eid',
    employeeIdValidation,
    validateRequest,
    getEmployee
);

router.put(
    '/employees/:eid',
    employeeIdValidation,
    uploadProfilePicture,
    employeeValidation,
    validateRequest,
    updateEmployee
);

router.delete(
    '/employees',
    deleteEmployeeValidation,
    validateRequest,
    deleteEmployee
);

module.exports = router;
