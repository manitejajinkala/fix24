import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { inMemoryDB, isMongoConnected } from '../services/dataStore.js';

const JWT_SECRET = process.env.JWT_SECRET || 'civic_fix_24h_secret_key_2026';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (isMongoConnected()) {
      req.user = await User.findById(decoded.id).select('-password');
    } else {
      req.user = inMemoryDB.users.find(u => String(u._id) === String(decoded.id));
    }

    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token invalid or expired', error: error.message });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `User role '${req.user?.role}' is not authorized to access this route`
      });
    }
    next();
  };
};

export const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};
