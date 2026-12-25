import { MemoryRouter } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppContent } from "@/App";
import { ErrorBoundary } from "@components/ErrorBoundary";
import { useAppStore } from "@stores/useAppStore";

const invokeMock = vi.fn();

vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => invokeMock(...args),
}));

function mockHealthyBackend() {
  invokeMock.mockImplementation((cmd: string, args?: { payload?: { message?: string } }) => {
    switch (cmd) {
      case "get_preferences":
        return Promise.resolve({
          preferences: {
            schemaVersion: 1,
            general: {
              role: "COM2",
              deviceName: "Test",
              onboardingCompleted: true,
              autoLaunch: false,
            },
            appearance: { theme: "system", sidebarCollapsed: false },
          },
          recovered: false,
        });
      case "save_preferences":
        return Promise.resolve(args?.payload);
      case "get_app_info":
        return Promise.resolve({
          name: "DualConnect",
          version: "0.0.1",
          identifier: "com.dualconnect.desktop",
          targetOs: "windows",
          buildProfile: "debug",
          deviceRole: "unassigned",
        });
      case "get_system_info":
        return Promise.resolve({
          snapshot: {
            os: "windows",
            osFamily: "windows",
            arch: "x86_64",
            logicalCpus: 4,
            pointerWidthBits: 64,
          },
          isWindows: true,
        });
      case "get_backend_status":
        return Promise.resolve({
          status: "ready",
          uptimeMs: 120,
          heavyMediaInitialized: false,
          modules: [
            {
              name: "dualconnect-screen",
              state: "uninitialized_lazy",
              heavyMedia: true,
              description: "Windows Graphics Capture screen/window capture skeleton",
            },
          ],
        });
      case "ping_backend":
        if (args?.payload?.message === "__simulate_error__") {
          return Promise.reject({
            code: "INVALID_INPUT",
            message: "Simulated structured IPC validation error",
            recoverable: true,
            sourceModule: "dualconnect-ipc",
          });
        }
        return Promise.resolve({
          ok: true,
          echo: args?.payload?.message ?? "pong",
          backendUptimeMs: 150,
        });
      default:
        return Promise.reject(new Error(`Unknown command: ${cmd}`));
    }
  });
}

describe("DualConnect landing screen and ErrorBoundary", () => {
  beforeEach(() => {
    invokeMock.mockReset();
    useAppStore.setState({
      initializationStatus: "idle",
      themePreference: "system",
      appInfo: null,
      systemInfo: null,
      backendStatus: null,
      lastPing: null,
      isLoadingDiagnostics: false,
      isPinging: false,
      diagnosticsError: null,
      pingError: null,
    });
  });

  it("loads backend diagnostics, supports ping, error state, and theme switching", async () => {
    mockHealthyBackend();
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/console/diagnostics"]}>
        <AppContent />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText(/windows \(x86_64\)/i, {}, { timeout: 5000 }),
    ).toBeInTheDocument();

    expect(screen.getByText(/Heavy Media Initialized: false/i)).toBeInTheDocument();
    expect(screen.getByText("dualconnect-screen")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Ping Rust Backend/i }));
    await waitFor(() => {
      expect(screen.getByText(/Backend ping succeeded/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /Test Error State/i }));
    await waitFor(() => {
      expect(screen.getByText(/Simulated structured IPC validation error/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /Dark theme/i }));
    expect(await screen.findByText(/Theme: dark \(dark\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Settings" }));
    await waitFor(() => {
      expect(screen.getByText("Application Settings")).toBeInTheDocument();
    });
  });

  it("renders fallback UI when a child throws inside ErrorBoundary", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const ThrowingChild = () => {
      throw new Error("Boom in component");
    };

    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>,
    );

    expect(screen.getByText("Application Error")).toBeInTheDocument();
    expect(screen.getByText("Boom in component")).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
