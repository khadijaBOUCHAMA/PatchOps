import { asyncHandler } from "../middleware/error.js";
import { paginatedResponse } from "../utils/query.js";

export const list = (Model, searchable = []) =>
  asyncHandler(async (req, res) => {
    const data = await paginatedResponse(Model, req, searchable);
    res.json({ success: true, ...data });
  });

export const getOne = (Model) =>
  asyncHandler(async (req, res) => {
    const item = await Model.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Resource not found" });
    res.json({ success: true, item });
  });

export const createOne = (Model) =>
  asyncHandler(async (req, res) => {
    const item = await Model.create(req.body);
    res.status(201).json({ success: true, item });
  });

export const updateOne = (Model) =>
  asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!item) return res.status(404).json({ success: false, message: "Resource not found" });
    res.json({ success: true, item });
  });

export const deleteOne = (Model) =>
  asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Resource not found" });
    res.json({ success: true, item });
  });
