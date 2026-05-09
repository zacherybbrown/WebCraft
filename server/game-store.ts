import fs from "node:fs";
import path from "node:path";
import multer from "multer";

const UPLOAD_ROOT = path.resolve("uploads");
fs.mkdirSync(UPLOAD_ROOT, { recursive: true });

export const uploadStorage = multer.diskStorage({
  destination(req, file, cb) {
    const version = String(req.body.version || "unknown").replace(/[^a-zA-Z0-9_-]/g, "_");
    const relativeDir = path.dirname(file.originalname).replace(/\\/g, "/");
    const dest = path.join(UPLOAD_ROOT, version, relativeDir);
    fs.mkdirSync(dest, { recursive: true });
    cb(null, dest);
  },
  filename(_req, file, cb) {
    cb(null, path.basename(file.originalname));
  }
});

export const upload = multer({ storage: uploadStorage, limits: { fileSize: 1024 * 1024 * 20 } });

export function listUploadedVersions() {
  return fs.readdirSync(UPLOAD_ROOT, { withFileTypes: true })
    .filter((item) => item.isDirectory())
    .map((item) => item.name);
}

export function versionFolderPath(version: string) {
  return path.join(UPLOAD_ROOT, version);
}

export function safeVersionName(version: string) {
  return version.replace(/[^a-zA-Z0-9_-]/g, "_");
}
