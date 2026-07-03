"use server";

import { db } from "@/db";
import { user } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";

export async function getUserSettingsAction() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return null;
  }

  const dbUser = await db
    .select()
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1)
    .then((r) => r[0]);

  return {
    name: dbUser?.name || session.user.name,
    email: session.user.email,
    allowContextFetch: dbUser?.allowContextFetch ?? true,
  };
}

export async function updateContextPermissionAction(allow: boolean) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  await db
    .update(user)
    .set({
      allowContextFetch: allow,
    })
    .where(eq(user.id, session.user.id));

  return { success: true };
}
