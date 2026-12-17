import path from "node:path";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { leaveRequests, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { ATTACHMENT_TYPES } from "@/lib/leave";
import { readUpload } from "@/lib/uploads";

const MIME_BY_EXT = Object.fromEntries(Object.entries(ATTACHMENT_TYPES).map(([mime, ext]) => [ext, mime]));

export async function GET(_: Request, ctx: RouteContext<"/lampiran/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const [row] = await db
    .select({ file: leaveRequests.attachmentPath, ownerId: leaveRequests.userId, managerId: users.managerId })
    .from(leaveRequests)
    .innerJoin(users, eq(leaveRequests.userId, users.id))
    .where(eq(leaveRequests.id, Number((await ctx.params).id)));

  const allowed = row && (row.ownerId === user.id || row.managerId === user.id);
  if (!allowed || !row.file) return new Response("Not found", { status: 404 });

  const name = path.basename(row.file);
  const body = await readUpload(name);
  if (!body) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": MIME_BY_EXT[path.extname(name).slice(1)] ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="${name}"`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox; default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
      "Cache-Control": "private, no-store",
    },
  });
}
