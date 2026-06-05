const sendError = (res, status, message, details = null) => {
    const payload = { error: { message } };
    if (details) {
        payload.error.details = details;
    }
    return res.status(status).json(payload);
};

const sendSuccess = (res, status, data) => {
    return res.status(status).json(data);
};

module.exports = {
    sendError,
    sendSuccess,
};
