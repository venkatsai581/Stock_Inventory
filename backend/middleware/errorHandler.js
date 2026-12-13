const notFound = (req, res) => {
    res.status(404).json({ success: false, message: "API route not found" });
};

// Single place that turns errors into safe JSON responses
// eslint-disable-next-line no-unused-vars
const errorHandler = (error, req, res, next) => {
    let status = error.status || error.statusCode || 500;
    let message = error.message;

    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || {})[0] || "value";
        status = 409;
        message = `That ${field === "sku" ? "SKU" : field} is already in use`;
    } else if (error.name === "ValidationError") {
        status = 400;
    } else if (error.name === "CastError") {
        status = 400;
        message = "Invalid value supplied";
    } else if (error.type === "entity.parse.failed") {
        message = "Request body is not valid JSON";
    }

    if (status >= 500) {
        console.error(error);
        message = "Something went wrong on the server";
    }

    res.status(status).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
