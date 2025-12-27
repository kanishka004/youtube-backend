import mongoose from "mongoose";

const commentschema = mongoose.Schema(
  {
    userid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    videoid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "videofiles",
      required: true,
    },
    commentbody: { type: String, required: true },
    usercommented: { type: String },

    // Store detected city for each comment
    city: { type: String, default: "Unknown" },

    // Track likes / dislikes
    likedby: [{ type: mongoose.Schema.Types.ObjectId, ref: "user", default: [] }],
    dislikedby: [{ type: mongoose.Schema.Types.ObjectId, ref: "user", default: [] }],

    commentedon: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("comment", commentschema);
