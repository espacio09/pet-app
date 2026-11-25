import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CreateVisitDialog from "./CreateVisitDialog";
import { createVisit } from "../types/visits";

vi.mock("../types/visits", () => ({
  createVisit: vi.fn(),
}));

describe("CreateVisitDialog", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const appointment = {
    appointmentId: 1,
    petId: 15,
    vetId: 3,
    appointmentDate: "2026-11-25T10:00:00.000Z",
    reason: "Vaccination",
    status: "SCHEDULED" as const,
    notes: "Appointment note",
    petName: "Minnie Mouse",
    ownerName: "Tatjana Klatyik",
    vet: "Dr. Smith",
  };

  it("creates a visit with updated appointment and clinical details", async () => {
    vi.mocked(createVisit).mockResolvedValue({
      visitId: 8,
      appointmentId: 1,
      billingId: 12,
      reason: "Annual check",
      diagnosis: "Healthy",
      treatment: "No treatment needed",
      medication: "None",
      visitNotes: "Follow up next year",
      indication: "Return in 12 months",
      visitStatus: "OPEN",
      followUpDate: "2026-12-10",
    });
    const onCreated = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();
    const appointmentDate = new Date("2026-12-03T14:45").toISOString();

    render(
      <CreateVisitDialog
        open
        appointment={appointment}
        onClose={onClose}
        onCreated={onCreated}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Date/), {
      target: { value: "2026-12-03" },
    });
    fireEvent.change(screen.getByLabelText(/Time/), {
      target: { value: "14:45" },
    });
    fireEvent.mouseDown(screen.getByRole("combobox", { name: "Motivo" }));
    fireEvent.click(screen.getByRole("option", { name: "Descripción libre" }));
    fireEvent.change(screen.getByLabelText(/Descripción del motivo/), {
      target: { value: " Annual check " },
    });
    fireEvent.change(screen.getByLabelText("Diagnóstico"), {
      target: { value: "Healthy" },
    });
    fireEvent.change(screen.getByLabelText("Tratamiento"), {
      target: { value: "No treatment needed" },
    });
    fireEvent.change(screen.getByLabelText("Medicación"), {
      target: { value: "None" },
    });
    fireEvent.change(screen.getByLabelText("Visit notes"), {
      target: { value: "Follow up next year" },
    });
    fireEvent.change(screen.getByLabelText("Indicación"), {
      target: { value: "Return in 12 months" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: "Follow-up" }));
    fireEvent.change(screen.getByLabelText(/Follow-up date/), {
      target: { value: "2026-12-10" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Visit" }));

    expect(createVisit).toHaveBeenCalledWith(1, {
      appointment: {
        appointmentDate,
        reason: "Vaccination",
        status: "SCHEDULED",
        notes: "Appointment note",
      },
      reason: "Annual check",
      diagnosis: "Healthy",
      treatment: "No treatment needed",
      medication: "None",
      visitNotes: "Follow up next year",
      indication: "Return in 12 months",
      visitStatus: "OPEN",
      followUpDate: "2026-12-10",
    });
    expect(
      await screen.findByText("Visit 8 and Billing 12 created."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Visit ID")).toHaveValue("8");
    expect(screen.getByLabelText("Billing ID")).toHaveValue("12");
    expect(onCreated).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  }, 20000);

  it("offers the visit reasons and sends the selected predefined reason", async () => {
    vi.mocked(createVisit).mockResolvedValue({
      visitId: 8,
      appointmentId: 1,
      billingId: 12,
      reason: "Eye Examination",
      diagnosis: null,
      treatment: null,
      medication: null,
      visitNotes: null,
      indication: null,
      visitStatus: "OPEN",
      followUpDate: null,
    });
    render(
      <CreateVisitDialog
        open
        appointment={appointment}
        onClose={vi.fn()}
        onCreated={vi.fn().mockResolvedValue(undefined)}
      />,
    );

    fireEvent.mouseDown(screen.getByRole("combobox", { name: "Motivo" }));
    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual([
      "Vaccination",
      "Eye Examination",
      "Dientes",
      "General Check-up",
      "Consultation",
      "Injury",
      "Illness",
      "Surgery Follow-up",
      "Emergency",
      "Descripción libre",
    ]);
    fireEvent.click(screen.getByRole("option", { name: "Eye Examination" }));
    expect(
      screen.queryByLabelText(/Descripción del motivo/),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save Visit" }));

    expect(createVisit).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ reason: "Eye Examination" }),
    );
    expect(
      await screen.findByText("Visit 8 and Billing 12 created."),
    ).toBeInTheDocument();
  });

  it("requires a nonblank reason, including for a free description", () => {
    render(
      <CreateVisitDialog
        open
        appointment={appointment}
        onClose={vi.fn()}
        onCreated={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Save Visit" }));
    expect(createVisit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Selecciona o escribe un motivo de visita.",
    );
    expect(screen.getByRole("alert").closest(".MuiDialogActions-root")).toContainElement(
      screen.getByRole("button", { name: "Save Visit" }),
    );

    fireEvent.mouseDown(screen.getByRole("combobox", { name: "Motivo" }));
    fireEvent.click(screen.getByRole("option", { name: "Descripción libre" }));
    fireEvent.change(screen.getByLabelText(/Descripción del motivo/), {
      target: { value: "   " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Visit" }));

    expect(createVisit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Selecciona o escribe un motivo de visita.",
    );
  });

  it("requires a date when follow-up is selected", () => {
    render(
      <CreateVisitDialog
        open
        appointment={appointment}
        onClose={vi.fn()}
        onCreated={vi.fn()}
      />,
    );
    fireEvent.mouseDown(screen.getByRole("combobox", { name: "Motivo" }));
    fireEvent.click(screen.getByRole("option", { name: "Vaccination" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Follow-up" }));
    fireEvent.click(screen.getByRole("button", { name: "Save Visit" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Introduce una fecha de seguimiento.",
    );
    expect(createVisit).not.toHaveBeenCalled();
  });

  it("keeps the dialog open when the visit cannot be saved", async () => {
    vi.mocked(createVisit).mockRejectedValue(new Error("No se pudo guardar."));
    const onClose = vi.fn();
    const onCreated = vi.fn();
    render(
      <CreateVisitDialog
        open
        appointment={appointment}
        onClose={onClose}
        onCreated={onCreated}
      />,
    );
    fireEvent.mouseDown(screen.getByRole("combobox", { name: "Motivo" }));
    fireEvent.click(screen.getByRole("option", { name: "Vaccination" }));
    fireEvent.click(screen.getByRole("button", { name: "Save Visit" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo guardar.",
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(onCreated).not.toHaveBeenCalled();
  });
});
