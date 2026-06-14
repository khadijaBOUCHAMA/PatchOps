import { Router } from "express";
import Notification from "../models/Notification.js";
import { createOne, deleteOne, getOne, list, updateOne } from "../controllers/crudController.js";
import { asyncHandler } from "../middleware/error.js";
import { writeAudit } from "../utils/audit.js";

const router = Router();

router.route("/")
  .get(list(Notification, ["title", "message", "level"]))
  .post(asyncHandler(async (req, res) => {
    const item = await Notification.create(req.body);
    await writeAudit(req, "Creation notification", item.title, `Cible: ${item.targetRole}`);
    res.status(201).json({ success: true, item });
  }));

router.route("/:id")
  .get(getOne(Notification))
  .patch(updateOne(Notification))
  .delete(deleteOne(Notification));

export default router;
