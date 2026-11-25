import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import VisitsPage from "./VisitsPage";
import { useVisits } from "../hooks/useVisits";
import { deleteVisits, updateVisit } from "../types/visits";

vi.mock("../hooks/useVisits", () => ({
  useVisits: vi.fn(),
}));

vi.mock("../types/visits", () => ({
  deleteVisits: vi.fn(),
  updateVisit: vi.fn(),
}));

describe("VisitsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useVisits).mockReturnValue({
      visits: [
        {
          visitId: 7,
          appointmentId: 1,
          billingId: null,
          visitDate: "2026-11-25T10:00:00.000Z",
          petId: 15,
          petName: "Minnie Mouse",
          ownerName: "Tatjana Klatyik",
          vet: "Dr. Smith",
          reason: "Annual check",
          diagnosis: null,
          treatment: null,
          medication: null,
          visitNotes: null,
          indication: null,
          visitStatus: "FOLLOW_UP_REQUIRED",
          followUpDate: null,
        },
      ],
      loading: false,
      error: "",
      reloadVisits: vi.fn(),
      updateVisitInList: vi.fn(),
    });
  });

  it("shows visit details and the visit status", () => {
    render(
      <MemoryRouter>
        <VisitsPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("table", { name: "Visits" })).toBeInTheDocument();
    expect(screen.getByText("Minnie Mouse")).toBeInTheDocument();
    expect(screen.getByText("FOLLOW_UP_REQUIRED")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Add" })).toHaveAttribute(
      "href",
      "/appointments",
    );
  });

  it("shows the follow-up date column", () => {
    const visit = vi.mocked(useVisits)().visits[0];
    vi.mocked(useVisits).mockReturnValue({
      visits: [{ ...visit, followUpDate: "2026-12-10" }],
      loading: false,
      error: "",
      reloadVisits: vi.fn(),
      updateVisitInList: vi.fn(),
    });
    render(
      <MemoryRouter>
        <VisitsPage />
      </MemoryRouter>,
    );
    const table = screen.getByRole("table", { name: "Visits" });
    expect(
      within(table).getByRole("columnheader", { name: "Follow-up date" }),
    ).toBeInTheDocument();
    expect(within(table).getByText("2026-12-10")).toBeInTheDocument();
  });

  it("opens a visit's details from its row without opening them from the checkbox", () => {
    const visit = vi.mocked(useVisits)().visits[0];
    vi.mocked(useVisits).mockReturnValue({
      visits: [
        {
          ...visit,
          billingId: 12,
          diagnosis: "Healthy",
          treatment: "Rest",
          medication: "Medicine",
          indication: "Return next week",
          visitNotes: "Follow up",
        },
      ],
      loading: false,
      error: "",
      reloadVisits: vi.fn(),
      updateVisitInList: vi.fn(),
    });
    render(
      <MemoryRouter>
        <VisitsPage />
      </MemoryRouter>,
    );

    const row = screen.getByRole("row", { name: /Open visit 7 details/ });
    const cells = within(row).getAllByRole("cell");
    const checkbox = within(cells[0]).getByRole("checkbox", {
      name: "Select visit 7",
    });
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(row);
    const dialog = screen.getByRole("dialog", { name: "Visit details" });
    expect(within(dialog).getByLabelText("Visit ID")).toHaveValue("7");
    expect(within(dialog).getByLabelText("Appointment ID")).toHaveValue("1");
    expect(within(dialog).getByLabelText("Billing ID")).toHaveValue("12");
    expect(within(dialog).getByLabelText("Diagnóstico")).toHaveValue("Healthy");
    expect(within(dialog).getByLabelText("Tratamiento")).toHaveValue("Rest");
    expect(within(dialog).getByLabelText("Medicación")).toHaveValue("Medicine");
    expect(within(dialog).getByLabelText("Indicación")).toHaveValue(
      "Return next week",
    );
    expect(within(dialog).getByLabelText("Visit notes")).toHaveValue(
      "Follow up",
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens details using the keyboard when the original appointment is missing", () => {
    const visit = vi.mocked(useVisits)().visits[0];
    vi.mocked(useVisits).mockReturnValue({
      visits: [{ ...visit, appointmentId: null }],
      loading: false,
      error: "",
      reloadVisits: vi.fn(),
      updateVisitInList: vi.fn(),
    });
    render(
      <MemoryRouter>
        <VisitsPage />
      </MemoryRouter>,
    );
    fireEvent.keyDown(
      screen.getByRole("row", { name: /Open visit 7 details/ }),
      { key: "Enter" },
    );
    expect(
      within(
        screen.getByRole("dialog", { name: "Visit details" }),
      ).getByLabelText("Appointment ID"),
    ).toHaveValue("—");
  });

    it("edits clinical details and updates the list without changing linked data", async () => {
      const visit = vi.mocked(useVisits)().visits[0];
      const updateVisitInList = vi.fn();
      vi.mocked(useVisits).mockReturnValue({
        visits: [visit],
        loading: false,
        error: "",
        reloadVisits: vi.fn(),
        updateVisitInList,
      });
      const updated = {
        ...visit,
        reason: "Illness",
        diagnosis: "Improved",
        visitStatus: "COMPLETED" as const,
        followUpDate: "2026-12-10",
      };
      vi.mocked(updateVisit).mockResolvedValue(updated);
      render(
        <MemoryRouter>
          <VisitsPage />
        </MemoryRouter>,
      );
      fireEvent.click(
        screen.getByRole("row", { name: /Open visit 7 details/ }),
      );
      const dialog = screen.getByRole("dialog", { name: "Visit details" });
      fireEvent.click(within(dialog).getByRole("button", { name: "Edit" }));
      expect(within(dialog).getByLabelText("Appointment ID")).toBeDisabled();
      expect(within(dialog).getByLabelText("Date and time")).toBeDisabled();
      expect(
        within(dialog).getByLabelText(/Descripción del motivo/),
      ).toHaveValue("Annual check");
      fireEvent.mouseDown(
        within(dialog).getByRole("combobox", { name: "Motivo" }),
      );
      fireEvent.click(screen.getByRole("option", { name: "Illness" }));
      fireEvent.mouseDown(
        within(dialog).getByRole("combobox", { name: "Visit status" }),
      );
      fireEvent.click(screen.getByRole("option", { name: "COMPLETED" }));
      fireEvent.change(within(dialog).getByLabelText("Diagnóstico"), {
        target: { value: "Improved" },
      });
      fireEvent.click(within(dialog).getByRole("checkbox", { name: "Follow-up" }));
      fireEvent.change(within(dialog).getByLabelText(/Follow-up date/), {
        target: { value: "2026-12-10" },
      });
      fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

      expect(updateVisit).toHaveBeenCalledWith(7, {
        reason: "Illness",
        diagnosis: "Improved",
        treatment: "",
        medication: "",
        visitNotes: "",
        indication: "",
        visitStatus: "COMPLETED",
        followUpDate: "2026-12-10",
      });
      expect(
        await within(dialog).findByText("Visit changes saved."),
      ).toBeInTheDocument();
      expect(within(dialog).getByLabelText("Motivo")).toHaveValue("Illness");
      expect(updateVisitInList).toHaveBeenCalledWith(updated);
    }, 20000);

    it("validates free descriptions and retains changes when saving fails", async () => {
      vi.mocked(updateVisit).mockRejectedValue(
        new Error("No se pudo actualizar."),
      );
      render(
        <MemoryRouter>
          <VisitsPage />
        </MemoryRouter>,
      );
      fireEvent.click(
        screen.getByRole("row", { name: /Open visit 7 details/ }),
      );
      const dialog = screen.getByRole("dialog", { name: "Visit details" });
      fireEvent.click(within(dialog).getByRole("button", { name: "Edit" }));
      fireEvent.change(
        within(dialog).getByLabelText(/Descripción del motivo/),
        { target: { value: "  " } },
      );
      fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
      expect(within(dialog).getByRole("alert")).toHaveTextContent(
        "El motivo de la visita es obligatorio.",
      );
      expect(updateVisit).not.toHaveBeenCalled();
      fireEvent.change(
        within(dialog).getByLabelText(/Descripción del motivo/),
        { target: { value: "New reason" } },
      );
      fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
      expect(
        await within(dialog).findByText("No se pudo actualizar."),
      ).toBeInTheDocument();
      expect(
        within(dialog).getByLabelText(/Descripción del motivo/),
      ).toHaveValue("New reason");
      fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
      expect(within(dialog).getByLabelText("Motivo")).toHaveValue(
        "Annual check",
      );
    });

    it("removes a dated reminder without changing the visit status", async () => {
      const visit = { ...vi.mocked(useVisits)().visits[0], followUpDate: "2026-12-10" };
      const updateVisitInList = vi.fn();
      vi.mocked(useVisits).mockReturnValue({
        visits: [visit],
        loading: false,
        error: "",
        reloadVisits: vi.fn(),
        updateVisitInList,
      });
      vi.mocked(updateVisit).mockResolvedValue({ ...visit, followUpDate: null });
      render(<MemoryRouter><VisitsPage /></MemoryRouter>);
      fireEvent.click(screen.getByRole("row", { name: /Open visit 7 details/ }));
      const dialog = screen.getByRole("dialog", { name: "Visit details" });
      expect(within(dialog).getByLabelText(/Follow-up date/)).toHaveValue("2026-12-10");
      fireEvent.click(within(dialog).getByRole("button", { name: "Edit" }));
      fireEvent.click(within(dialog).getByRole("checkbox", { name: "Follow-up" }));
      expect(within(dialog).queryByLabelText(/Follow-up date/)).not.toBeInTheDocument();
      fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
      expect(updateVisit).toHaveBeenCalledWith(
        7,
        expect.objectContaining({ followUpDate: null, visitStatus: "FOLLOW_UP_REQUIRED" }),
      );
      expect(await within(dialog).findByText("Visit changes saved.")).toBeInTheDocument();
    }, 20000);

  it("shows a missing follow-up date next to Save and keeps the edits", () => {
    render(
      <MemoryRouter>
        <VisitsPage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("row", { name: /Open visit 7 details/ }));
    const dialog = screen.getByRole("dialog", { name: "Visit details" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Edit" }));
    fireEvent.change(within(dialog).getByLabelText("Tratamiento"), {
      target: { value: "Rest" },
    });
    fireEvent.click(within(dialog).getByRole("checkbox", { name: "Follow-up" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    const alert = within(dialog).getByRole("alert");
    expect(alert).toHaveTextContent("Introduce una fecha de seguimiento.");
    expect(alert.closest(".MuiDialogActions-root")).toContainElement(
      within(dialog).getByRole("button", { name: "Save" }),
    );
    expect(within(dialog).getByLabelText("Tratamiento")).toHaveValue("Rest");
    expect(updateVisit).not.toHaveBeenCalled();
  }, 20000);
  it("filters by owner, pet and local date and clears filters and selection", () => {
    const visit = vi.mocked(useVisits)().visits[0];
    vi.mocked(useVisits).mockReturnValue({
      visits: [
        { ...visit, visitDate: new Date(2026, 10, 25, 10).toISOString() },
        {
          ...visit,
          visitId: 8,
          petName: "Bello",
          ownerName: "Other owner",
          visitDate: new Date(2026, 10, 26, 10).toISOString(),
        },
      ],
      loading: false,
      error: "",
      reloadVisits: vi.fn(),
      updateVisitInList: vi.fn(),
    });
    render(
      <MemoryRouter>
        <VisitsPage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Select visit 7" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Search Owner" }), {
      target: { value: "tatjana" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Search Pet" }), {
      target: { value: "minnie" },
    });
    fireEvent.change(screen.getByLabelText("Search Date"), {
      target: { value: "2026-11-25" },
    });
    const table = screen.getByRole("table", { name: "Visits" });
    expect(within(table).getByText("Minnie Mouse")).toBeInTheDocument();
    expect(within(table).queryByText("Bello")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Search Date"), {
      target: { value: "2026-11-26" },
    });
    expect(screen.getByText("No visits found.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(
      within(screen.getByRole("table", { name: "Visits" })).getByText("Bello"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Select visit 7" }),
    ).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
  });

  it("confirms and deletes selections across pages, including associated billings", async () => {
    const visit = vi.mocked(useVisits)().visits[0];
    const reloadVisits = vi.fn().mockResolvedValue([]);
    vi.mocked(useVisits).mockReturnValue({
      visits: Array.from({ length: 11 }, (_, index) => ({
        ...visit,
        visitId: index + 1,
      })),
      loading: false,
      error: "",
      reloadVisits,
      updateVisitInList: vi.fn(),
    });
    vi.mocked(deleteVisits).mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <VisitsPage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Select visit 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Go to next page" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select visit 11" }));
    fireEvent.click(await screen.findByRole("button", { name: "Delete" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/2 visitas/)).toBeInTheDocument();
    expect(
      within(dialog).getByText(/facturaciones asociadas/),
    ).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "No" }));
    expect(deleteVisits).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Delete" }));
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Sí, eliminar",
      }),
    );
    expect(deleteVisits).toHaveBeenCalledWith([1, 11]);
    expect(
      await screen.findByRole("button", { name: "Delete" }),
    ).toBeDisabled();
    expect(reloadVisits).toHaveBeenCalledOnce();
  });

  it("keeps the selection and shows an error when deletion fails", async () => {
    vi.mocked(deleteVisits).mockRejectedValue(
      new Error("No se pudo eliminar."),
    );
    render(
      <MemoryRouter>
        <VisitsPage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Select visit 7" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText("¿De verdad quieres eliminar esta visita?"),
    ).toBeInTheDocument();
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Sí, eliminar" }),
    );
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "No se pudo eliminar.",
    );
    expect(
      screen.getByRole("checkbox", { name: "Select visit 7", hidden: true }),
    ).toBeChecked();
  });
});
