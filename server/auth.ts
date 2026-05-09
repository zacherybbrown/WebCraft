import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import speakeasy from "speakeasy";

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  twoFAEnabled?: boolean;
  twoFASecret?: string;
}

export interface SessionUser {
  id: string;
  username: string;
  email: string;
}

const accounts: UserAccount[] = [];

export function registerUser(username: string, email: string, password: string) {
  const exists = accounts.find(u => u.email === email);
  if (exists) return null;

  const passwordHash = bcrypt.hashSync(password, 10);

  const user: UserAccount = {
    id: String(accounts.length + 1),
    username,
    email,
    passwordHash,
    twoFAEnabled: false
  };

  accounts.push(user);
  return user;
}

export function validateLogin(email: string, password: string) {
  const user = accounts.find(u => u.email === email);
  if (!user) return null;

  const ok = bcrypt.compareSync(password, user.passwordHash);
  if (!ok) return null;

  return user;
}

export function generate2FA(user: UserAccount) {
  const secret = speakeasy.generateSecret({
    name: `WebCraft (${user.email})`
  });

  user.twoFASecret = secret.base32;
  return secret.otpauth_url;
}

export function verify2FA(user: UserAccount, token: string) {
  if (!user.twoFASecret) return false;

  return speakeasy.totp.verify({
    secret: user.twoFASecret,
    encoding: "base32",
    token
  });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.session?.user) return next();
  res.status(401).json({ error: "Authentication required" });
}

export function getSessionUser(req: Request) {
  return req.session?.user as SessionUser | undefined;
}