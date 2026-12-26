export type Phase =
  "disconnected" | "discovering" | "waiting" | "approval" | "connected" | "reconnecting" | "failed";
export type Source =
  | "screen"
  | "audio"
  | "record"
  | "recordAudio"
  | "window"
  | "windowRecord"
  | "metrics"
  | "logs"
  | "configuration";
export type Channel = "screen" | "audio" | "window";
export interface SessionService {
  disconnect(): void;
  approve(): void;
  reject(): void;
}
export interface ConnectionService {
  create(): void;
  request: (code: string) => void;
}
export interface AuthorizationService {
  grant: (key: Source, allow: boolean) => void;
}
export interface MediaService {
  start: (key: Channel) => void;
  stop: (key: Channel) => void;
}
export interface SimulationError {
  code: string;
  message: string;
}
