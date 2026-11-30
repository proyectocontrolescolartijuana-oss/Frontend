export const ORDINALES = [
  "Primero",
  "Segundo",
  "Tercero",
  "Cuarto",
  "Quinto",
  "Sexto",
  "Séptimo",
  "Octavo",
  "Noveno",
  "Décimo",
  "Décimo primero",
  "Décimo segundo",
];

export const periodoATexto = (periodo) => {
  const numero = Number(periodo);

  if (Number.isInteger(numero) && numero >= 1 && numero <= ORDINALES.length) {
    return ORDINALES[numero - 1];
  }

  return periodo ? String(periodo) : "—";
};

export const formatCreditos = (value) => {
  const numero = Number(value);

  if (!Number.isFinite(numero)) return "";

  return new Intl.NumberFormat("es-MX", {
    maximumFractionDigits: 3,
  }).format(numero);
};

const CALIFICACION_APROBATORIA = 70;

const OPORTUNIDADES = {
  2: "2ª oportunidad",
  3: "3ª oportunidad",
  4: "4ª oportunidad",
};

// Observaciones claras en lugar de abreviaturas. "tono" define el color.
export const OBSERVACIONES = {
  PENDIENTE: { texto: "Pendiente", tono: "neutral" },
  EN_CURSO: { texto: "En curso", tono: "neutral" },
  NO_ACREDITADA: { texto: "No acreditada", tono: "error" },
  EQUIVALENCIA: { texto: "Equivalencia", tono: "neutral" },
  APROBADO: { texto: "Acreditada", tono: "ok" },
  REPROBADO: { texto: "No acreditada", tono: "error" },
  NP: { texto: "No presentó", tono: "error" },
};

const SIN_OBSERVACION = { texto: "", tono: "neutral" };

const formatCalificacion = (value) =>
  value === null || value === undefined || value === "" ? "" : value;

const formatFecha = (value) => {
  if (!value) return "";

  const [anio, mes, dia] = String(value).split("-");

  return anio && mes && dia ? `${dia}/${mes}/${anio}` : String(value);
};

const aproboExtraordinario = (materia) =>
  materia?.extraordinario?.estatus === "APROBADO";

export const getExtraordinariosPorMateria = (datos) => {
  const porMateria = new Map();

  (Array.isArray(datos?.extraordinarios) ? datos.extraordinarios : []).forEach(
    (extra) => {
      const lista = porMateria.get(extra.id_materia) || [];
      lista.push(extra);
      porMateria.set(extra.id_materia, lista);
    },
  );

  porMateria.forEach((lista) =>
    lista.sort((a, b) => Number(a.intento || 0) - Number(b.intento || 0)),
  );

  return porMateria;
};

const filaExtraordinario = (base, extra, orden) => ({
  ...base,
  orden,
  esExtraordinario: true,
  ciclo: "Extraordinario",
  cicloDetalle: [
    OPORTUNIDADES[extra.intento] ||
      (extra.intento ? `${extra.intento}ª oportunidad` : ""),
    formatFecha(extra.fecha_examen),
  ].filter(Boolean),
  calificacion:
    extra.estatus === "NP" ? "NP" : formatCalificacion(extra.calificacion),
  calificacionReprobada: extra.estatus !== "APROBADO",
  observacion: OBSERVACIONES[extra.estatus] || SIN_OBSERVACION,
});

export const getRvoeCarrera = (datos) => datos?.rvoe || "";

export const getAlumno = (datos) => {
  if (!datos) return null;

  return {
    curp: datos.curp || "",
    nombre: [datos.primer_apellido, datos.segundo_apellido, datos.nombre]
      .filter(Boolean)
      .join(" "),
    matricula: datos.matricula || "",
    numeroControl: datos.numero_control || "",
  };
};

export const getHistorial = (datos) =>
  Array.isArray(datos?.historial) ? datos.historial : [];

export const getMaterias = (historial) =>
  historial.flatMap((cuatrimestre) => cuatrimestre.materias || []);

