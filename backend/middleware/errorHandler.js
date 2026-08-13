const { error } = require("../utils/response");

function errorHandler(err, req, res, next) {
    console.error("Error:", err.message || err);

    const statusCode = err.statusCode || 500;
    const message = err.expose ? err.message : "Internal server error";

    return error(res, message, statusCode);
}

module.exports = errorHandler;
