import { Router } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";
import AuditLog from "../models/AuditLog.js";
import { protect } from "../middleware/auth.js";
import { ApiError, asyncHandler } from "../middleware/error.js";

const router = Router();

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const user = await User.create(req.body);
    const token = signToken(user);
    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, login: user.login, email: user.email, role: user.role, active: user.active }
    });
  })
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { login, email, password } = req.body;
    const identifier = login || email;
    const user = await User.findOne({
      $or: [{ login: identifier?.toLowerCase() }, { email: identifier?.toLowerCase() }]
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, "Invalid credentials");
    }

    user.lastLoginAt = new Date();
    await user.save();
    await AuditLog.create({
      user: user.login,
      action: "Connexion",
      object: "Plateforme",
      detail: "Connexion reussie",
      ip: req.ip
    });

    res.json({
      success: true,
      token: signToken(user),
      user: { id: user._id, login: user.login, email: user.email, role: user.role, active: user.active }
    });
  })
);

router.get("/me", protect, (req, res) => {
  res.json({ success: true, user: req.user });
});

export default router;