export const getCertificado = (datos, historial) => {
  if (!datos) return null;

  const todasMaterias = getMaterias(historial);
  const materiasCursadas = todasMaterias.filter((materia) => {
    const calificacion = Number(materia.calificacion_final);

    return Number.isFinite(calificacion) && calificacion > 0;
  });
  const totalCreditos =
    Number(datos.total_creditos_plan) ||
    todasMaterias.reduce((suma, m) => suma + (Number(m.creditos) || 0), 0);

  const aprobadas = new Map();
  todasMaterias.forEach((m) => {
    if (Number(m.calificacion_final) >= CALIFICACION_APROBATORIA || aproboExtraordinario(m)) {
      aprobadas.set(m.id_materia ?? m.asignatura, m);
    }
  });
  const creditosCursados = [...aprobadas.values()].reduce(
    (suma, m) => suma + (Number(m.creditos) || 0),
    0,
  );
  // Lo que le falta al alumno para completar los creditos de la carrera.
  const creditosFaltantes = Math.max(0, totalCreditos - creditosCursados);
  // Si ya no le falta nada, el documento es un certificado total.
  const carreraConcluida = totalCreditos > 0 && creditosFaltantes < 0.005;

  const promedio = materiasCursadas.length
    ? materiasCursadas.reduce(
        (suma, materia) => suma + (Number(materia.calificacion_final) || 0),
        0,
      ) / materiasCursadas.length
    : 0;

  return {
    licenciatura: datos.carrera || "",
    claveLicenciatura: getRvoeCarrera(datos),
    asignaturasCursadas: materiasCursadas.length,
    creditosCursados: formatCreditos(creditosCursados),
    creditosFaltantes: formatCreditos(creditosFaltantes),
    carreraConcluida,
    totalAsignaturas: Number(datos.total_asignaturas_plan) || todasMaterias.length,
    totalCreditos: formatCreditos(totalCreditos),
    promedioGeneral: materiasCursadas.length ? promedio.toFixed(2) : "",
    folioSep: "-",
    documento: carreraConcluida
      ? "Certificado Total de Estudios"
      : "Certificado Parcial de Estudios",
    tipoPlan: "Cuatrimestral",
    modalidad: "Escolarizada",
    fechaExpedicion: new Date().toLocaleDateString("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
  };
};

export const getGruposCuatrimestre = (historial, extrasPorMateria = new Map()) => {
  const grupos = new Map();

  historial.forEach((cuatrimestre) => {
    const periodoNum = cuatrimestre.cuatrimestre || 0;
    const key = String(periodoNum);

    if (!grupos.has(key)) {
      grupos.set(key, {
        periodoNum,
        periodo: periodoATexto(periodoNum),
        filas: [],
      });
    }

    (cuatrimestre.materias || []).forEach((materia) => {
      const pendiente = materia.tipo_acreditacion === "PENDIENTE";
      const extras = extrasPorMateria.get(materia.id_materia) || [];
      const reprobada =
        materia.calificacion_final !== null &&
        materia.calificacion_final !== undefined &&
        Number(materia.calificacion_final) < CALIFICACION_APROBATORIA;

      let observacion = SIN_OBSERVACION;
      if (pendiente) observacion = OBSERVACIONES.PENDIENTE;
      else if (
        materia.calificacion_final === null ||
        materia.calificacion_final === undefined
      )
        observacion = OBSERVACIONES.EN_CURSO;
      else if (reprobada) observacion = OBSERVACIONES.NO_ACREDITADA;
      else if (materia.tipo_acreditacion === "EQ")
        observacion = OBSERVACIONES.EQUIVALENCIA;

      const fila = {
        periodoNum,
        periodo: periodoATexto(periodoNum),
        ciclo: cuatrimestre.periodo_escolar || "—",
        cicloDetalle: [],
        asignatura: materia.asignatura,
        creditos: materia.creditos,
        calificacion: formatCalificacion(materia.calificacion_final),
        calificacionReprobada: reprobada,
        observacion,
        pendiente,
        orden: 0,
        esExtraordinario: false,
      };

      grupos.get(key).filas.push(fila);

      // Cada extraordinario va justo debajo de su materia.
      extras.forEach((extra, index) => {
        grupos.get(key).filas.push(filaExtraordinario(fila, extra, index + 1));
      });
    });
  });

  return [...grupos.values()]
    .map((grupo) => ({
      ...grupo,
      filas: grupo.filas.sort((a, b) => {
        if (a.pendiente !== b.pendiente) return a.pendiente ? 1 : -1;

        return (
          String(a.asignatura).localeCompare(String(b.asignatura)) ||
          a.orden - b.orden
        );
      }),
    }))
    .sort((a, b) => Number(a.periodoNum) - Number(b.periodoNum));
};

export const getCuatrimestreClassName = (periodoNum) =>
  Number(periodoNum) % 2 === 1
    ? "certificado-cuatrimestre-azul"
    : "certificado-cuatrimestre-blanco";
