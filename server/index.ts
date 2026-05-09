import express from "express";
import session from "express-session";
import path from "node:path";
import helmet from "helmet";
import compression from "compression";
import { Issuer } from "openid-client";
import { upload } from "./game-store.js";
import { listUploadedVersions, safeVersionName } from "./game-store.js";
import { validateLogin, requireAuth, getSessionUser } from "./auth.js";

const app = express();
const port = Number(process.env.PORT || 3000);
const redirectUri = process.env.MICROSOFT_REDIRECT_URI || `http://localhost:${port}/auth/microsoft/callback`;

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

async function bootstrap() {
  const microsoftIssuer = await Issuer.discover("https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration");
  const microsoftClient = new microsoftIssuer.Client({
    client_id: process.env.MICROSOFT_CLIENT_ID || "",
    client_secret: process.env.MICROSOFT_CLIENT_SECRET || "",
    redirect_uris: [redirectUri],
    response_types: ["code"]
  });

  app.get("/auth/microsoft", (_req, res) => {
    const authorizationUrl = microsoftClient.authorizationUrl({
      scope: "openid profile email",
      response_mode: "query"
    });
    res.redirect(authorizationUrl);
  });

  app.get("/auth/microsoft/callback", async (req, res) => {
    try {
      const params = microsoftClient.callbackParams(req);
      const tokenSet = await microsoftClient.callback(redirectUri, params, { response_type: "code" });
      const claims = tokenSet.claims();
      req.session.user = {
        id: String(claims.oid || claims.sub || "ms-user"),
        username: String(claims.name || claims.preferred_username || claims.email || "Microsoft User"),
        email: String(claims.email || claims.preferred_username || "")
      };
      res.redirect("/");
    } catch (error) {
      console.error(error);
      res.status(500).send("Microsoft login failed.");
    }
  });

  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = validateLogin(String(username || ""), String(password || ""));
    if (!user) {
      return res.status(401).json({ success: false, error: "Invalid credentials" });
    }
    req.session.user = { id: user.id, username: user.username };
    res.json({ success: true, user: req.session.user });
  });

  app.post("/api/logout", requireAuth, (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ success: false, error: "Unable to log out" });
      }
      res.json({ success: true });
    });
  });

  app.post("/api/upload", requireAuth, upload.array("files"), (req, res) => {
    const version = safeVersionName(String(req.body.version || "unknown_version"));
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ success: false, error: "No files received" });
    }
    res.json({ success: true, version, uploaded: files.length });
  });

  app.get("/api/versions", requireAuth, (_req, res) => {
    res.json({ versions: listUploadedVersions() });
  });

  app.get("/api/profile", requireAuth, (req, res) => {
    res.json({ user: getSessionUser(req) });
  });

  app.get("/api/play/:version", requireAuth, (req, res) => {
    const version = safeVersionName(req.params.version);
    res.json({ version, path: `/uploads/${version}` });
  });

  app.use(express.static(path.resolve("public")));

  app.get("/", (_req, res) => {
    res.sendFile(path.resolve("public/index.html"));
  });

  app.listen(port, () => {
    console.log(`WebCraft server listening on http://localhost:${port}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
