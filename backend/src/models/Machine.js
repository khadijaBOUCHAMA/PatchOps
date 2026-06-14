import mongoose from "mongoose";

const machineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    os: { type: String, required: true },
    osFamily: { type: String, enum: ["Windows", "Linux", "Autres"], required: true },
    ip: { type: String, required: true, unique: true },
    adGroup: String,
    department: String,
    type: { type: String, enum: ["Serveur", "Poste client"], default: "Poste client" },
    complianceStatus: { type: String, enum: ["Conforme", "Non conforme", "En attente"], default: "En attente" },
    complianceScore: { type: Number, min: 0, max: 100, default: 0 },
    lastScanAt: Date,
    tags: [String]
  },
  { timestamps: true }
);

machineSchema.index({ name: "text", os: "text", department: "text", adGroup: "text" });

export default mongoose.model("Machine", machineSchema);
