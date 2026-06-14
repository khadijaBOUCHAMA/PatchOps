import { Router } from "express";
import Execution from "../models/Execution.js";
import Machine from "../models/Machine.js";
import Notification from "../models/Notification.js";
import { createOne, deleteOne, getOne, list, updateOne } from "../controllers/crudController.js";
import { asyncHandler } from "../middleware/error.js";
import { actorFromReq, writeAudit } from "../utils/audit.js";

const router = Router();

router.get("/stats", asyncHandler(async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [todayCount, byStatus, recent] = await Promise.all([
    Execution.countDocuments({ startedAt: { $gte: today } }),
    Execution.aggregate([{ $group: { _id: "$status", value: { $sum: 1 } } }]),
    Execution.find().sort("-startedAt").limit(5)
  ]);

  res.json({ success: true, today: todayCount, byStatus, recent });
}));

router.post("/scan", asyncHandler(async (req, res) => {
  const machines = await Machine.find(req.body?.target && req.body.target !== "Tout le parc"
    ? { name: req.body.target }
    : {});

  const now = new Date();
  const scanned = await Promise.all(machines.map(async (machine) => {
    const seed = machine.name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const score = 45 + (seed % 56);
    machine.complianceScore = score;
    machine.complianceStatus = score >= 80 ? "Conforme" : score >= 60 ? "En attente" : "Non conforme";
    machine.lastScanAt = now;
    await machine.save();
    return `${machine.name}: ${machine.complianceStatus} (${score}%)`;
  }));

  const failed = scanned.filter((line) => line.includes("Non conforme")).length;
  const execution = await Execution.create({
    executionId: Date.now().toString().slice(-8),
    playbook: req.body?.playbook || "scan_inventory.yml",
    target: req.body?.target || "Tout le parc",
    type: "Scan",
    status: failed ? "Echec" : "Succes",
    launchedBy: actorFromReq(req),
    startedAt: now,
    duration: `00:00:${String(Math.max(scanned.length * 3, 1)).padStart(2, "0")}`,
    log: scanned.length ? scanned.join("\n") : "Aucune machine a scanner."
  });

  await Notification.create({
    title: "Scan inventaire termine",
    message: `${scanned.length} machine(s) scannee(s), ${failed} non conforme(s).`,
    level: failed ? "warning" : "success",
    targetRole: "Tous"
  });
  await writeAudit(req, "Execution scan", execution.executionId, execution.log);

  res.status(201).json({ success: true, item: execution, scanned: machines.length });
}));

router.route("/")
  .get(list(Execution, ["executionId", "playbook", "target", "launchedBy"]))
  .post(createOne(Execution));

router.route("/:id")
  .get(getOne(Execution))
  .patch(updateOne(Execution))
  .delete(deleteOne(Execution));

export default router;
