import { describe, expect, it, vi } from "vitest";
import { normalizeIpcError, tauriService } from "@services/tauriService";

const invokeMock = vi.fn();

vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => invokeMock(...args),
}));

describe("tauriService", () => {
  it("invokes get_app_info and returns typed metadata", async () => {
    invokeMock.mockResolvedValueOnce({
      name: "DualConnect",
      version: "0.0.1",
      identifier: "com.dualconnect.desktop",
      targetOs: "windows",
      buildProfile: "debug",
      deviceRole: "unassigned",
    });

    const result = await tauriService.getAppInfo();
    expect(invokeMock).toHaveBeenCalledWith("get_app_info", undefined);
    expect(result.name).toBe("DualConnect");
    expect(result.version).toBe("0.0.1");
  });

  it("normalizes structured Rust CommandError payloads", async () => {
    invokeMock.mockRejectedValueOnce({
      code: "INVALID_INPUT",
      message: "Simulated structured IPC validation error",
      recoverable: true,
      sourceModule: "dualconnect-ipc",
    });

    await expect(tauriService.pingBackend({ message: "__simulate_error__" })).rejects.toMatchObject(
      {
        code: "INVALID_INPUT",
        sourceModule: "dualconnect-ipc",
        recoverable: true,
      },
    );
  });

  it("normalizes non-structured runtime errors gracefully", () => {
    const err = normalizeIpcError(new Error("window.__TAURI_INTERNALS__ missing"));
    expect(err.code).toBe("IPC_UNAVAILABLE");
    expect(err.message).toContain("__TAURI_INTERNALS__");
  });
});
