import AuditLog from "../models/AuditLog.js";

export const actorFromReq = (req) => req.user?.login || req.body?.actor || req.body?.launchedBy || "system";

export async function writeAudit(req, action, object, detail) {
  await AuditLog.create({
    user: actorFromReq(req),
    action,
    object,
    detail,
    ip: req.ip
  });
}
