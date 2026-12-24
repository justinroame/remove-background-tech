import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "rb_admin";
const lifetime = 3600;

function signature(secret: string, value: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

function matches(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isAdmin() {
  const secret = process.env.ADMIN_PASSWORD;
  const [expires, token] = ((await cookies()).get(cookieName)?.value ?? "").split(".");
  return Boolean(secret && token && Number(expires) > Date.now() &&
    matches(signature(secret, `session:${expires}`), token));
}

export async function startAdminSession(password: FormDataEntryValue | null) {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret || typeof password !== "string" ||
      !matches(signature(secret, password), signature(secret, secret))) return false;

  const expires = String(Date.now() + lifetime * 1000);
  (await cookies()).set(cookieName, `${expires}.${signature(secret, `session:${expires}`)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: lifetime,
  });
  return true;
}
