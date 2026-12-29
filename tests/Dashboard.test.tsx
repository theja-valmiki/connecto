import { it, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { Dashboard } from "@features/management-console/Dashboard";
it("offers a simulation entry without inventing a peer", () => {
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  );
  expect(screen.getByText("No connected device")).toBeVisible();
  expect(screen.getByText("Host or select a device").closest("a")).toHaveAttribute(
    "href",
    "/console/connection",
  );
});
