import { useState } from "react";
import {
  Paper,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import type { Visit, VisitListItem } from "../types/Visit";
import { formatLocalDateTime } from "../shared/utils/appointment-date-time";
import VisitDetailsModal from "./VisitDetailsModal";

interface VisitsListProps {
  visits: VisitListItem[];
  onVisitUpdated: (visit: Visit) => void;
  showFollowUpDate?: boolean;
  selectedVisitIds?: number[];
  onSelectionChange?: (visitIds: number[]) => void;
}

export default function VisitsList({
  visits,
  onVisitUpdated,
  showFollowUpDate = false,
  selectedVisitIds,
  onSelectionChange,
}: VisitsListProps) {
  const [detailVisit, setDetailVisit] = useState<VisitListItem | null>(null);

  return (
    <>
      <TableContainer component={Paper}>
        <Table aria-label="Visits">
          <TableHead>
            <TableRow>
              {onSelectionChange && <TableCell padding="checkbox" />}
              <TableCell>Visit ID</TableCell>
              <TableCell>Appointment ID</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Patient</TableCell>
              <TableCell>Owner</TableCell>
              <TableCell>Veterinarian</TableCell>
              <TableCell>Reason</TableCell>
              <TableCell>Visit status</TableCell>
              {showFollowUpDate && <TableCell>Follow-up date</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {visits.map((visit) => (
              <TableRow
                key={visit.visitId}
                hover
                tabIndex={0}
                aria-label={`Open visit ${visit.visitId} details: ${visit.petName ?? "—"}`}
                sx={{ cursor: "pointer" }}
                onClick={() => setDetailVisit(visit)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setDetailVisit(visit);
                  }
                }}
              >
                {onSelectionChange && (
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={
                        selectedVisitIds?.includes(visit.visitId) ?? false
                      }
                      slotProps={{
                        input: {
                          "aria-label": `Select visit ${visit.visitId}`,
                        },
                      }}
                      onClick={(event) => event.stopPropagation()}
                      onChange={(event) => {
                        const ids = selectedVisitIds ?? [];
                        onSelectionChange(
                          event.target.checked
                            ? [...ids, visit.visitId]
                            : ids.filter((id) => id !== visit.visitId),
                        );
                      }}
                    />
                  </TableCell>
                )}
                <TableCell>{visit.visitId}</TableCell>
                <TableCell>{visit.appointmentId ?? "—"}</TableCell>
                <TableCell>{formatLocalDateTime(visit.visitDate)}</TableCell>
                <TableCell>{visit.petName ?? "—"}</TableCell>
                <TableCell>{visit.ownerName ?? "—"}</TableCell>
                <TableCell>{visit.vet ?? "—"}</TableCell>
                <TableCell>{visit.reason}</TableCell>
                <TableCell>{visit.visitStatus}</TableCell>
                {showFollowUpDate && <TableCell>{visit.followUpDate ?? "—"}</TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {detailVisit && (
        <VisitDetailsModal
          visit={detailVisit}
          onClose={() => setDetailVisit(null)}
          onSaved={(updatedVisit) => {
            setDetailVisit((current) =>
              current ? { ...current, ...updatedVisit } : current,
            );
            onVisitUpdated(updatedVisit);
          }}
        />
      )}
    </>
  );
}
