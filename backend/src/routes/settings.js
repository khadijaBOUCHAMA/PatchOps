import { Router } from "express";
import Setting from "../models/Setting.js";
import { createOne, deleteOne, getOne, list, updateOne } from "../controllers/crudController.js";

const router = Router();

router.route("/")
  .get(list(Setting, ["key", "description"]))
  .post(createOne(Setting));

router.route("/:id")
  .get(getOne(Setting))
  .patch(updateOne(Setting))
  .delete(deleteOne(Setting));

export default router;
