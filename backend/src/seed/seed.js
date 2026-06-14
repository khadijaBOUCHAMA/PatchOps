import dotenv from "dotenv";
import { connectDatabase } from "../config/database.js";
import {
  AdConnection,
  Approval,
  AuditLog,
  Blacklist,
  Execution,
  Machine,
  Notification,
  Patch,
  Setting,
  User
} from "../models/index.js";

dotenv.config();

const collections = [
  User,
  Machine,
  Patch,
  Execution,
  Approval,
  Blacklist,
  AuditLog,
  Notification,
  Setting,
  AdConnection
];

const now = new Date();
const daysAgo = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

const seed = async () => {
  await connectDatabase();

  // Use drop() instead of deleteMany() to remove old/incorrect indexes (ex: unique index on a non-existent field).
  // This ensures a clean state for demo data.
  await Promise.all(collections.map(async (model) => {
    try {
      await model.collection.drop();
    } catch (e) {
      // ignore if collection doesn't exist yet
    }
  }));


  await User.create([
    { login: "admin", email: "admin@lab.local", password: "Admin12345!", role: "Administrateur", active: true, lastLoginAt: now },
    { login: "operateur1", email: "operateur1@lab.local", password: "Operateur123!", role: "Operateur", active: true, lastLoginAt: daysAgo(1) },
    { login: "auditeur1", email: "auditeur1@lab.local", password: "Auditeur123!", role: "Auditeur", active: true, lastLoginAt: daysAgo(2) }
  ]);

  await Machine.create([
    { name: "WIN11-CLIENT", os: "Windows 11", osFamily: "Windows", ip: "192.168.1.10", adGroup: "IT-POSTES", department: "Informatique", type: "Poste client", complianceStatus: "Conforme", complianceScore: 95, lastScanAt: now },
    { name: "WIN10-PC-02", os: "Windows 10", osFamily: "Windows", ip: "192.168.1.11", adGroup: "IT-POSTES", department: "Informatique", type: "Poste client", complianceStatus: "Non conforme", complianceScore: 42, lastScanAt: now },
    { name: "SRV-AD01", os: "Windows Server 2019", osFamily: "Windows", ip: "192.168.1.20", adGroup: "SERVEURS", department: "Infrastructure", type: "Serveur", complianceStatus: "Conforme", complianceScore: 91, lastScanAt: now },
    { name: "SRV-FS01", os: "Windows Server 2022", osFamily: "Windows", ip: "192.168.1.21", adGroup: "SERVEURS", department: "Infrastructure", type: "Serveur", complianceStatus: "Conforme", complianceScore: 88, lastScanAt: now },
    { name: "LINUX-SRV01", os: "Ubuntu 22.04", osFamily: "Linux", ip: "192.168.1.30", adGroup: "SERVEURS", department: "Infrastructure", type: "Serveur", complianceStatus: "Non conforme", complianceScore: 60, lastScanAt: now },
    { name: "LINUX-SRV02", os: "CentOS 8", osFamily: "Linux", ip: "192.168.1.31", adGroup: "SERVEURS", department: "Infrastructure", type: "Serveur", complianceStatus: "En attente", complianceScore: 80, lastScanAt: now }
  ]);

  // Create a richer patch dataset so frontend charts (severity vs status) are clearly different.
  await Patch.create([
    // Critique
    { patchId: "KB5037765", title: "Mise a jour cumulative Windows 11 23H2", product: "Windows 11", osFamily: "Windows", severity: "Critique", status: "Disponible", releaseDate: daysAgo(12), affectedMachines: 86, requiresReboot: true },
    { patchId: "KB5039001", title: "Correctif critique - Auth bypass", product: "Windows 10", osFamily: "Windows", severity: "Critique", status: "Installe", releaseDate: daysAgo(11), affectedMachines: 34, requiresReboot: true },
    { patchId: "KB5039002", title: "Correctif critique - Kernel vuln", product: "Windows Server 2019", osFamily: "Windows", severity: "Critique", status: "En attente", releaseDate: daysAgo(10), affectedMachines: 16, requiresReboot: false },
    { patchId: "KB5039003", title: "Correctif critique - Driver crash", product: "Windows Server 2022", osFamily: "Windows", severity: "Critique", status: "Rejete", releaseDate: daysAgo(9), affectedMachines: 6, requiresReboot: false },

    // Elevee
    { patchId: "KB5035752", title: "Mise a jour de securite Windows 10", product: "Windows 10", osFamily: "Windows", severity: "Elevee", status: "Disponible", releaseDate: daysAgo(13), affectedMachines: 42, requiresReboot: false },
    { patchId: "KB5039010", title: "Correctif eleve - Reseau", product: "Windows 11", osFamily: "Windows", severity: "Elevee", status: "Installe", releaseDate: daysAgo(8), affectedMachines: 52, requiresReboot: false },
    { patchId: "USN-7001-1", title: "Ubuntu - Eleve security update", product: "Ubuntu 22.04", osFamily: "Linux", severity: "Elevee", status: "En attente", releaseDate: daysAgo(7), affectedMachines: 21, requiresReboot: false },
    { patchId: "USN-7002-1", title: "Ubuntu - Eleve security update (rejet)", product: "Ubuntu 22.04", osFamily: "Linux", severity: "Elevee", status: "Rejete", releaseDate: daysAgo(6), affectedMachines: 9, requiresReboot: false },

    // Moyenne
    { patchId: "KB5035863", title: "Mise a jour .NET Framework 4.8", product: ".NET Framework", osFamily: "Windows", severity: "Moyenne", status: "En attente", releaseDate: daysAgo(14), affectedMachines: 64, requiresReboot: false },
    { patchId: "KB5039020", title: "Correctif moyen - Stabilite", product: "Windows 11", osFamily: "Windows", severity: "Moyenne", status: "Disponible", releaseDate: daysAgo(5), affectedMachines: 28, requiresReboot: false },
    { patchId: "USN-6542-2", title: "OpenSSL Security Update", product: "Ubuntu 22.04", osFamily: "Linux", severity: "Moyenne", status: "Installe", releaseDate: daysAgo(17), affectedMachines: 8, requiresReboot: false },
    { patchId: "USN-6542-3", title: "OpenSSL Security Update (en attente)", product: "Ubuntu 20.04", osFamily: "Linux", severity: "Moyenne", status: "En attente", releaseDate: daysAgo(4), affectedMachines: 13, requiresReboot: false },

    // Mix supplémentaires (pour augmenter volume ~24-30)
    { patchId: "KB5039040", title: "Critique - Patch privilege", product: "Windows 10", osFamily: "Windows", severity: "Critique", status: "Disponible", releaseDate: daysAgo(3), affectedMachines: 25, requiresReboot: true },
    { patchId: "KB5039041", title: "Critique - Patch crypto", product: "Windows 10", osFamily: "Windows", severity: "Critique", status: "Installe", releaseDate: daysAgo(2), affectedMachines: 18, requiresReboot: false },
    { patchId: "KB5039042", title: "Elevee - Patch browser", product: "Windows 11", osFamily: "Windows", severity: "Elevee", status: "Disponible", releaseDate: daysAgo(1), affectedMachines: 15, requiresReboot: false },
    { patchId: "KB5039043", title: "Elevee - Patch service", product: "Windows Server 2022", osFamily: "Windows", severity: "Elevee", status: "Installe", releaseDate: daysAgo(0), affectedMachines: 11, requiresReboot: false },
    { patchId: "KB5039044", title: "Moyenne - Patch compatibilite", product: "Windows 11", osFamily: "Windows", severity: "Moyenne", status: "Rejete", releaseDate: daysAgo(0), affectedMachines: 7, requiresReboot: false },
    { patchId: "USN-7050-1", title: "Ubuntu - Critique kernel", product: "Ubuntu 22.04", osFamily: "Linux", severity: "Critique", status: "Installe", releaseDate: daysAgo(2), affectedMachines: 12, requiresReboot: false },
    { patchId: "USN-7050-2", title: "Ubuntu - Elevee samba", product: "Ubuntu 22.04", osFamily: "Linux", severity: "Elevee", status: "Disponible", releaseDate: daysAgo(3), affectedMachines: 14, requiresReboot: false },
    { patchId: "USN-7050-3", title: "Ubuntu - Moyenne update libc", product: "Ubuntu 20.04", osFamily: "Linux", severity: "Moyenne", status: "Disponible", releaseDate: daysAgo(5), affectedMachines: 10, requiresReboot: false },
    { patchId: "USN-7051-1", title: "Ubuntu - Critique update (rejet)", product: "Ubuntu 22.04", osFamily: "Linux", severity: "Critique", status: "Rejete", releaseDate: daysAgo(6), affectedMachines: 4, requiresReboot: false },
    { patchId: "USN-7052-1", title: "Ubuntu - Elevee update (en attente)", product: "Ubuntu 20.04", osFamily: "Linux", severity: "Elevee", status: "En attente", releaseDate: daysAgo(7), affectedMachines: 8, requiresReboot: false },
    { patchId: "USN-7052-2", title: "Ubuntu - Moyenne update (installe)", product: "Ubuntu 20.04", osFamily: "Linux", severity: "Moyenne", status: "Installe", releaseDate: daysAgo(8), affectedMachines: 6, requiresReboot: false },
    { patchId: "KB5039050", title: "Critique - Patch mail", product: "Windows 10", osFamily: "Windows", severity: "Critique", status: "En attente", releaseDate: daysAgo(9), affectedMachines: 9, requiresReboot: false },
    { patchId: "KB5039051", title: "Elevee - Patch RDP", product: "Windows Server 2019", osFamily: "Windows", severity: "Elevee", status: "Rejete", releaseDate: daysAgo(10), affectedMachines: 5, requiresReboot: false },
    { patchId: "KB5039052", title: "Moyenne - Patch service", product: "Windows 11", osFamily: "Windows", severity: "Moyenne", status: "Installe", releaseDate: daysAgo(11), affectedMachines: 6, requiresReboot: false }
  ]);


  await Execution.create([
    { executionId: "1054", playbook: "patch_windows.yml", target: "WIN11-CLIENT", type: "Scan", status: "Succes", launchedBy: "admin.lab.local", startedAt: now, duration: "00:02:18", log: "ok: [WIN11-CLIENT]" },
    { executionId: "1053", playbook: "patch_linux.yml", target: "LINUX-SRV01", type: "Patch", status: "Succes", launchedBy: "admin.lab.local", startedAt: now, duration: "00:03:45", log: "changed: [LINUX-SRV01]" },
    { executionId: "1052", playbook: "patch_windows.yml", target: "WIN10-PC-02", type: "Patch", status: "Echec", launchedBy: "admin.lab.local", startedAt: now, duration: "00:01:35", log: "failed: [WIN10-PC-02]" }
  ]);

  await Approval.create([
    { patchId: "KB5037765", title: "Mise a jour cumulative Windows 11 23H2", product: "Windows 11", severity: "Critique", status: "En attente", affectedMachines: 86 },
    { patchId: "KB5035752", title: "Mise a jour de securite Windows 10", product: "Windows 10", severity: "Elevee", status: "En attente", affectedMachines: 42 },
    { patchId: "USN-6542-1", title: "Ubuntu Security Update", product: "Ubuntu 22.04", severity: "Elevee", status: "Approuve", affectedMachines: 18 }
  ]);

  await Blacklist.create([
    { patchId: "KB1234567", title: "Driver Problematic Update", reason: "Incompatibilite avec ERP", addedBy: "admin.lab.local", description: "Provoque des plantages sur le module de facturation.", impactedMachines: 12 }
  ]);

  await AuditLog.create([
    { user: "admin", action: "Approbation patch", object: "KB5037765", detail: "Patch approuve", ip: "192.168.1.5" },
    { user: "operateur1", action: "Execution playbook", object: "patch_windows.yml", detail: "Lancement scan", ip: "192.168.1.6" },
    { user: "admin", action: "Modification blacklist", object: "KB1234567", detail: "Ajout a la blacklist", ip: "192.168.1.5" }
  ]);

  await Notification.create([
    { title: "Synchronisation WSUS terminee", message: "12 nouveaux correctifs disponibles.", level: "info" },
    { title: "Echec deploiement", message: "WIN10-PC-02 necessite une verification.", level: "warning" }
  ]);

  await Setting.create([
    { key: "scan.schedule", value: "0 2 * * *", description: "Planification du scan quotidien" },
    { key: "patch.rebootWindow", value: "22:00-02:00", description: "Fenetre de redemarrage autorisee" }
  ]);

  await AdConnection.create({
    status: "Connecte",
    domainController: "DC01.lab.local",
    protocol: "LDAPS",
    port: 636,
    lastSyncAt: now,
    users: 235,
    groups: 45,
    computers: 120,
    syncedOus: 12,
    ous: [
      { name: "IT", machines: 40 },
      { name: "RH", machines: 25 },
      { name: "Finance", machines: 18 },
      { name: "Production", machines: 37 }
    ]
  });

  console.log("Seed completed. Default login: admin / Admin12345!");
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
