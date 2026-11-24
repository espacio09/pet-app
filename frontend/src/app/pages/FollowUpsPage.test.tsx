import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import FollowUpsPage from "./FollowUpsPage";
import { useVisits } from "../hooks/useVisits";

vi.mock("../hooks/useVisits", () => ({
  useVisits: vi.fn(),
}));

describe("FollowUpsPage", () => {
  beforeEach(() => {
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
        {
          visitId: 8,
          appointmentId: 2,
          billingId: null,
          visitDate: "2026-11-26T10:00:00.000Z",
          petId: 16,
          petName: "Pluto",
          ownerName: "Mickey Mouse",
          vet: "Dr. Smith",
          reason: "Vaccination",
          diagnosis: null,
          treatment: null,
          medication: null,
          visitNotes: null,
          indication: null,
          visitStatus: "COMPLETED",
          followUpDate: "2026-12-10",
        },
        {
          visitId: 9,
          appointmentId: 3,
          billingId: null,
          visitDate: "2026-11-26T10:00:00.000Z",
          petId: 17,
          petName: "No follow-up",
          ownerName: null,
          vet: null,
          reason: "Consultation",
          diagnosis: null,
          treatment: null,
          medication: null,
          visitNotes: null,
          indication: null,
          visitStatus: "OPEN",
          followUpDate: null,
        },
      ],
      loading: false,
      error: "",
      reloadVisits: vi.fn(),
      updateVisitInList: vi.fn(),
    });
  });

  it("shows dated reminders and legacy follow-up statuses", () => {
    render(
      <MemoryRouter>
        <FollowUpsPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "Follow-Ups" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Minnie Mouse")).toBeInTheDocument();
    expect(screen.getByText("Pluto")).toBeInTheDocument();
    expect(screen.getByText("2026-12-10")).toBeInTheDocument();
    expect(screen.queryByText("No follow-up")).not.toBeInTheDocument();
  });
});
