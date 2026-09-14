const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

// Derives the authenticated user's identity from the JWT only.
// Never trust a userId/email supplied by the client (body, query, params).
async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Not authorized, no token provided", 401);
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      throw new AppError("Not authorized, invalid or expired token", 401);
    }

    req.userId = decoded.id;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = protect;
