// server/routes/download.js
import express from "express";
import path from "path";
import fs from "fs";
import Video from "../Modals/video.js";
import Download from "../Modals/download.js";

const router = express.Router();

/*
 POST /download/:videoId?userId=<id>
 - Copies the original video file into downloads/<userId>/ folder
 - Creates a Download document with filepath (relative)
 - Returns { success: true, download, url } where url is the public path to the saved file
*/
router.post("/:videoId", async (req, res) => {
  try {
    const { videoId } = req.params;
    // Accept userId from query or body (your current quick approach)
    const userId = req.query.userId || req.body.userId;
    if (!userId) return res.status(400).json({ message: "userId required" });

    const video = await Video.findById(videoId);
    if (!video) return res.status(404).json({ message: "Video not found" });

    // --- resolve source path from your video model fields
    let storedPath = video.filepath || video.filePath || video.file || video.filename || "";
    if (!storedPath) {
      return res.status(400).json({ message: "video filepath missing in DB" });
    }
    // remove any leading slash
    if (storedPath.startsWith("/")) storedPath = storedPath.slice(1);
    // absolute path on server
    const absSource = path.resolve(process.cwd(), storedPath);

    if (!fs.existsSync(absSource)) {
      return res.status(404).json({ message: "Source file missing on server" });
    }

    // --- prepare destination directory: downloads/<userId>/
    const downloadsRoot = path.resolve(process.cwd(), "downloads");
    const userDir = path.join(downloadsRoot, String(userId));
    await fs.promises.mkdir(userDir, { recursive: true });

    const base = path.basename(absSource);
    // make unique filename to avoid collisions: videoId-timestamp-basename
    const destFilename = `${videoId}-${Date.now()}-${base}`;
    const absDest = path.join(userDir, destFilename);

    // Copy file (use promises API)
    await fs.promises.copyFile(absSource, absDest);

    // Save relative path for serving: "downloads/<userId>/<destFilename>"
    const relPath = path.join("downloads", String(userId), destFilename).split(path.sep).join("/");

    const downloadDoc = await Download.create({
      userId,
      videoId,
      filename: destFilename,
      filepath: relPath,
    });

    // Return public URL so frontend can download/play immediately if desired
    // Note: index.js will serve /downloads as static (see step 3)
    const publicUrl = `/${relPath}`;

    return res.json({ success: true, download: downloadDoc, url: publicUrl });
  } catch (err) {
    console.error("download route error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/*
 GET /download/user/:userId
 - Returns list of downloads for that user, populated with video info
*/
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const items = await Download.find({ userId }).populate("videoId").sort({ downloadedAt: -1 });
    return res.json(items);
  } catch (err) {
    console.error("get user downloads error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
