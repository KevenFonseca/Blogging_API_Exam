const { text } = require("express");

// Simple reading time: average 200 word per minute - return minutes (ceiled)
module.exports = function readingTime(text) {
    if (!text) return 0;
    const words = text.trim().split('/\s+/').length
    const minutes = Math.max(1, Math.ceil(words / 200))
    return minutes
}