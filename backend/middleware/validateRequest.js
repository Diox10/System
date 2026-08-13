const { validationResult } = require("express-validator");
const { error } = require("../utils/response");

function validateRequest(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const formatted = errors.array().map(err => ({ param: err.param, msg: err.msg }));
        return error(res, "Validation failed", 422, formatted);
    }

    next();
}

module.exports = validateRequest;
