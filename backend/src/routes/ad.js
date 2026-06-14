import { Router } from "express";
import AdConnection from "../models/AdConnection.js";
import Machine from "../models/Machine.js";
import Notification from "../models/Notification.js";
import { asyncHandler } from "../middleware/error.js";
import { writeAudit } from "../utils/audit.js";

const router = Router();

router.get("/", asyncHandler(async (_req, res) => {
  const item = await AdConnection.findOne().sort("-updatedAt");
  res.json({ success: true, item });
}));

router.post("/sync", asyncHandler(async (req, res) => {
  const [computers, ous] = await Promise.all([
    Machine.countDocuments(),
    Machine.aggregate([{ $group: { _id: "$department", machines: { $sum: 1 } } }, { $sort: { machines: -1 } }])
  ]);
  const item = await AdConnection.findOneAndUpdate(
    {},
    {
      status: "Connecte",
      lastSyncAt: new Date(),
      computers,
      syncedOus: ous.length,
      ous: ous.map((ou) => ({ name: ou._id || "Non classe", machines: ou.machines }))
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  await Notification.create({
    title: "Synchronisation AD terminee",
    message: `${computers} ordinateur(s), ${ous.length} OU synchronisee(s).`,
    level: "success",
    targetRole: "Tous"
  });
  await writeAudit(req, "Synchronisation AD", "Active Directory", `${computers} ordinateur(s) synchronise(s)`);
  res.json({ success: true, item });
}));

router.patch("/", asyncHandler(async (req, res) => {
  const item = await AdConnection.findOneAndUpdate({}, req.body, {
    new: true,
    upsert: true,
    setDefaultsOnInsert: true,
    runValidators: true
  });
  res.json({ success: true, item });
}));

export default router;
