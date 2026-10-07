/**
 * Single public shape for a user. Always exposes both `id` and `_id` so the
 * client never loses `id` after a profile refresh, and never leaks the hash.
 */
const serializeUser = (user) => ({
  id: user._id,
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt
});

module.exports = serializeUser;
