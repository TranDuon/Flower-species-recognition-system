import "dotenv/config";
import { createApp } from "./app.js";
import { connectDb } from "./db.js";

const port = Number(process.env.PORT || 5001);

async function main() {
  await connectDb();
  const app = createApp();
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`flowers-api listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
