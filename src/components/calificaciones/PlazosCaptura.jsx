import { useEffect, useState } from "react";
import { CalendarClock, Lock, Save, Unlock } from "lucide-react";

import {
  guardarPlazosCaptura,
  obtenerPlazosCaptura,
} from "../../services/calificacionesService";
import BitacoraCalificaciones from "./BitacoraCalificaciones";

const ESTILO_ESTADO = {
  ABIERTA: "border-emerald-200 bg-emerald-50 text-emerald-800",
  CERRADA: "border-red-200 bg-red-50 text-red-800",
  POR_ABRIR: "border-amber-200 bg-amber-50 text-amber-800",
  SIN_VENTANA: "border-slate-200 bg-slate-50 text-slate-600",
};

const ETIQUETA_ESTADO = {
  ABIERTA: "Abierto",
  CERRADA: "Cerrado",
  POR_ABRIR: "Aún no abre",
  SIN_VENTANA: "Sin definir",
};

// El input datetime-local necesita "2026-11-24T23:59".
const aValorInput = (valor) => (valor ? String(valor).slice(0, 16) : "");

const mensajeError = (error) => {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).filter(Boolean).join(" | ");
  }

  return "No se pudieron guardar los plazos.";
};

export default function PlazosCaptura() {
  const [datos, setDatos] = useState(null);
  const [valores, setValores] = useState({});
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargar = async () => {
    setError("");
    setCargando(true);

    try {
      const respuesta = await obtenerPlazosCaptura();
      setDatos(respuesta);

      const iniciales = {};
      respuesta.ventanas?.forEach((ventana) => {
        iniciales[ventana.id_parcial] = {
          apertura: aValorInput(ventana.fecha_apertura),
          cierre: aValorInput(ventana.fecha_cierre),
        };
      });
      setValores(iniciales);
    } catch (errorPeticion) {
      setError(mensajeError(errorPeticion));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      cargar();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleChange = (idParcial, campo, valor) => {
    setValores((previo) => ({
      ...previo,
      [idParcial]: { ...previo[idParcial], [campo]: valor },
    }));
  };

  const handleGuardar = async () => {
    setMensaje("");
    setError("");

    const ventanas = Object.entries(valores)
      .filter(([, valor]) => valor?.apertura && valor?.cierre)
      .map(([idParcial, valor]) => ({
        id_parcial: Number(idParcial),
        fecha_apertura: valor.apertura,
        fecha_cierre: valor.cierre,
      }));

    if (ventanas.length === 0) {
      setError("Captura la fecha de apertura y la de cierre.");
      return;
    }

    const invalida = ventanas.find(
      (ventana) => ventana.fecha_cierre <= ventana.fecha_apertura,
    );

    if (invalida) {
      setError("La fecha de cierre debe ser posterior a la de apertura.");
      return;
    }

    try {
      setGuardando(true);

      const respuesta = await guardarPlazosCaptura(datos.id_periodo, ventanas);
      setDatos(respuesta);
      setMensaje("Plazos guardados.");
    } catch (errorPeticion) {
      setError(mensajeError(errorPeticion));
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Cargando plazos de captura...</p>
      </section>
    );
  }

  if (!datos) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-red-700">{error || "Sin periodo activo."}</p>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-900">
            <CalendarClock size={20} className="text-blue-600" />
            Plazos de captura
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Fuera de estas fechas los docentes no pueden registrar ni modificar
            calificaciones. Periodo: {datos.periodo}
          </p>
        </div>

        <button
          type="button"
          onClick={handleGuardar}
          disabled={guardando}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={18} />
          {guardando ? "Guardando..." : "Guardar plazos"}
        </button>
      </header>

      {error && (
        <p className="border-b border-red-100 bg-red-50 px-5 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      {mensaje && (
        <p className="border-b border-emerald-100 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700">
          {mensaje}
        </p>
      )}

      <div className="divide-y divide-slate-100">
        {datos.ventanas?.map((ventana) => (
          <div
            key={ventana.id_parcial}
            className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-end"
          >
            <div className="lg:w-56">
              <p className="font-semibold text-slate-900">{ventana.parcial}</p>
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${
                  ESTILO_ESTADO[ventana.estado] || ESTILO_ESTADO.SIN_VENTANA
                }`}
              >
                {ventana.estado === "ABIERTA" ? (
                  <Unlock size={12} />
                ) : (
                  <Lock size={12} />
                )}
                {ETIQUETA_ESTADO[ventana.estado] || ventana.estado}
              </span>
            </div>

            <label className="flex-1 text-sm">
              <span className="font-medium text-slate-600">Abre el</span>
              <input
                type="datetime-local"
                value={valores[ventana.id_parcial]?.apertura || ""}
                onChange={(evento) =>
                  handleChange(
                    ventana.id_parcial,
                    "apertura",
                    evento.target.value,
                  )
                }
                className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label className="flex-1 text-sm">
              <span className="font-medium text-slate-600">Cierra el</span>
              <input
                type="datetime-local"
                value={valores[ventana.id_parcial]?.cierre || ""}
                onChange={(evento) =>
                  handleChange(
                    ventana.id_parcial,
                    "cierre",
                    evento.target.value,
                  )
                }
                className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>
          </div>
        ))}
      </div>

      {/* El historial va dentro de la misma tarjeta, debajo de las fechas. */}
      <BitacoraCalificaciones incrustado />
    </section>
  );
}
