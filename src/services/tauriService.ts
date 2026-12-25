import { invoke } from "@tauri-apps/api/core";
import type {
  AppInfoResponse,
  BackendStatusResponse,
  CommandError,
  PingRequest,
  PingResponse,
  SystemInfoResponse,
} from "../types/ipc";

function isCommandError(value: unknown): value is CommandError {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.code === "string" &&
    typeof record.message === "string" &&
    typeof record.recoverable === "boolean" &&
    typeof record.sourceModule === "string"
  );
}

export function normalizeIpcError(error: unknown): CommandError {
  if (isCommandError(error)) {
    return error;
  }

  if (typeof error === "string") {
    try {
      const parsed: unknown = JSON.parse(error);
      if (isCommandError(parsed)) {
        return parsed;
      }
    } catch {
      return {
        code: "IPC_UNAVAILABLE",
        message: error,
        recoverable: true,
        sourceModule: "frontend-ipc",
      };
    }
  }

  if (error instanceof Error) {
    return {
      code: "IPC_UNAVAILABLE",
      message: error.message,
      recoverable: true,
      sourceModule: "frontend-ipc",
    };
  }

  return {
    code: "IPC_UNAVAILABLE",
    message: "Tauri native backend IPC is unavailable in the current runtime.",
    recoverable: true,
    sourceModule: "frontend-ipc",
  };
}

async function invokeTyped<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  try {
    return await invoke<T>(command, args);
  } catch (error) {
    throw normalizeIpcError(error);
  }
}

export const tauriService = {
  getAppInfo(): Promise<AppInfoResponse> {
    return invokeTyped<AppInfoResponse>("get_app_info");
  },

  getSystemInfo(): Promise<SystemInfoResponse> {
    return invokeTyped<SystemInfoResponse>("get_system_info");
  },

  getBackendStatus(): Promise<BackendStatusResponse> {
    return invokeTyped<BackendStatusResponse>("get_backend_status");
  },

  pingBackend(payload?: PingRequest): Promise<PingResponse> {
    return invokeTyped<PingResponse>("ping_backend", payload ? { payload } : undefined);
  },
};
