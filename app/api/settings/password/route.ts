import { z } from "zod";
import bcrypt from "bcryptjs";
import { body, HttpError, rateLimit, route } from "@/lib/api";
import { db } from "@/lib/db";

const Change = z.object({
  current: z.string().min(1).max(200),
  next: z.string().min(10, "Use a new password of at least 10 characters").max(200),
});

/** Change the signed-in owner's password. The current password must be given. */
export const PUT = route(async (req, ctx) => {
  rateLimit(`password:${ctx.userId}`, 5, 15 * 60_000);
  const { current, next } = await body(req, Change);
  const user = await db.user.findUnique({ where: { id: ctx.userId } });
  if (!user) throw new HttpError(404, "Account not found");
  if (!(await bcrypt.compare(current, user.passwordHash))) throw new HttpError(400, "Current password is incorrect");
  if (current === next) throw new HttpError(400, "The new password is the same as the current one");
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  return { ok: true };
});
