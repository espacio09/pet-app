import type {
  CreateVisitRequest,
  UpdateVisitRequest,
  Visit,
  VisitListItem,
} from "./Visit";
import { getUserFacingHttpErrorMessage } from "../shared/utils/user-facing-error";

const API_URL = "http://localhost:3002";

export async function createVisit(
  appointmentId: number,
  visit: CreateVisitRequest,
): Promise<Visit> {
  const response = await fetch(
    `${API_URL}/appointments/${appointmentId}/visits`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(visit),
    },
  );
  if (!response.ok) {
    throw new Error(
      await getUserFacingHttpErrorMessage(
        response,
        "No se pudo crear la visita.",
      ),
    );
  }
  return response.json();
}

export async function getVisits(): Promise<VisitListItem[]> {
  const response = await fetch(`${API_URL}/visits`);
  if (!response.ok) {
    throw new Error(
      await getUserFacingHttpErrorMessage(
        response,
        "No se pudieron cargar las visitas.",
      ),
    );
  }
  return response.json();
}

export async function updateVisit(
  visitId: number,
  visit: UpdateVisitRequest,
): Promise<Visit> {
  const response = await fetch(`${API_URL}/visits/${visitId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(visit),
  });
  if (!response.ok) {
    throw new Error(
      await getUserFacingHttpErrorMessage(
        response,
        "No se pudo actualizar la visita.",
      ),
    );
  }
  return response.json();
}

export async function deleteVisits(visitIds: number[]): Promise<void> {
  const response = await fetch(`${API_URL}/visits`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ visitIds }),
  });
  if (!response.ok) {
    throw new Error(
      await getUserFacingHttpErrorMessage(
        response,
        "No se pudieron eliminar las visitas.",
      ),
    );
  }
}
