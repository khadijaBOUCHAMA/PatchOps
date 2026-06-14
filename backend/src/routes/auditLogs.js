import { Router } from "express";
import AuditLog from "../models/AuditLog.js";
import { createOne, deleteOne, getOne, list } from "../controllers/crudController.js";

const router = Router();

router.route("/")
  .get(list(AuditLog, ["user", "action", "object", "detail"]))
  .post(createOne(AuditLog));

router.route("/:id")
  .get(getOne(AuditLog))
  .delete(deleteOne(AuditLog));

export default router;
