import comment from "../Modals/comment.js";
import mongoose from "mongoose";
import translate from "translate";

// Only allow letters, numbers, space, and basic punctuation
const SAFE_TEXT_REGEX = /^[\p{L}\p{N}\p{M}\s.,!?'"()\-\u2013\u2014:;]*$/u;

// Configure free Google Translate unofficial API
translate.engine = "google";
translate.key = null;

// POST /comment/postcomment
export const postcomment = async (req, res) => {
  try {
    const { userid, videoid, commentbody, usercommented, city } = req.body;

    if (!userid || !videoid || !commentbody) {
      return res.status(400).json({ message: "userid, videoid and commentbody are required" });
    }

    if (!SAFE_TEXT_REGEX.test(commentbody.trim())) {
      return res.status(400).json({ message: "Comment contains disallowed characters." });
    }

    const doc = new comment({
      userid,
      videoid,
      commentbody: commentbody.trim(),
      usercommented,
      city: city || "Unknown",
    });

    await doc.save();
    return res.status(200).json(doc);
  } catch (error) {
    console.error("postcomment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

// GET /comment/:videoid
export const getallcomment = async (req, res) => {
  const { videoid } = req.params;
  try {
    const commentvideo = await comment.find({ videoid }).sort({ createdAt: -1 });
    return res.status(200).json(commentvideo);
  } catch (error) {
    console.error("getallcomment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

// DELETE /comment/deletecomment/:id
export const deletecomment = async (req, res) => {
  const { id: _id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).send("comment unavailable");
  }
  try {
    await comment.findByIdAndDelete(_id);
    return res.status(200).json({ comment: true });
  } catch (error) {
    console.error("deletecomment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

// POST /comment/editcomment/:id
export const editcomment = async (req, res) => {
  const { id: _id } = req.params;
  const { commentbody } = req.body;
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).send("comment unavailable");
  }

  if (!SAFE_TEXT_REGEX.test((commentbody || "").trim())) {
    return res.status(400).json({ message: "Comment contains disallowed characters." });
  }

  try {
    const updatecomment = await comment.findByIdAndUpdate(
      _id,
      { $set: { commentbody: commentbody.trim() } },
      { new: true }
    );
    res.status(200).json(updatecomment);
  } catch (error) {
    console.error("editcomment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

// POST /comment/like/:id
export const likecomment = async (req, res) => {
  const { id } = req.params;
  const { userid } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).send("comment unavailable");
  }
  if (!mongoose.Types.ObjectId.isValid(userid)) {
    return res.status(400).send("invalid user id");
  }

  try {
    const c = await comment.findById(id);
    if (!c) return res.status(404).json({ message: "Comment not found" });

    const liked = new Set((c.likedby || []).map(String));
    const disliked = new Set((c.dislikedby || []).map(String));

    liked.add(String(userid));
    disliked.delete(String(userid));

    c.likedby = Array.from(liked);
    c.dislikedby = Array.from(disliked);
    await c.save();

    return res.status(200).json(c);
  } catch (error) {
    console.error("likecomment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

// POST /comment/dislike/:id
export const dislikecomment = async (req, res) => {
  const { id } = req.params;
  const { userid } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).send("comment unavailable");
  }
  if (!mongoose.Types.ObjectId.isValid(userid)) {
    return res.status(400).send("invalid user id");
  }

  try {
    const c = await comment.findById(id);
    if (!c) return res.status(404).json({ message: "Comment not found" });

    const liked = new Set((c.likedby || []).map(String));
    const disliked = new Set((c.dislikedby || []).map(String));

    disliked.add(String(userid));
    liked.delete(String(userid));

    c.likedby = Array.from(liked);
    c.dislikedby = Array.from(disliked);

    // Auto-delete when 2 dislikes
    if (c.dislikedby.length >= 2) {
      await c.deleteOne();
      return res.status(200).json({ deleted: true, id });
    }

    await c.save();
    return res.status(200).json({ deleted: false, comment: c });
  } catch (error) {
    console.error("dislikecomment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

// POST /comment/translate
export const translatecomment = async (req, res) => {
  try {
    const { text, targetLang } = req.body;
    if (!text || !targetLang) {
      return res.status(400).json({ error: "Missing text or targetLang" });
    }

    const translatedText = await translate(text, { to: targetLang });
    res.status(200).json({ translatedText });
  } catch (error) {
    console.error("Translation error:", error);
    res.status(500).json({ error: "Translation failed" });
  }
};
