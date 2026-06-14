import { Router } from "express";
import User from "../models/User.js";
import { createOne, deleteOne, getOne, list } from "../controllers/crudController.js";
import { asyncHandler } from "../middleware/error.js";

const router = Router();

router.route("/")
  .get(list(User, ["login", "email", "role"]))
  .post(createOne(User));

router.route("/:id")
  .get(getOne(User))
  .patch(asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id).select("+password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    Object.assign(user, req.body);
    await user.save();
    user.password = undefined;

    res.json({ success: true, item: user });
  }))
  .delete(deleteOne(User));

export default router;
