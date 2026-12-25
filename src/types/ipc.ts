export type ErrorCode = "NOT_IMPLEMENTED" | "INVALID_INPUT" | "NOT_INITIALIZED" | "INTERNAL_ERROR";

export interface CommandError {
  code: ErrorCode | "IPC_UNAVAILABLE";
  message: string;
  recoverable: boolean;
  sourceModule: string;
}

export type DeviceRole = "unassigned" | "primary" | "companion";

export type ModuleLifecycleState = "ready" | "uninitialized_lazy";

export interface ModuleDescriptor {
  name: string;
  state: ModuleLifecycleState;
  heavyMedia: boolean;
  description: string;
}

export interface AppInfoResponse {
  name: string;
  version: string;
  identifier: string;
  targetOs: string;
  buildProfile: string;
  deviceRole: DeviceRole;
}

export interface SystemSnapshot {
  os: string;
  osFamily: string;
  arch: string;
  logicalCpus: number;
  pointerWidthBits: number;
}

export interface SystemInfoResponse {
  snapshot: SystemSnapshot;
  isWindows: boolean;
}

export interface BackendStatusResponse {
  status: string;
  uptimeMs: number;
  heavyMediaInitialized: boolean;
  modules: ModuleDescriptor[];
}

export interface PingRequest {
  message?: string;
}

export interface PingResponse {
  ok: boolean;
  echo: string;
  backendUptimeMs: number;
}
