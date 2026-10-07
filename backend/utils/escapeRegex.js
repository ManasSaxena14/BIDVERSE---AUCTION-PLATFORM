/** Escapes user input so it can be embedded safely in a RegExp / $regex. */
const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = escapeRegex;
