import { MemoryRouter } from "react-router-dom";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { TitleBar } from "@components/TitleBar";
import { AppLayout } from "@layouts/AppLayout";
import { ConsoleLayout } from "@layouts/ConsoleLayout";
import { ClientLayout } from "@layouts/ClientLayout";
import { ViewerLayout } from "@layouts/ViewerLayout";
import { OnboardingLayout } from "@layouts/OnboardingLayout";
import {
  Button,
  LoadingState,
  ErrorState,
  ConfirmationDialog,
  StatusBadge,
} from "@components/common";
import { readAppearance } from "@services/preferences";
import { useAppStore } from "@stores/useAppStore";
import { useSystemTheme } from "@/hooks/useSystemTheme";
vi.mock("@tauri-apps/api/core", () => ({
  invoke: async (_cmd: string, args: { payload: unknown }) => args.payload,
}));
const native = vi.hoisted(() => ({
  isMaximized: vi.fn(),
  onResized: vi.fn(),
  toggleMaximize: vi.fn(),
  minimize: vi.fn(),
  close: vi.fn(),
}));
vi.mock("@tauri-apps/api/window", () => ({ getCurrentWindow: () => native }));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
  useAppStore.setState({ themePreference: "system" });
});
it("synchronizes window controls, supports the keyboard and releases the resize subscription", async () => {
  vi.stubGlobal("__TAURI_INTERNALS__", {});
  const off = vi.fn();
  let resize = () => {};
  native.onResized.mockImplementation((cb) => {
    resize = cb;
    return Promise.resolve(off);
  });
  native.isMaximized.mockResolvedValue(false);
  for (const action of [native.toggleMaximize, native.minimize, native.close])
    action.mockResolvedValue(undefined);
  const user = userEvent.setup();
  const view = render(<TitleBar role="primary" />);
  expect(screen.getByText("DualConnect")).toBeVisible();
  expect(screen.getByText("COM 1")).toBeVisible();
  await user.tab();
  await user.keyboard("{Enter}");
  expect(native.minimize).toHaveBeenCalledOnce();
  await user.click(screen.getByRole("button", { name: "Maximize" }));
  native.isMaximized.mockResolvedValue(true);
  act(resize);
  await user.click(await screen.findByRole("button", { name: "Restore" }));
  expect(native.toggleMaximize).toHaveBeenCalledTimes(2);
  native.isMaximized.mockResolvedValue(false);
  act(resize);
  expect(await screen.findByRole("button", { name: "Maximize" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(native.close).toHaveBeenCalledOnce();
  view.unmount();
  await waitFor(() => expect(off).toHaveBeenCalledOnce());
});
it("follows Windows appearance and releases its listener", () => {
  let change = (e: { matches: boolean }) => {
    void e;
  };
  const remove = vi.fn();
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: (_: string, cb: typeof change) => {
      change = cb;
    },
    removeEventListener: remove,
  }));
  const { result, unmount } = renderHook(useSystemTheme);
  expect(result.current).toBe("light");
  act(() => change({ matches: true }));
  expect(result.current).toBe("dark");
  unmount();
  expect(remove).toHaveBeenCalledWith("change", change);
});
it("persists and restores only valid appearance choices", () => {
  expect(readAppearance()).toBe("system");
  for (const mode of ["dark", "light", "system"] as const) {
    localStorage.setItem("dualconnect.appearance", mode);
    expect(readAppearance()).toBe(mode);
  }
  localStorage.setItem("dualconnect.appearance", "invalid");
  expect(readAppearance()).toBe("system");
});
it("keeps active navigation and accessible names while collapsing", async () => {
  useAppStore.setState({ initializationStatus: "ready", role: "COM2", deviceName: "Test" });
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/console"]}>
      <AppLayout>
        <ConsoleLayout>Content</ConsoleLayout>
      </AppLayout>
    </MemoryRouter>,
  );
  expect(screen.getByRole("main")).toHaveTextContent("Content");
  const dashboard = screen.getByRole("link", { name: "Dashboard" });
  expect(dashboard).toHaveAttribute("aria-current", "page");
  await user.click(screen.getByLabelText("Collapse sidebar"));
  expect(screen.getByLabelText("Expand sidebar")).toHaveAttribute("aria-expanded", "false");
  await user.click(screen.getByRole("link", { name: "Logs" }));
  expect(screen.getByRole("link", { name: "Logs" })).toHaveAttribute("aria-current", "page");
  await user.click(screen.getByLabelText("Expand sidebar"));
  for (const mode of ["Light", "Dark", "System"]) {
    fireEvent.click(screen.getByLabelText(mode + " theme"));
    await waitFor(() => expect(useAppStore.getState().themePreference).toBe(mode.toLowerCase()));
  }
});
it.each([ClientLayout, ViewerLayout, OnboardingLayout])(
  "renders %s without management navigation",
  (Layout) => {
    render(<Layout>Only content</Layout>);
    expect(screen.getByText("Only content")).toBeVisible();
    expect(screen.queryByRole("navigation")).toBeNull();
  },
);
it("renders disabled, loading, error and status states", () => {
  render(
    <>
      <Button disabled>Submit</Button>
      <LoadingState />
      <ErrorState>Unavailable</ErrorState>
      <StatusBadge label="Healthy" tone="success" />
    </>,
  );
  expect(screen.getByRole("button")).toBeDisabled();
  expect(screen.getByRole("progressbar")).toBeVisible();
  expect(screen.getByRole("alert")).toHaveTextContent("Unavailable");
  expect(screen.getByText("Healthy")).toBeVisible();
});
it("supports confirmation and escape cancellation", async () => {
  const confirm = vi.fn(),
    cancel = vi.fn(),
    user = userEvent.setup();
  render(
    <ConfirmationDialog open title="Proceed?" onConfirm={confirm} onCancel={cancel}>
      Check selection
    </ConfirmationDialog>,
  );
  await user.click(screen.getByRole("button", { name: "Confirm" }));
  expect(confirm).toHaveBeenCalledOnce();
  await user.keyboard("{Escape}");
  expect(cancel).toHaveBeenCalledOnce();
});
