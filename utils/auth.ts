import { cookies } from "next/headers";
import { verifyJwt } from "@/utils/jwt";

export function getAuth() {
  const token = cookies().get("auth")?.value;
  if (!token) return null;
  const payload = verifyJwt(token);
  return payload;
}

