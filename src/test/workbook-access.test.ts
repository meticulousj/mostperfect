// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { createDownloadHandler } from "../../supabase/functions/download-workbook/handler";

const request = (part: unknown = 1, token = "valid-token") => new Request("https://example.test/download", {
  method: "POST", headers: token ? { Authorization: `Bearer ${token}` } : {}, body: JSON.stringify({ part }),
});
const setup = (userId: string | null = "buyer", paid = true) => {
  const deps = {
    getUserId: vi.fn(async () => userId),
    hasPaidPurchase: vi.fn(async () => paid),
    readWorkbook: vi.fn(async () => new Blob(["%PDF-1.4 workbook"], { type: "application/pdf" })),
  };
  return { deps, handle: createDownloadHandler(deps, { "Access-Control-Allow-Origin": "*" }) };
};

describe("protected workbook downloads", () => {
  it("denies signed-out readers without reading a PDF", async () => {
    const { handle, deps } = setup();
    expect((await handle(request(1, ""))).status).toBe(401);
    expect(deps.readWorkbook).not.toHaveBeenCalled();
  });
  it("denies invalid identities without checking purchases", async () => {
    const { handle, deps } = setup(null);
    expect((await handle(request())).status).toBe(401);
    expect(deps.hasPaidPurchase).not.toHaveBeenCalled();
  });
  it("denies readers without a verified paid purchase", async () => {
    const { handle, deps } = setup("non-buyer", false);
    expect((await handle(request())).status).toBe(403);
    expect(deps.hasPaidPurchase).toHaveBeenCalledWith("non-buyer");
    expect(deps.readWorkbook).not.toHaveBeenCalled();
  });
  it.each([1, 2, 3, 4, 5, 6])("delivers part %i only for the authenticated verified purchaser", async (part) => {
    const { handle, deps } = setup();
    const response = await handle(request(part));
    expect(response.status).toBe(200);
    expect(deps.hasPaidPurchase).toHaveBeenCalledWith("buyer");
    expect(deps.readWorkbook).toHaveBeenCalledWith(`workbook_part_${part}.pdf`);
    expect(await response.text()).toBe("%PDF-1.4 workbook");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
  it.each([0, 7, 1.5, "1", "../secret.pdf", null])("rejects invalid part %s without reading storage", async (part) => {
    const { handle, deps } = setup();
    expect((await handle(request(part))).status).toBe(400);
    expect(deps.readWorkbook).not.toHaveBeenCalled();
  });
  it("fails closed when purchase verification is unavailable", async () => {
    const { handle, deps } = setup();
    deps.hasPaidPurchase.mockRejectedValue(new Error("database unavailable"));
    expect((await handle(request())).status).toBe(500);
    expect(deps.readWorkbook).not.toHaveBeenCalled();
  });
});