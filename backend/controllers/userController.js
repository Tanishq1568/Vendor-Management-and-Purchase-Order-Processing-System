import bcrypt from 'bcryptjs';
import {
  createUser,
  deleteUserById,
  findUserByEmail,
  listUsers,
  sanitizeUser,
} from '../models/userModel.js';

const ALLOWED_ROLES = ['admin', 'employee', 'manager', 'procurement'];

export const getUsers = async (req, res) => {
  try {
    const users = await listUsers();
    return res.status(200).json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({ message: 'Server error while fetching users.' });
  }
};

export const createNewUser = async (req, res) => {
  try {
    const { name, email, password, role = 'employee' } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res
        .status(400)
        .json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters.' });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        message: `Invalid role. Allowed roles: ${ALLOWED_ROLES.join(', ')}.`,
      });
    }

    const existingUser = await findUserByEmail(email.trim());
    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({
      name: name.trim(),
      email: email.trim(),
      passwordHash,
      role,
    });

    return res.status(201).json({
      message: 'User created successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error('Create user error:', error);
    return res.status(500).json({ message: 'Server error while creating user.' });
  }
};

export const removeUser = async (req, res) => {
  try {
    const targetId = Number(req.params.id);
    if (!Number.isInteger(targetId)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }

    if (targetId === req.user.id) {
      return res
        .status(400)
        .json({ message: 'You cannot delete your own active account.' });
    }

    const deleted = await deleteUserById(targetId);
    if (!deleted) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({ message: 'User deleted successfully.' });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({ message: 'Server error while deleting user.' });
  }
};
