// Injects a fixed user (the seeded admin, id=1) into every request
// so all controllers work without login
function injectUser(req, res, next) {
  req.user = { id: 1, name: 'User', role: 'user' };
  next();
}
module.exports = { injectUser };
