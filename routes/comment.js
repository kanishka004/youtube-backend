import express from "express";
import {
  deletecomment,
  getallcomment,
  postcomment,
  editcomment,
  likecomment,
  dislikecomment,
  translatecomment,
} from "../controllers/comment.js";

const routes = express.Router();

routes.post("/translate", translatecomment);
routes.post("/like/:id", likecomment);
routes.post("/dislike/:id", dislikecomment);

routes.get("/:videoid", getallcomment);
routes.post("/postcomment", postcomment);
routes.delete("/deletecomment/:id", deletecomment);
routes.post("/editcomment/:id", editcomment);

export default routes;
