// Set a new password for the owner account (there is no in-app reset).
//   npm run reset:password                       → generates a strong password and prints it
//   npm run reset:password -- "a long password"  → uses the one you give
// Runs against DATABASE_URL, so point it at the database you want to change.
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "../lib/db";

async function main() {
  const given = process.argv[2];
  if (given && given.length < 10) throw new Error("Use a password of at least 10 characters");
  const users = await db.user.findMany({ select: { id: true, email: true } });
  if (users.length === 0) throw new Error("No owner account yet. Create one at /setup.");
  if (users.length > 1) throw new Error(`Expected one owner, found ${users.length}.`);
  const password = given ?? randomBytes(18).toString("base64url");
  await db.user.update({ where: { id: users[0].id }, data: { passwordHash: await bcrypt.hash(password, 12) } });
  console.log(`Password updated for ${users[0].email}`);
  if (!given) console.log(`New password: ${password}`);
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
