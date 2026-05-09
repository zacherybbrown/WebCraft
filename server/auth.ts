import { Request, Response, NextFunction } from "express";

export interface UserAccount {
  id: string;
  username: string;
  password: string;
}

export interface SessionUser {
  id: string;
  username: string;
  email?: string;
}

const accounts: UserAccount[] = [
  { id: "1", username: "player", password: "changeme" }
];

export function validateLogin(username: string, password: string) {
  return accounts.find((user) => user.username === username && user.password === password);
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.session?.user) {
    return next();
  }
  res.status(401).json({ error: "Authentication required" });
}

export function getSessionUser(req: Request) {
  return req.session?.user as SessionUser | undefined;
}
