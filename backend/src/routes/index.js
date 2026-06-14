import { Router } from "express";
import adRoutes from "./ad.js";
import approvalRoutes from "./approvals.js";
import authRoutes from "./auth.js";
import auditLogRoutes from "./auditLogs.js";
import blacklistRoutes from "./blacklists.js";
import dashboardRoutes from "./dashboard.js";
import executionRoutes from "./executions.js";
import machineRoutes from "./machines.js";
import notificationRoutes from "./notifications.js";
import patchRoutes from "./patches.js";
import reportRoutes from "./reports.js";
import settingRoutes from "./settings.js";
import userRoutes from "./users.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/machines", machineRoutes);
router.use("/patches", patchRoutes);
router.use("/executions", executionRoutes);
router.use("/approvals", approvalRoutes);
router.use("/blacklists", blacklistRoutes);
router.use("/reports", reportRoutes);
router.use("/users", userRoutes);
router.use("/audit-logs", auditLogRoutes);
router.use("/settings", settingRoutes);
router.use("/notifications", notificationRoutes);
router.use("/ad", adRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
