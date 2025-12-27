// server/Modals/download.js
import mongoose from "mongoose";

const downloadSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    videoId: { type: mongoose.Schema.Types.ObjectId, ref: "videofiles", required: true },
    filename: { type: String },   // saved filename in downloads folder
    filepath: { type: String },   // relative path, e.g. "downloads/<userId>/<filename>"
    downloadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("download", downloadSchema);
