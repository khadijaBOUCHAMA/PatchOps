import { Router } from "express";
import { AuditLog, Execution, Machine, Patch } from "../models/index.js";
import { asyncHandler } from "../middleware/error.js";
import { writeAudit } from "../utils/audit.js";

const router = Router();

router.get("/compliance", asyncHandler(async (req, res) => {
  const [total, statuses, byOs] = await Promise.all([
    Machine.countDocuments(),
    Machine.aggregate([{ $group: { _id: "$complianceStatus", value: { $sum: 1 }, avgScore: { $avg: "$complianceScore" } } }]),
    Machine.aggregate([{ $group: { _id: "$osFamily", value: { $sum: 1 }, avgScore: { $avg: "$complianceScore" } } }])
  ]);

  await writeAudit(req, "Generation rapport", "Rapport conformite", `${total} machine(s)`);
  res.json({ success: true, type: "compliance", generatedAt: new Date(), total, statuses, byOs });
}));

router.get("/patches", asyncHandler(async (req, res) => {
  const [total, byStatus, bySeverity] = await Promise.all([
    Patch.countDocuments(),
    Patch.aggregate([{ $group: { _id: "$status", value: { $sum: 1 } } }]),
    Patch.aggregate([{ $group: { _id: "$severity", value: { $sum: 1 } } }])
  ]);

  await writeAudit(req, "Generation rapport", "Rapport patches", `${total} patch(es)`);
  res.json({ success: true, type: "patches", generatedAt: new Date(), total, byStatus, bySeverity });
}));

router.get("/executions", asyncHandler(async (req, res) => {
  const [total, byStatus, byType] = await Promise.all([
    Execution.countDocuments(),
    Execution.aggregate([{ $group: { _id: "$status", value: { $sum: 1 } } }]),
    Execution.aggregate([{ $group: { _id: "$type", value: { $sum: 1 } } }])
  ]);

  await writeAudit(req, "Generation rapport", "Rapport securite", `${total} execution(s)`);
  res.json({ success: true, type: "security", generatedAt: new Date(), total, byStatus, byType });
}));

router.get("/audit", asyncHandler(async (req, res) => {
  const [total, byAction, recent] = await Promise.all([
    AuditLog.countDocuments(),
    AuditLog.aggregate([{ $group: { _id: "$action", value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
    AuditLog.find().sort("-createdAt").limit(50)
  ]);

  await writeAudit(req, "Generation rapport", "Rapport audit", `${total} log(s)`);
  res.json({ success: true, type: "audit", generatedAt: new Date(), total, byAction, recent });
}));

export default router;
