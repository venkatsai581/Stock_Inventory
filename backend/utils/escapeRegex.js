// User search text must never be interpreted as a regular expression
module.exports = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
