import { StrictMode } from "react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { AppContent } from "@/App";
import { useAppStore } from "@stores/useAppStore";
import type { Preferences, Role } from "@/types/preferences";
const invoke = vi.hoisted(() => vi.fn());
vi.mock("@tauri-apps/api/core", () => ({ invoke }));
function saved(role: Role | null): Preferences {
  return {
    schemaVersion: 1,
    general: {
      role,
      deviceName: role ? "Studio" : "",
      autoLaunch: false,
      onboardingCompleted: !!role,
    },
    appearance: { theme: "dark", sidebarCollapsed: false },
  };
}
function Location() {
  return <output>{useLocation().pathname}</output>;
}
function mount(path = "/") {
  return render(
    <StrictMode>
      <MemoryRouter initialEntries={[path]}>
        <AppContent />
        <Location />
      </MemoryRouter>
    </StrictMode>,
  );
}
let data: Preferences;
beforeEach(() => {
  localStorage.clear();
  useAppStore.setState(useAppStore.getInitialState(), true);
  data = saved(null);
  invoke.mockReset().mockImplementation(async (cmd: string, args: { payload: Preferences }) => {
    if (cmd === "get_preferences") return { preferences: data, recovered: false };
    if (cmd === "get_device_info") return { hostname: "Studio" };
    if (cmd === "save_preferences") {
      data = args.payload;
      return data;
    }
    throw Error("unexpected command");
  });
});
it("waits for initialization, ignores placeholder paths and migrates appearance once", async () => {
  localStorage.setItem("dualconnect.appearance", "dark");
  mount("/console/settings");
  expect(screen.queryByRole("navigation")).toBeNull();
  expect(await screen.findByText("/onboarding")).toBeVisible();
  expect(await screen.findByText("Studio")).toBeVisible();
  expect(screen.getAllByRole("radio")).toHaveLength(2);
  expect(screen.queryByRole("radio", { checked: true })).toBeNull();
  expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
  expect(invoke.mock.calls.filter(([cmd]) => cmd === "get_preferences")).toEqual([
    ["get_preferences", { legacyTheme: "dark" }],
  ]);
  expect(localStorage.getItem("dualconnect.appearance")).toBeNull();
});
it.each(["COM1", "COM2"] as const)(
  "saves %s before navigating and suppresses duplicate submissions",
  async (role) => {
    mount();
    const radios = await screen.findAllByRole("radio");
    const radio = radios[role === "COM1" ? 0 : 1]!;
    radio.focus();
    await userEvent.keyboard(" ");
    expect(radio).toBeChecked();
    const button = screen.getByRole("button", { name: "Continue" });
    let finish: () => void = () => {};
    invoke.mockImplementationOnce(
      (_: string, { payload }: { payload: Preferences }) =>
        new Promise((resolve) => {
          finish = () => resolve(payload);
        }),
    );
    fireEvent.click(button);
    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(screen.getByText("/onboarding")).toBeVisible();
    expect(invoke.mock.calls.filter(([cmd]) => cmd === "save_preferences")).toHaveLength(1);
    await act(async () => finish());
    expect(await screen.findByText(role === "COM1" ? "/client" : "/console")).toBeVisible();
    expect(await screen.findByText("Disconnected")).toBeVisible();
    expect(!!screen.queryByRole("navigation")).toBe(role === "COM2");
  },
);
it("uses a safe fallback and stays on onboarding when storage fails", async () => {
  invoke
    .mockResolvedValueOnce({ preferences: data, recovered: true })
    .mockRejectedValueOnce(Error("private hostname"));
  mount();
  expect(await screen.findByText("Windows PC")).toBeVisible();
  expect(screen.getByText(/backed up/)).toBeVisible();
  fireEvent.click(screen.getAllByRole("radio")[0]!);
  invoke.mockRejectedValueOnce(Error("secret folder"));
  fireEvent.click(screen.getByText("Continue"));
  expect(await screen.findByText(/Check storage/)).toBeVisible();
  expect(screen.queryByText(/secret folder/)).toBeNull();
  expect(screen.getByText("/onboarding")).toBeVisible();
});
it.each([
  ["COM1", "/console/logs", "/client"],
  ["COM2", "/client", "/console"],
  ["COM2", "/onboarding", "/console"],
  ["COM1", "/unknown", "/client"],
  ["COM2", "/console/missing", "/console"],
] as const)("guards %s from %s", async (role, path, home) => {
  data = saved(role);
  mount(path);
  expect(await screen.findByText(home)).toBeVisible();
  expect(await screen.findByText("Disconnected")).toBeVisible();
  expect(screen.queryByText("Continue")).toBeNull();
  expect(invoke).toHaveBeenCalledTimes(1);
});
it.each(["invalid", "future", "offline"])(
  "blocks %s initialization and retains legacy data until retry",
  async (reason) => {
    localStorage.setItem("dualconnect.appearance", "dark");
    if (reason === "offline") invoke.mockRejectedValueOnce(Error("hidden path"));
    else
      invoke.mockResolvedValueOnce({
        preferences:
          reason === "invalid"
            ? { ...data, general: { ...data.general, role: "bad" } }
            : { ...data, schemaVersion: 5 },
      });
    mount();
    const retry = await screen.findByText("Retry");
    expect(localStorage.getItem("dualconnect.appearance")).toBe("dark");
    expect(screen.queryByRole("navigation")).toBeNull();
    fireEvent.click(retry);
    expect(await screen.findByText("Continue")).toBeDisabled();
  },
);
it.each(["COM1", "COM2"] as const)(
  "confirms, cancels and safely switches from %s",
  async (role) => {
    data = saved(role);
    const client = role === "COM1";
    const path = client ? "/client/settings" : "/console/settings";
    mount(path);
    await screen.findByText("Application Settings");
    const open = async () => {
      fireEvent.click(screen.getByText("Change device role"));
      fireEvent.click(
        screen.getByRole("button", { name: client ? /Management Console/ : /Primary Client/ }),
      );
      return within(await screen.findByRole("dialog"));
    };
    const dialog = await open();
    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(data.general.role).toBe(role);
    const again = await open();
    invoke.mockRejectedValueOnce(Error("denied"));
    fireEvent.click(again.getByText("Confirm"));
    expect(await again.findByText(/Check storage/)).toBeVisible();
    expect(screen.getByText(path)).toBeInTheDocument();
    act(() => useAppStore.setState({ lastPing: { echo: "old", ok: true, backendUptimeMs: 1 } }));
    fireEvent.click(again.getByText("Confirm"));
    expect(await screen.findByText(client ? "/console" : "/client")).toBeVisible();
    expect(await screen.findByText("Disconnected")).toBeVisible();
    expect(data.general.deviceName).toBe("Studio");
    expect(data.appearance.theme).toBe("dark");
    expect(useAppStore.getState().lastPing).toBeNull();
    expect(!!screen.queryByRole("navigation")).toBe(client);
  },
);
it("requires valid names and explicit save or cancel", async () => {
  data = saved("COM1");
  mount("/client/settings");
  const field = await screen.findByLabelText("Device name");
  for (const value of ["  ", "x".repeat(65)]) {
    fireEvent.change(field, { target: { value } });
    expect(screen.getByText("Save")).toBeDisabled();
  }
  fireEvent.click(screen.getByText("Cancel"));
  expect(field).toHaveValue("Studio");
  fireEvent.change(field, { target: { value: "Desk" } });
  expect(data.general.deviceName).toBe("Studio");
  fireEvent.click(screen.getByText("Save"));
  await waitFor(() => expect(data.general.deviceName).toBe("Desk"));
});
