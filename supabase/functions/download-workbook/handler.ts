export type DownloadDependencies = {
  getUserId: (token: string) => Promise<string | null>;
  hasPaidPurchase: (userId: string) => Promise<boolean>;
  readWorkbook: (path: string) => Promise<Blob | ArrayBuffer>;
};

export function createDownloadHandler(deps: DownloadDependencies, cors: Record<string, string>) {
  return async (req: Request): Promise<Response> => {
    const headers = { ...cors, "Cache-Control": "no-store", "Content-Type": "application/json" };
    const fail = (status: number, error: string) => new Response(JSON.stringify({ error }), { status, headers });
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    if (req.method !== "POST") return fail(405, "Method not allowed");

    const token = req.headers.get("Authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) return fail(401, "Sign in to download workbooks.");

    try {
      const userId = await deps.getUserId(token);
      if (!userId) return fail(401, "Sign in to download workbooks.");

      let body: unknown;
      try { body = await req.json(); } catch { return fail(400, "A workbook part from 1 to 6 is required."); }
      const part = body && typeof body === "object" && "part" in body ? body.part : undefined;
      if (typeof part !== "number" || !Number.isInteger(part) || part < 1 || part > 6) {
        return fail(400, "A workbook part from 1 to 6 is required.");
      }
      if (!(await deps.hasPaidPurchase(userId))) return fail(403, "A verified premium purchase is required.");

      const file = await deps.readWorkbook(`workbook_part_${part}.pdf`);
      return new Response(file, {
        headers: {
          ...cors,
          "Cache-Control": "no-store",
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="Most_Perfect_Workbook_Part_${part}.pdf"`,
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      return fail(500, "The workbook could not be downloaded. Please try again.");
    }
  };
}