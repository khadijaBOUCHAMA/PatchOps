import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "./error.js";
import User from "../models/User.js";

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    throw new ApiError(401, "Authentication token required");
  }

  const payload = jwt.verify(token, env.JWT_SECRET);
  const user = await User.findById(payload.id).select("-password");

  if (!user || !user.active) {
    throw new ApiError(401, "User not found or inactive");
  }

  req.user = user;
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new ApiError(403, "Insufficient permissions");
  }
  next();
};
