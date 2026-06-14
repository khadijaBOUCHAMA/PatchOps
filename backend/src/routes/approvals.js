import { Router } from "express";
import Approval from "../models/Approval.js";
import Machine from "../models/Machine.js";
import Notification from "../models/Notification.js";
import { createOne, deleteOne, getOne, list, updateOne } from "../controllers/crudController.js";
import { asyncHandler } from "../middleware/error.js";
import { actorFromReq, writeAudit } from "../utils/audit.js";

const router = Router();

router.get("/stats", asyncHandler(async (_req, res) => {
  const byStatus = await Approval.aggregate([{ $group: { _id: "$status", value: { $sum: 1 } } }]);
  res.json({ success: true, byStatus });
}));

router.patch("/:id/decision", asyncHandler(async (req, res) => {
  const { status, reviewedBy, scheduledFor } = req.body;
  const item = await Approval.findByIdAndUpdate(
    req.params.id,
    { status, reviewedBy, scheduledFor, reviewedAt: new Date() },
    { new: true, runValidators: true }
  );
  if (!item) return res.status(404).json({ success: false, message: "Approval not found" });
  await Notification.create({
    title: `Approbation ${status}`,
    message: `${item.patchId} - ${item.title}`,
    level: status === "Approuve" ? "success" : status === "Refuse" ? "error" : "warning",
    targetRole: "Tous"
  });
  await writeAudit(req, "Decision approbation", item.patchId, `${actorFromReq(req)} a defini le statut ${status}`);
  res.json({ success: true, item });
}));

router.get("/:id/machines", asyncHandler(async (req, res) => {
  const approval = await Approval.findById(req.params.id);
  if (!approval) return res.status(404).json({ success: false, message: "Approval not found" });
  const items = await Machine.find().sort("-complianceScore").limit(approval.affectedMachines || 100);
  res.json({ success: true, items, total: items.length });
}));

router.route("/")
  .get(list(Approval, ["patchId", "title", "product"]))
  .post(createOne(Approval));

router.route("/:id")
  .get(getOne(Approval))
  .patch(updateOne(Approval))
  .delete(deleteOne(Approval));

export default router;
