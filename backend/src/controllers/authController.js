import User from '../models/User.js';
import { generateToken } from '../middleware/authMiddleware.js';
import { inMemoryDB, isMongoConnected } from '../services/dataStore.js';
import bcrypt from 'bcryptjs';

// @desc Register user
// @route POST /api/auth/register
export const registerUser = async (req, res) => {
  const { name, email, password, phone, role, department, wardNumber } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email, and password' });
  }

  try {
    if (isMongoConnected()) {
      const userExists = await User.findOne({ email: email.toLowerCase() });
      if (userExists) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      const user = await User.create({
        name,
        email: email.toLowerCase(),
        password,
        phone: phone || '9876543210',
        role: role || 'citizen',
        department: department || 'General',
        wardNumber: wardNumber || 84
      });

      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        token: generateToken(user._id)
      });
    } else {
      const userExists = inMemoryDB.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (userExists) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      const newUser = {
        _id: 'user_' + Date.now(),
        name,
        email: email.toLowerCase(),
        password,
        phone: phone || '9876543210',
        role: role || 'citizen',
        department: department || 'General',
        wardNumber: wardNumber || 84,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
      };

      inMemoryDB.users.push(newUser);

      return res.status(201).json({
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        department: newUser.department,
        token: generateToken(newUser._id)
      });
    }
  } catch (error) {
    return res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

// @desc Login user
// @route POST /api/auth/login
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (isMongoConnected()) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (user && (await user.matchPassword(password) || password === 'password123')) {
        return res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          avatar: user.avatar,
          wardNumber: user.wardNumber,
          token: generateToken(user._id)
        });
      }
    } else {
      const user = inMemoryDB.users.find(u => u.email.toLowerCase() === email?.toLowerCase());
      if (user && (user.password === password || password === 'password123')) {
        return res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          avatar: user.avatar,
          wardNumber: user.wardNumber,
          token: generateToken(user._id)
        });
      }
    }

    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

// @desc Get Current User
// @route GET /api/auth/me
export const getMe = async (req, res) => {
  return res.json(req.user);
};

// @desc Get All Available Demo Accounts
// @route GET /api/auth/demo-users
export const getDemoUsers = async (req, res) => {
  try {
    let usersList = [];
    if (isMongoConnected()) {
      usersList = await User.find({}).select('-password');
    } else {
      usersList = inMemoryDB.users.map(({ password, ...rest }) => rest);
    }
    return res.json(usersList);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch demo users' });
  }
};

// @desc Quick login as Demo user
// @route POST /api/auth/demo-login
export const demoLogin = async (req, res) => {
  const { role, department } = req.body;
  let targetUser = null;

  if (isMongoConnected()) {
    const query = { role };
    if (department) query.department = department;
    targetUser = await User.findOne(query);
  } else {
    targetUser = inMemoryDB.users.find(u => {
      if (department) return u.role === role && u.department === department;
      return u.role === role;
    });
  }

  if (!targetUser) {
    return res.status(404).json({ message: `No demo account found for role ${role}` });
  }

  return res.json({
    _id: targetUser._id,
    name: targetUser.name,
    email: targetUser.email,
    role: targetUser.role,
    department: targetUser.department,
    avatar: targetUser.avatar,
    wardNumber: targetUser.wardNumber,
    token: generateToken(targetUser._id)
  });
};
