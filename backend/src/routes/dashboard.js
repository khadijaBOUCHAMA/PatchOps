import { Router } from "express";
import { Approval, AuditLog, Execution, Machine, Patch } from "../models/index.js";
import { asyncHandler } from "../middleware/error.js";

const router = Router();

router.get("/", asyncHandler(async (_req, res) => {
  const [
    totalMachines,
    machineStatus,
    machinesByOs,
    patchesBySeverity,
    patchStatus,
    recentExecutions,
    recentActivity,
    pendingApprovals
  ] = await Promise.all([
    Machine.countDocuments(),
    Machine.aggregate([{ $group: { _id: "$complianceStatus", value: { $sum: 1 } } }]),
    Machine.aggregate([{ $group: { _id: "$osFamily", value: { $sum: 1 } } }]),
    Patch.aggregate([{ $group: { _id: "$severity", value: { $sum: 1 } } }]),
    Patch.aggregate([{ $group: { _id: "$status", value: { $sum: 1 } } }]),
    Execution.find().sort("-startedAt").limit(5),
    AuditLog.find().sort("-createdAt").limit(5),
    Approval.countDocuments({ status: "En attente" })
  ]);

  const compliant = machineStatus.find((item) => item._id === "Conforme")?.value || 0;
  const globalScore = totalMachines ? Math.round((compliant / totalMachines) * 100) : 0;

  res.json({
    success: true,
    kpis: { totalMachines, globalScore, pendingApprovals },
    machineStatus,
    machinesByOs,
    patchesBySeverity,
    patchStatus,
    recentExecutions,
    recentActivity
  });
}));

export default router;
