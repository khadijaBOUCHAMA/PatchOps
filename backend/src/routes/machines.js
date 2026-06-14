import { Router } from "express";
import Machine from "../models/Machine.js";
import { createOne, deleteOne, getOne, list, updateOne } from "../controllers/crudController.js";
import { asyncHandler } from "../middleware/error.js";
import { writeAudit } from "../utils/audit.js";

const router = Router();

router.get("/stats", asyncHandler(async (_req, res) => {
  const [total, os, departments, statuses] = await Promise.all([
    Machine.countDocuments(),
    Machine.aggregate([{ $group: { _id: "$osFamily", value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
    Machine.aggregate([{ $group: { _id: "$department", value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
    Machine.aggregate([{ $group: { _id: "$complianceStatus", value: { $sum: 1 } } }])
  ]);

  res.json({ success: true, total, os, departments, statuses });
}));

router.route("/")
  .get(list(Machine, ["name", "os", "department", "adGroup"]))
  .post(asyncHandler(async (req, res) => {
    const item = await Machine.create(req.body);
    await writeAudit(req, "Creation machine", item.name, `${item.os} - ${item.ip}`);
    res.status(201).json({ success: true, item });
  }));

router.route("/:id")
  .get(getOne(Machine))
  .patch(updateOne(Machine))
  .delete(deleteOne(Machine));

export default router;
