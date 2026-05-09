# WebCraft Compatibility Layer

A starter project for a Java/OpenGL-to-WebGL compatibility layer and a secured web frontend to upload and run a local Minecraft version in the browser.

## What is included

- `server/` - Express backend with login, upload, and version listing
- `public/` - frontend pages and compatibility stubs for Java and OpenGL
- `server/compat/` - initial compatibility layer skeleton
- optimized middleware with `helmet` and `compression`

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in the browser.

## Microsoft login setup

To use real Microsoft authentication, create an Azure app registration and configure the following environment variables:

- `MICROSOFT_CLIENT_ID`
- `MICROSOFT_CLIENT_SECRET`
- `MICROSOFT_REDIRECT_URI` (defaults to `http://localhost:3000/auth/microsoft/callback`)
- `SESSION_SECRET`

If not set, the existing fallback local login remains available.

## Notes

- This is a scaffold and compatibility starting point, not a full Minecraft web port.
- Use the folder upload form on the page to upload a local version folder using `webkitdirectory`.
- After upload, the version is stored under `uploads/` and can be used by the web runtime.
