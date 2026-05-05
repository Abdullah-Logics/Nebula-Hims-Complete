// Nebula HIMS — JWT Authentication Middleware

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'nebula_hims_secret';

/**
 * Verifies the Bearer token in Authorization header.
 * Attaches decoded payload to req.user.
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

/**
 * Restricts access to employees only (not patients).
 * Must be used after authMiddleware.
 */
function employeeOnly(req, res, next) {
  if (req.user?.userType !== 'employee') {
    return res.status(403).json({ error: 'Access restricted to hospital staff only.' });
  }
  next();
}

/**
 * Restricts access to specific roles.
 * Usage: roleOnly('Admin', 'Doctor')
 */
function roleOnly(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ error: `Access restricted to: ${roles.join(', ')}.` });
    }
    next();
  };
}

module.exports = { authMiddleware, employeeOnly, roleOnly };
