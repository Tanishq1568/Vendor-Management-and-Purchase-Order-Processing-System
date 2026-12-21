import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  createUser,
  findUserByEmail,
  findUserByValidResetToken,
  findUserWithPasswordById,
  sanitizeUser,
  saveResetToken,
  updateUserPassword,
  updateUserProfile,
} from '../models/userModel.js';

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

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

    const existingUser = await findUserByEmail(email.trim());
    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const allowedRoles = ['employee', 'manager', 'procurement'];
    const safeRole = allowedRoles.includes(role) ? role : 'employee';

    const user = await createUser({
      name: name.trim(),
      email: email.trim(),
      passwordHash,
      role: safeRole,
    });

    return res.status(201).json({
      message: 'Account created successfully.',
      token: signToken(user),
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Server error during registration.' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required.' });
    }

    const user = await findUserByEmail(email.trim());
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    return res.status(200).json({
      message: 'Signed in successfully.',
      token: signToken(user),
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Server error during login.' });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email?.trim()) {
      return res.status(400).json({ message: 'Email address is required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await findUserByEmail(normalizedEmail);

    let devResetToken;

    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

      await saveResetToken(user.id, tokenHash, expiresAt);

      if (process.env.NODE_ENV !== 'production') {
        devResetToken = rawToken;
        console.log(`Password reset token for ${normalizedEmail}: ${rawToken}`);
      }
    }

    return res.status(200).json({
      message: `If an account exists for ${normalizedEmail}, a password reset link has been sent.`,
      ...(devResetToken ? { resetToken: devResetToken } : {}),
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while processing password reset.' });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token?.trim() || !newPassword) {
      return res
        .status(400)
        .json({ message: 'Reset token and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: 'New password must be at least 6 characters.' });
    }

    const tokenHash = hashToken(token.trim());
    const user = await findUserByValidResetToken(tokenHash);

    if (!user) {
      return res
        .status(400)
        .json({ message: 'Invalid or expired reset token.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await updateUserPassword(user.id, passwordHash);

    return res.status(200).json({
      message: 'Password reset successful. You can now sign in.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while resetting password.' });
  }
};

export const getMe = async (req, res) =>
  res.status(200).json({ user: sanitizeUser(req.user) });

export const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: 'Full name is required.' });
    }

    const updated = await updateUserProfile(req.user.id, name.trim());
    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: sanitizeUser(updated),
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while updating profile.' });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: 'Current password and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: 'New password must be at least 6 characters.' });
    }

    const user = await findUserWithPasswordById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: 'Current password is incorrect.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await updateUserPassword(req.user.id, passwordHash);

    return res.status(200).json({ message: 'Password updated successfully.' });
  } catch (error) {
    console.error('Change password error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while updating password.' });
  }
};
