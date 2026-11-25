import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from "@mui/material";
import { APPOINTMENT_REASONS } from "../types/Appointment";
import {
  VISIT_STATUSES,
  type UpdateVisitRequest,
  type Visit,
  type VisitListItem,
} from "../types/Visit";
import { updateVisit } from "../types/visits";
import { formatLocalDateTime } from "../shared/utils/appointment-date-time";
import { getUserFacingErrorMessage } from "../shared/utils/user-facing-error";
import FollowUpFields from "./FollowUpFields";

const CUSTOM_REASON = "__custom__";

interface VisitDetailsModalProps {
  visit: VisitListItem;
  onClose: () => void;
  onSaved: (visit: Visit) => void;
}

export default function VisitDetailsModal({
  visit,
  onClose,
  onSaved,
}: VisitDetailsModalProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reasonChoice, setReasonChoice] = useState("");
  const [followUp, setFollowUp] = useState(Boolean(visit.followUpDate));
  const [followUpDate, setFollowUpDate] = useState(visit.followUpDate ?? "");
  const [form, setForm] = useState<UpdateVisitRequest>({
    reason: visit.reason,
    diagnosis: visit.diagnosis ?? "",
    treatment: visit.treatment ?? "",
    medication: visit.medication ?? "",
    visitNotes: visit.visitNotes ?? "",
    indication: visit.indication ?? "",
    visitStatus: visit.visitStatus,
    followUpDate: visit.followUpDate,
  });

  const startEditing = () => {
    setForm({
      reason: visit.reason,
      diagnosis: visit.diagnosis ?? "",
      treatment: visit.treatment ?? "",
      medication: visit.medication ?? "",
      visitNotes: visit.visitNotes ?? "",
      indication: visit.indication ?? "",
      visitStatus: visit.visitStatus,
      followUpDate: visit.followUpDate,
    });
    setFollowUp(Boolean(visit.followUpDate));
    setFollowUpDate(visit.followUpDate ?? "");
    setReasonChoice(
      APPOINTMENT_REASONS.some((reason) => reason === visit.reason)
        ? visit.reason
        : CUSTOM_REASON,
    );
    setError("");
    setSuccess("");
    setEditing(true);
  };

  const save = async () => {
    if (!form.reason.trim()) {
      setError("El motivo de la visita es obligatorio.");
      return;
    }
    if (followUp && !followUpDate) {
      setError("Introduce una fecha de seguimiento.");
      return;
    }

    setSaving(true);
    setError("");
    let updated: Visit;
    try {
      updated = await updateVisit(visit.visitId, {
        ...form,
        reason: form.reason.trim(),
        followUpDate: followUp ? followUpDate : null,
      });
    } catch (requestError) {
      setError(
        getUserFacingErrorMessage(
          requestError,
          "No se pudo actualizar la visita.",
        ),
      );
      setSaving(false);
      return;
    }
    onSaved(updated);
    setEditing(false);
    setSaving(false);
    setSuccess("Visit changes saved.");
  };

  return (
    <Dialog
      open
      onClose={() => {
        if (!saving) onClose();
      }}
      fullWidth
      maxWidth="md"
    >
      <DialogTitle>Visit details</DialogTitle>
      <DialogContent>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
            },
            gap: 2,
            pt: 1,
          }}
        >
          {success && (
            <Alert severity="success" sx={{ gridColumn: "1 / -1" }}>
              {success}
            </Alert>
          )}
          <TextField label="Visit ID" value={visit.visitId} disabled />
          <TextField
            label="Appointment ID"
            value={visit.appointmentId ?? "—"}
            disabled
          />
          <TextField
            label="Billing ID"
            value={visit.billingId ?? "—"}
            disabled
          />
          <TextField
            label="Date and time"
            value={formatLocalDateTime(visit.visitDate)}
            disabled
          />
          <TextField label="Patient" value={visit.petName ?? "—"} disabled />
          <TextField label="Pet ID" value={visit.petId} disabled />
          <TextField
            label="Owner name"
            value={visit.ownerName ?? "—"}
            disabled
          />
          <TextField label="Veterinarian" value={visit.vet ?? "—"} disabled />
          {editing ? (
            <TextField
              select
              label="Motivo"
              value={reasonChoice}
              disabled={saving}
              required
              onChange={(event) => {
                const next = event.target.value;
                setReasonChoice(next);
                setForm((current) => ({
                  ...current,
                  reason: next === CUSTOM_REASON ? "" : next,
                }));
              }}
            >
              {APPOINTMENT_REASONS.map((reason) => (
                <MenuItem key={reason} value={reason}>
                  {reason}
                </MenuItem>
              ))}
              <MenuItem value={CUSTOM_REASON}>Descripción libre</MenuItem>
            </TextField>
          ) : (
            <TextField label="Motivo" value={visit.reason} disabled />
          )}
          {editing && reasonChoice === CUSTOM_REASON && (
            <TextField
              label="Descripción del motivo"
              value={form.reason}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  reason: event.target.value,
                }))
              }
              disabled={saving}
              required
            />
          )}
          {editing ? (
            <TextField
              select
              label="Visit status"
              value={form.visitStatus}
              disabled={saving}
              onChange={(event) => {
                const status = VISIT_STATUSES.find(
                  (option) => option === event.target.value,
                );
                if (status)
                  setForm((current) => ({ ...current, visitStatus: status }));
              }}
            >
              {VISIT_STATUSES.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </TextField>
          ) : (
            <TextField
              label="Visit status"
              value={visit.visitStatus}
              disabled
            />
          )}
          <FollowUpFields
            checked={editing ? followUp : Boolean(visit.followUpDate)}
            date={editing ? followUpDate : (visit.followUpDate ?? "")}
            disabled={!editing || saving}
            onCheckedChange={setFollowUp}
            onDateChange={setFollowUpDate}
          />
          <TextField
            label="Diagnóstico"
            value={editing ? form.diagnosis : (visit.diagnosis ?? "")}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                diagnosis: event.target.value,
              }))
            }
            multiline
            minRows={2}
            disabled={!editing || saving}
          />
          <TextField
            label="Tratamiento"
            value={editing ? form.treatment : (visit.treatment ?? "")}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                treatment: event.target.value,
              }))
            }
            multiline
            minRows={2}
            disabled={!editing || saving}
          />
          <TextField
            label="Medicación"
            value={editing ? form.medication : (visit.medication ?? "")}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                medication: event.target.value,
              }))
            }
            multiline
            minRows={2}
            disabled={!editing || saving}
          />
          <TextField
            label="Indicación"
            value={editing ? form.indication : (visit.indication ?? "")}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                indication: event.target.value,
              }))
            }
            multiline
            minRows={2}
            disabled={!editing || saving}
          />
          <TextField
            label="Visit notes"
            value={editing ? form.visitNotes : (visit.visitNotes ?? "")}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                visitNotes: event.target.value,
              }))
            }
            multiline
            minRows={2}
            sx={{ gridColumn: "1 / -1" }}
            disabled={!editing || saving}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ flexWrap: "wrap" }}>
        {error && (
          <Alert severity="error" sx={{ width: "100%" }}>
            {error}
          </Alert>
        )}
        {editing ? (
          <>
            <Button
              disabled={saving}
              onClick={() => {
                setEditing(false);
                setError("");
              }}
            >
              Cancel
            </Button>
            <Button
              disabled={saving}
              variant="contained"
              onClick={() => void save()}
            >
              {saving ? "Saving..." : "Save"}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={onClose}>Close</Button>
            <Button variant="contained" onClick={startEditing}>
              Edit
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}
