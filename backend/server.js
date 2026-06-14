import app from "./src/app.js";
import { connectDatabase } from "./src/config/database.js";
import { env } from "./src/config/env.js";

const start = async () => {
  await connectDatabase();

  app.listen(env.PORT, () => {
    console.log(`SecPatchOps API running on http://localhost:${env.PORT}`);
  });
};

start().catch((error) => {
  console.error("Unable to start API:", error);
  process.exit(1);
});
