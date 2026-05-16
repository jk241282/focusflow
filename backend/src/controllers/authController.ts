import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback-secret', {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  } as jwt.SignOptions);
};

const sendTokenResponse = (res: Response, user: any, statusCode: number) => {
  const token = generateToken(user._id);
  const cookieExpire = parseInt(process.env.COOKIE_EXPIRE || '7') * 24 * 60 * 60 * 1000;

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: cookieExpire,
  });

  res.status(statusCode).json({ user, token });
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('该邮箱已被注册', 400);
    }

    const user = await User.create({ name, email, passwordHash: password });
    sendTokenResponse(res, user, 201);
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError('邮箱或密码错误', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError('邮箱或密码错误', 401);
    }

    sendTokenResponse(res, user, 200);
  } catch (err) {
    next(err);
  }
};

export const logout = async (_req: Request, res: Response) => {
  res.cookie('token', '', { httpOnly: true, maxAge: 0 });
  res.json({ message: '已退出登录' });
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user!._id);
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user!._id,
      { name, avatar },
      { new: true, runValidators: true }
    );
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { settings } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user!._id,
      { settings },
      { new: true, runValidators: true }
    );
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user!._id);

    if (!user) throw new AppError('用户不存在', 404);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) throw new AppError('当前密码错误', 400);

    user.passwordHash = newPassword;
    await user.save();

    sendTokenResponse(res, user, 200);
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (_req: Request, res: Response) => {
  // simplified: in production, send email with reset link
  res.json({ message: '如果该邮箱已注册，重置链接将发送到您的邮箱' });
};

export const resetPassword = async (_req: Request, res: Response) => {
  res.json({ message: '密码重置功能需要配置邮件服务' });
};
