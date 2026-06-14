import mongoose from "mongoose";

const adConnectionSchema = new mongoose.Schema(
  {
    status: { type: String, enum: ["Connecte", "Deconnecte"], default: "Deconnecte" },
    domainController: String,
    protocol: { type: String, default: "LDAPS" },
    port: { type: Number, default: 636 },
    lastSyncAt: Date,
    users: { type: Number, default: 0 },
    groups: { type: Number, default: 0 },
    computers: { type: Number, default: 0 },
    syncedOus: { type: Number, default: 0 },
    ous: [
      {
        name: String,
        machines: Number
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("AdConnection", adConnectionSchema);
