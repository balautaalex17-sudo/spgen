import "server-only";
import { badRequest } from "./errors";

/** Reads a JSON object body; anything else is a 400. */
export async function readJsonObject(request: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw badRequest("invalid_json", "Cererea nu are un corp JSON valid.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw badRequest("invalid_json", "Cererea trebuie să fie un obiect JSON.");
  return body as Record<string, unknown>;
}

export const str = (v: unknown) => (typeof v === "string" ? v : "");
