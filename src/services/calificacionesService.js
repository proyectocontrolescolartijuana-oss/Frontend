import api from "./api";
import { normalizarLogos } from "./urlUtils";

export const obtenerGruposCaptura = async () => {
  const response = await api.get("/calificaciones/captura/grupos");

  return response.data;
};

export const obtenerCapturaGrupo = async (grupoMateriaId) => {
  const response = await api.get(
    `/calificaciones/captura/grupos/${grupoMateriaId}`,
  );

  return response.data;
};

export const obtenerMonitoreoCalificacionesPeriodoActual = async () => {
  const response = await api.get("/calificaciones/monitoreo/periodo-actual");

  return response.data;
};

export const guardarCapturaMonitoreoCalificaciones = async (
  grupoMateriaId,
  calificaciones,
) => {
  const response = await api.post("/calificaciones/monitoreo/captura", {
    grupo_materia_id: grupoMateriaId,
    calificaciones,
  });

  return response.data;
};

export const guardarCapturaCalificaciones = async (
  grupoMateriaId,
  calificaciones,
) => {
  const response = await api.post("/calificaciones/captura", {
    grupo_materia_id: grupoMateriaId,
    calificaciones,
  });

  return response.data;
};

export const obtenerBoletaFinal = async ({ alumnoId, periodoId }) => {
  const response = await api.get("/calificaciones/boleta-final", {
    params: {
      alumno_id: alumnoId,
      periodo_id: periodoId,
    },
  });

  return normalizarLogos(response.data);
};

export const obtenerMiBoletaFinal = async ({ periodoId }) => {
  const response = await api.get("/calificaciones/boleta-final/me", {
    params: {
      periodo_id: periodoId,
    },
  });

  return normalizarLogos(response.data);
};

export const obtenerCuadroHonor = async ({ cuatrimestre, egresados }) => {
  const response = await api.get("/calificaciones/cuadro-honor", {
    params: egresados
      ? { egresados: true }
      : { cuatrimestre, egresados: false },
  });

  return response.data;
};

export const obtenerCalificacionesAlumno = async (alumnoId) => {
  const response = await api.get("/calificaciones/", {
    params: {
      alumno_id: alumnoId,
    },
  });

  return response.data;
};

// Parciales de todas las modalidades (id, nombre, porcentaje y modalidad).
export const obtenerParciales = async () => {
  const response = await api.get("/parciales/");

  return response.data;
};

export const obtenerCalificacionesGrupo = async (grupoId) => {
  const response = await api.get("/calificaciones/", {
    params: { grupo_id: grupoId },
  });

  return response.data;
};

export const obtenerPlazosCaptura = async () => {
  const response = await api.get("/calificaciones/plazos-captura");

  return response.data;
};

export const guardarPlazosCaptura = async (periodoId, ventanas) => {
  const response = await api.put("/calificaciones/plazos-captura", {
    id_periodo: periodoId,
    ventanas,
  });

  return response.data;
};

export const obtenerBitacoraCalificaciones = async (soloFueraDePlazo = false) => {
  const response = await api.get("/calificaciones/bitacora", {
    params: { limite: 50, solo_fuera_de_plazo: soloFueraDePlazo },
  });

  return response.data;
};
