# Image Storage (`storage/uploads`)

Uploaded admin images (Site Images, Hero Slides, Gallery, Shop Products, Yagya Services) are stored here via `server/storage.ts`:

1. **Local Disk**: Saved to `storage/uploads/` and `public/uploads/`.
2. **Database (`dev.db`)**: Saved in the `UploadedImage` table so uploads survive local file cleanup.
3. **GitHub Auto-Sync (Recommended for Render / Cloud Hosting)**:
   Set `GITHUB_TOKEN` (a GitHub Personal Access Token with `repo` / `contents:write` permission) in your hosting environment variables (for example, Render Dashboard → Environment).
   Every image uploaded in `/admin` will automatically be committed into `storage/uploads/` on GitHub (`sakshamvish4321-png/naman-vedic-astro`), and automatically fetched back if the container filesystem restarts.
