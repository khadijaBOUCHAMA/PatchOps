import { Router } from "express";
import Patch from "../models/Patch.js";
import { createOne, deleteOne, getOne, list, updateOne } from "../controllers/crudController.js";
import { asyncHandler } from "../middleware/error.js";

const router = Router();

router.get("/stats", asyncHandler(async (_req, res) => {
  const [bySeverity, byStatus] = await Promise.all([
    Patch.aggregate([{ $group: { _id: "$severity", value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
    Patch.aggregate([{ $group: { _id: "$status", value: { $sum: 1 } } }, { $sort: { value: -1 } }])
  ]);
  res.json({ success: true, bySeverity, byStatus });
}));

router.route("/")
  .get(list(Patch, ["patchId", "title", "product"]))
  .post(createOne(Patch));

router.route("/:id")
  .get(getOne(Patch))
  .patch(updateOne(Patch))
  .delete(deleteOne(Patch));

export default router;
