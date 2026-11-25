import { useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TablePagination,
  TextField,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import { useVisits } from "../hooks/useVisits";
import VisitsList from "../components/VisitsList";
import { deleteVisits } from "../types/visits";
import { getLocalDateTimeValues } from "../shared/utils/appointment-date-time";
import { getUserFacingErrorMessage } from "../shared/utils/user-facing-error";

export default function VisitsPage() {
  const { visits, loading, error, reloadVisits, updateVisitInList } = useVisits();
  const [owner, setOwner] = useState("");
  const [pet, setPet] = useState("");
  const [date, setDate] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const owners = [
    ...new Set(
      visits.flatMap((visit) => (visit.ownerName ? [visit.ownerName] : [])),
    ),
  ].sort();
  const pets = [
    ...new Set(
      visits.flatMap((visit) => (visit.petName ? [visit.petName] : [])),
    ),
  ].sort();
  const filteredVisits = visits.filter(
    (visit) =>
      (visit.ownerName ?? "")
        .toLowerCase()
        .includes(owner.trim().toLowerCase()) &&
      (visit.petName ?? "").toLowerCase().includes(pet.trim().toLowerCase()) &&
      (!date || getLocalDateTimeValues(visit.visitDate).date === date),
  );
  const currentPage = Math.min(
    page,
    Math.max(0, Math.ceil(filteredVisits.length / rowsPerPage) - 1),
  );
  const selectedVisits = visits.filter((visit) =>
    selectedIds.includes(visit.visitId),
  );

  const clear = () => {
    setOwner("");
    setPet("");
    setDate("");
    setSelectedIds([]);
    setPage(0);
  };

  const handleDelete = async () => {
    if (selectedIds.length === 0) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteVisits(selectedIds);
    } catch (requestError) {
      setDeleteError(
        getUserFacingErrorMessage(
          requestError,
          "No se pudieron eliminar las visitas.",
        ),
      );
      setDeleting(false);
      return;
    }
    setSelectedIds([]);
    setConfirmOpen(false);
    setDeleting(false);
    setPage(0);
    await reloadVisits().catch(() => undefined);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
          <Button component={Link} to="/" variant="outlined">
            Home
          </Button>
          <Button component={Link} to="/appointments" variant="outlined">
            Appointments
          </Button>
          <Button component={Link} to="/billing" variant="outlined">
            Billing
          </Button>
        </Box>
        <Typography variant="h4">Visits</Typography>
      </Box>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        <Button component={Link} to="/appointments" variant="contained">
          Add
        </Button>
        <Button
          color="error"
          variant="outlined"
          disabled={selectedIds.length === 0 || deleting}
          onClick={() => {
            setDeleteError("");
            setConfirmOpen(true);
          }}
        >
          Delete
        </Button>
        <Button variant="outlined" onClick={clear}>
          Clear
        </Button>
      </Box>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <Autocomplete
          freeSolo
          options={owners}
          inputValue={owner}
          onInputChange={(_, value) => {
            setOwner(value);
            setPage(0);
          }}
          sx={{ minWidth: 220 }}
          renderInput={(params) => (
            <TextField {...params} label="Search Owner" />
          )}
        />
        <Autocomplete
          freeSolo
          options={pets}
          inputValue={pet}
          onInputChange={(_, value) => {
            setPet(value);
            setPage(0);
          }}
          sx={{ minWidth: 220 }}
          renderInput={(params) => <TextField {...params} label="Search Pet" />}
        />
        <TextField
          label="Search Date"
          type="date"
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            setPage(0);
          }}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ minWidth: 220 }}
        />
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      {loading ? (
        <Typography role="status">Loading visits...</Typography>
      ) : error ? null : (
        <>
          {filteredVisits.length === 0 ? (
            <Typography>No visits found.</Typography>
          ) : (
            <VisitsList
              visits={filteredVisits.slice(
                currentPage * rowsPerPage,
                (currentPage + 1) * rowsPerPage,
              )}
              showFollowUpDate
              selectedVisitIds={selectedIds}
              onSelectionChange={setSelectedIds}
              onVisitUpdated={updateVisitInList}
            />
          )}
          <TablePagination
            component="div"
            count={filteredVisits.length}
            page={currentPage}
            onPageChange={(_, nextPage) => setPage(nextPage)}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(Number(event.target.value));
              setPage(0);
            }}
          />
        </>
      )}
      <Dialog
        open={confirmOpen}
        onClose={() => {
          if (!deleting) setConfirmOpen(false);
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Confirmar eliminación</DialogTitle>
        <DialogContent>
          <Typography>
            {selectedVisits.length === 1
              ? "¿De verdad quieres eliminar esta visita?"
              : `¿De verdad quieres eliminar estas ${selectedVisits.length} visitas?`}
          </Typography>
          <Typography>
            También se eliminarán las facturaciones asociadas.
          </Typography>
          <Box component="ul">
            {selectedVisits.map((visit) => (
              <li key={visit.visitId}>
                Visit {visit.visitId} · {visit.petName ?? "—"} · {visit.reason}
              </li>
            ))}
          </Box>
          {deleteError && <Alert severity="error">{deleteError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button disabled={deleting} onClick={() => setConfirmOpen(false)}>
            No
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={deleting || selectedIds.length === 0}
            onClick={() => void handleDelete()}
          >
            {deleting ? "Deleting..." : "Sí, eliminar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
