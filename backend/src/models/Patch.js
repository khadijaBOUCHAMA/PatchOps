import mongoose from "mongoose";

const patchSchema = new mongoose.Schema(
  {
    patchId: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true },
    description: String,
    product: { type: String, required: true },
    osFamily: { type: String, enum: ["Windows", "Linux", "Autres"], required: true },
    severity: { type: String, enum: ["Critique", "Elevee", "Moyenne", "Faible"], default: "Moyenne" },
    status: { type: String, enum: ["Disponible", "Installe", "En attente", "Rejete"], default: "Disponible" },
    releaseDate: Date,
    cves: [String],
    requiresReboot: { type: Boolean, default: false },
    affectedMachines: { type: Number, default: 0 }
  },
  { timestamps: true }
);

patchSchema.index({ patchId: "text", title: "text", product: "text" });

export default mongoose.model("Patch", patchSchema);
