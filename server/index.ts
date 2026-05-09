import express from "express";
import session from "express-session";
import path from "node:path";
import helmet from "helmet";
import compression from "compression";

import {
  registerUser,
  validateLogin,
  requireAuth,
  getSessionUser,
  generate2FA,
  verify2FA
} from "./auth.js";

import { upload } from "./game-store.js";
import { listUploadedVersions, safeVersionName } from "./game-store.js";

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || "webcraft-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 1000 * 60 * 60 }
}));

/* ---------------- AUTH ---------------- */

// REGISTER
app.post("/api/register", (req, res) => {
  const { username, email, password } = req.body;

  const user = registerUser(username, email, password);
  if (!user) {
    return res.status(400).json({ error: "Email already exists" });
  }

  res.json({ success: true });
});

// LOGIN (step 1)
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  const user = validateLogin(email, password);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // if 2FA enabled → require second step
  if (user.twoFAEnabled) {
    return res.json({
      success: true,
      requires2FA: true,
      userId: user.id
    });
  }

  req.session.user = {
    id: user.id,
    username: user.username,
    email: user.email
  };

  res.json({ success: true });
});

// LOGIN (step 2 - 2FA)
app.post("/api/login/2fa", (req, res) => {
  const { userId, token } = req.body;

  const user = (await import("./auth.js")).accounts?.find?.(u => u.id === userId);
  if (!user) return res.status(401).json({ error: "Invalid user" });

  if (!verify2FA(user, token)) {
    return res.status(401).json({ error: "Invalid 2FA code" });
  }

  req.session.user = {
    id: user.id,
    username: user.username,
    email: user.email
  };

  res.json({ success: true });
});

// ENABLE 2FA
app.post("/api/2fa/setup", requireAuth, (req, res) => {
  const user = getSessionUser(req);

  const fullUser = (await import("./auth.js")).accounts?.find?.(u => u.id === user?.id);
  if (!fullUser) return res.status(401).json({ error: "User not found" });

  const url = generate2FA(fullUser);

  res.json({ otpauth_url: url });
});

/* ---------------- OTHER ROUTES ---------------- */

app.post("/api/logout", requireAuth, (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

app.post("/api/upload", requireAuth, upload.array("files"), (req, res) => {
  const version = safeVersionName(String(req.body.version || "unknown"));
  const files = req.files as Express.Multer.File[];

  res.json({ success: true, version, uploaded: files.length });
});

app.get("/api/versions", requireAuth, (_req, res) => {
  res.json({ versions: listUploadedVersions() });
});

app.get("/api/profile", requireAuth, (req, res) => {
  res.json({ user: getSessionUser(req) });
});

app.use(express.static(path.resolve("public")));

app.listen(port, () => {
  console.log(`WebCraft running on http://localhost:${port}`);
});