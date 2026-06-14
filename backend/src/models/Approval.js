import mongoose from "mongoose";

const approvalSchema = new mongoose.Schema(
  {
    patchId: { type: String, required: true },
    title: { type: String, required: true },
    product: String,
    severity: { type: String, enum: ["Critique", "Elevee", "Moyenne", "Faible"], default: "Moyenne" },
    status: { type: String, enum: ["En attente", "Approuve", "Refuse", "Reporte"], default: "En attente" },
    requestedBy: String,
    reviewedBy: String,
    reviewedAt: Date,
    scheduledFor: Date,
    description: String,
    affectedMachines: { type: Number, default: 0 }
  },
  { timestamps: true }
);

approvalSchema.index({ patchId: "text", title: "text", product: "text" });

export default mongoose.model("Approval", approvalSchema);
