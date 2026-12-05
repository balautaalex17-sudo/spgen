import "server-only";
import { unstable_rethrow } from "next/navigation";

/** An error the client may see: HTTP status, a stable code for the frontend, and a Romanian message for the user. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const badRequest = (code: string, message: string) => new AppError(400, code, message);
export const unauthorized = (message = "Trebuie să fii autentificat.") => new AppError(401, "unauthorized", message);

export function errorResponse(err: unknown): Response {
  // Next's own signals (e.g. cookies() during the build's prerender) must reach Next, not become a 500.
  unstable_rethrow(err);
  if (err instanceof AppError) {
    return Response.json({ error: { code: err.code, message: err.message } }, { status: err.status });
  }
  console.error("[api] unexpected error", err);
  return Response.json({ error: { code: "server_error", message: "Ceva n-a mers. Încearcă din nou." } }, { status: 500 });
}
