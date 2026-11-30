import { useEffect, useState } from "react";
import { History, RefreshCw } from "lucide-react";

import { obtenerBitacoraCalificaciones } from "../../services/calificacionesService";

const formatearFecha = (valor) => {
  if (!valor) return "";

  const fecha = new Date(valor);

  return fecha.toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const mostrarCalificacion = (valor) =>
  valor === null || valor === undefined ? "—" : valor;

export default function BitacoraCalificaciones({ incrustado = false }) {
  const [registros, setRegistros] = useState([]);
  const [soloFueraDePlazo, setSoloFueraDePlazo] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = async (filtro) => {
    setError("");
    setCargando(true);

    try {
      setRegistros(await obtenerBitacoraCalificaciones(filtro));
    } catch {
      setError("No se pudo cargar el historial de cambios.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      cargar(soloFueraDePlazo);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [soloFueraDePlazo]);

  return (
    <section
      className={
        incrustado
          ? "border-t border-slate-200"
          : "rounded-lg border border-slate-200 bg-white shadow-sm"
      }
    >
      <header
        className={`flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between ${
          incrustado ? "px-5 py-3" : "border-b border-slate-200 px-5 py-4"
        }`}
      >
        <div>
          <h2
            className={`flex items-center gap-2 font-semibold text-slate-900 ${
              incrustado ? "text-base" : "text-xl"
            }`}
          >
            <History size={incrustado ? 17 : 20} className="text-blue-600" />
            Historial de cambios
          </h2>
          <p
            className={`mt-0.5 text-slate-500 ${
              incrustado ? "text-xs" : "mt-1 text-sm"
            }`}
          >
            Qué cambió, quién lo hizo y a qué hora. Los cambios hechos después
            del cierre aparecen marcados.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 lg:text-sm">
            <input
              type="checkbox"
              checked={soloFueraDePlazo}
              onChange={(evento) => setSoloFueraDePlazo(evento.target.checked)}
              className="h-4 w-4 rounded border-slate-300"
            />
            Solo fuera de plazo
          </label>

          <button
            type="button"
            onClick={() => cargar(soloFueraDePlazo)}
            disabled={cargando}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 lg:text-sm"
          >
            <RefreshCw size={15} />
            Actualizar
          </button>
        </div>
      </header>

      {error && (
        <p className="border-b border-red-100 bg-red-50 px-5 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      {cargando && (
        <p className="px-5 py-6 text-center text-sm text-slate-500">
          Cargando historial...
        </p>
      )}

      {!cargando && registros.length === 0 && (
        <p className="px-5 py-6 text-center text-sm text-slate-500">
          {soloFueraDePlazo
            ? "No hay cambios hechos fuera de plazo."
            : "Todavía no hay cambios registrados."}
        </p>
      )}

      {!cargando && registros.length > 0 && (
        <div
          className={incrustado ? "max-h-80 overflow-auto" : "overflow-x-auto"}
        >
          <table className="min-w-full text-xs lg:text-sm">
            <thead className="sticky top-0 bg-slate-50">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">
                  Fecha
                </th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">
                  Alumno
                </th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">
                  Materia
                </th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">
                  Parcial
                </th>
                <th className="px-4 py-2 text-center font-semibold text-slate-600">
                  Antes
                </th>
                <th className="px-4 py-2 text-center font-semibold text-slate-600">
                  Después
                </th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">
                  Quién
                </th>
              </tr>
            </thead>

            <tbody>
              {registros.map((registro) => (
                <tr
                  key={registro.id_bitacora}
                  className={`border-t border-slate-100 ${
                    registro.fuera_de_plazo ? "bg-red-50" : ""
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-2 text-slate-600">
                    {formatearFecha(registro.fecha_modificacion)}
                  </td>
                  <td className="px-4 py-2">
                    <p className="font-semibold text-slate-900">
                      {registro.alumno || "Sin dato"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {registro.matricula}
                    </p>
                  </td>
                  <td className="px-4 py-2 text-slate-600">
                    {registro.materia}
                  </td>
                  <td className="px-4 py-2 text-slate-600">
                    {registro.parcial}
                  </td>
                  <td className="px-4 py-2 text-center font-semibold text-slate-500">
                    {mostrarCalificacion(registro.calificacion_anterior)}
                  </td>
                  <td className="px-4 py-2 text-center font-bold text-slate-900">
                    {mostrarCalificacion(registro.calificacion_nueva)}
                  </td>
                  <td className="px-4 py-2">
                    <p className="text-slate-700">{registro.modificado_por}</p>
                    {registro.fuera_de_plazo && (
                      <span className="mt-1 inline-flex rounded-md border border-red-200 bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                        Fuera de plazo
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
