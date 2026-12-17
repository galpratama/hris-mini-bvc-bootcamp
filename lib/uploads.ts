import { eq } from "drizzle-orm";
import { db } from "@/db";
import { attachments } from "@/db/schema";

export async function saveUpload(name: string, data: Buffer) {
  await db.insert(attachments).values({ name, data });
}

export async function readUpload(name: string) {
  const [row] = await db.select({ data: attachments.data }).from(attachments).where(eq(attachments.name, name));
  return row?.data ?? null;
}
