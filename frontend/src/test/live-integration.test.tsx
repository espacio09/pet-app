import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import App from "../App";

type ApiRecord = Record<string, unknown>;

async function loadRecords(path: string): Promise<ApiRecord[]> {
  const response = await fetch(`http://localhost:3002${path}`);
  expect(response.ok, `${path}: HTTP ${response.status}`).toBe(true);
  const body: unknown = await response.json();
  expect(Array.isArray(body), `${path}: expected an array`).toBe(true);
  return body as ApiRecord[];
}

describe.skipIf(import.meta.env.VITE_PET_APP_LIVE_E2E !== "1")(
  "live frontend and backend integration",
  () => {
    afterEach(cleanup);

    it("loads dashboard counts from the real API and opens appointments", async () => {
      const [pets, owners, vets, appointments, visits, billings] =
        await Promise.all([
          loadRecords("/pets"),
          loadRecords("/owners"),
          loadRecords("/vets"),
          loadRecords("/appointments"),
          loadRecords("/visits"),
          loadRecords("/billings"),
        ]);

      render(
        <MemoryRouter>
          <App />
        </MemoryRouter>,
      );

      const counts: Array<[string, number]> = [
        ["Patients", pets.length],
        ["Proprietarios", owners.length],
        ["Veterinários", vets.length],
        ["Appointments", appointments.length],
        ["Visits", visits.length],
        ["Billing", billings.filter((billing) => billing.billingStatus !== "COMPLETED").length],
      ];

      await waitFor(() => {
        for (const [label, count] of counts) {
          const link = screen.getByRole("link", { name: new RegExp(label) });
          expect(within(link).getByRole("heading", { name: String(count) })).toBeInTheDocument();
        }
      }, { timeout: 15000 });

      fireEvent.click(screen.getByRole("link", { name: /Appointments/ }));
      expect(await screen.findByRole("heading", { name: "Appointments" })).toBeInTheDocument();
      if (appointments.length) {
        expect(await screen.findByRole("table", { name: "Appointments" })).toBeInTheDocument();
      } else {
        expect(await screen.findByText("No appointments found.")).toBeInTheDocument();
      }
    }, 30000);

    it.each([
      ["/visits", "/visits", "Visits", "No visits found."],
      ["/billing", "/billings", "Billings", "No billings found."],
    ])("loads %s using the real API", async (route, endpoint, table, empty) => {
      const records = await loadRecords(endpoint);
      render(
        <MemoryRouter initialEntries={[route]}>
          <App />
        </MemoryRouter>,
      );
      if (records.length) {
        expect(await screen.findByRole("table", { name: table }, { timeout: 15000 })).toBeInTheDocument();
      } else {
        expect(await screen.findByText(empty, {}, { timeout: 15000 })).toBeInTheDocument();
      }
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    }, 30000);
  },
);
