import { Router } from "express";
import Blacklist from "../models/Blacklist.js";
import Machine from "../models/Machine.js";
import { createOne, deleteOne, getOne, list, updateOne } from "../controllers/crudController.js";
import { asyncHandler } from "../middleware/error.js";
import { writeAudit } from "../utils/audit.js";

const router = Router();

router.get("/:id/machines", asyncHandler(async (req, res) => {
  const blacklist = await Blacklist.findById(req.params.id);
  if (!blacklist) return res.status(404).json({ success: false, message: "Blacklist not found" });
  const items = await Machine.find().sort("name").limit(blacklist.impactedMachines || 100);
  res.json({ success: true, items, total: items.length });
}));

router.post("/", asyncHandler(async (req, res) => {
  const item = await Blacklist.create(req.body);
  await writeAudit(req, "Creation blacklist", item.patchId, item.reason);
  res.status(201).json({ success: true, item });
}));

router.route("/")
  .get(list(Blacklist, ["patchId", "title", "reason"]));

router.route("/:id")
  .get(getOne(Blacklist))
  .patch(updateOne(Blacklist))
  .delete(deleteOne(Blacklist));

export default router;
