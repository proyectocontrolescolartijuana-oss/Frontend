import logoUnifront from "../../assets/UnifrontLogoAzul.png";
import InfoLine from "./InfoLine";
import {
  formatCreditos,
  getCuatrimestreClassName,
} from "./todasLasMateriasUtils";

export default function TodasLasMateriasDocument({
  alumno,
  certificado,
  datos,
  gruposCuatrimestre,
  loading,
}) {
  const tieneExtraordinarios = gruposCuatrimestre.some((grupo) =>
    grupo.filas.some((fila) => fila.esExtraordinario),
  );

  return (
    <article
      id="certificado-preview"
      className="certificado-hoja certificado-documento mx-auto shadow-sm"
    >
      <header className="certificado-header">
        <img
          className="certificado-logo"
          src={logoUnifront}
          alt="UNIFRONT - Colegio Ensenada"
        />

        <div className="certificado-header-right">
          <div className="certificado-header-doc">
            {certificado?.documento || "Certificado Alumno"}
          </div>
          {certificado?.licenciatura && (
            <div className="certificado-header-title">
              {certificado.licenciatura}
            </div>
          )}
          {certificado?.claveLicenciatura && (
            <div className="certificado-header-sub">
              RVOE: {certificado.claveLicenciatura}
            </div>
          )}
        </div>
      </header>

      {!datos && (
        <div className="certificado-empty">
          {loading ? "Cargando..." : "Busca un alumno para ver el certificado."}
        </div>
      )}

      {datos && (
        <>
          <div className="certificado-info-grid">
            <div className="certificado-info-col">
              <div className="certificado-info-col-title">DATOS DEL ALUMNO</div>
              <InfoLine label="CURP" value={alumno.curp} />
              <InfoLine label="NOMBRE" value={alumno.nombre} />
              <InfoLine label="MATRÍCULA" value={alumno.matricula} />
              <InfoLine label="NO. CONTROL" value={alumno.numeroControl} />
            </div>

            <div className="certificado-info-col">
              <div className="certificado-info-col-title">
                DATOS DEL CERTIFICADO
              </div>
              <InfoLine
                label="ASIGNATURAS CURSADAS"
                value={certificado.asignaturasCursadas}
              />
              <InfoLine
                label="TOTAL DE ASIGNATURAS"
                value={certificado.totalAsignaturas}
              />
              <InfoLine
                label="CRÉDITOS CURSADOS"
                value={certificado.creditosCursados}
              />
              <InfoLine
                label="TOTAL DE CRÉDITOS"
                value={certificado.totalCreditos}
              />
              <InfoLine
                label="CRÉDITOS FALTANTES"
                value={certificado.creditosFaltantes}
                destacado={!certificado.carreraConcluida}
              />
              <InfoLine
                label="PROMEDIO GENERAL"
                value={certificado.promedioGeneral}
              />
            </div>

            <div className="certificado-info-col">
              <div className="certificado-info-col-title">
                DATOS DEL DOCUMENTO
              </div>
              <InfoLine label="TIPO DE PLAN" value={certificado.tipoPlan} />
              <InfoLine label="MODALIDAD" value={certificado.modalidad} />
              <InfoLine
                label="FECHA DE EXPEDICIÓN"
                value={certificado.fechaExpedicion}
              />
            </div>
          </div>

          <table className="certificado-table">
            <thead>
              <tr>
                <th style={{ width: "10%" }}>PERIODO</th>
                <th style={{ width: "20%" }}>CICLO ESCOLAR</th>
                <th style={{ width: "34%", textAlign: "left" }}>ASIGNATURA</th>
                <th style={{ width: "8%" }}>CRÉDITOS</th>
                <th style={{ width: "12%" }}>CALIFICACIÓN</th>
                <th style={{ width: "16%" }}>OBSERVACIÓN</th>
              </tr>
            </thead>
            <tbody>
              {gruposCuatrimestre.map((grupo) => (
                <GroupRows
                  key={grupo.periodoNum}
                  className={getCuatrimestreClassName(grupo.periodoNum)}
                  grupo={grupo}
                />
              ))}
            </tbody>
          </table>

          {tieneExtraordinarios && (
            <div className="certificado-extra-nota">
              Las asignaturas presentadas en examen extraordinario aparecen en
              cursiva, debajo de la calificación ordinaria.
            </div>
          )}
        </>
      )}
    </article>
  );
}

function GroupRows({ className, grupo }) {
  return (
    <>
      {grupo.filas.map((fila, index) => (
        <tr
          key={`${fila.periodoNum}-${fila.asignatura}-${index}`}
          className={`${className}${
            fila.esExtraordinario ? " certificado-fila-extra" : ""
          }`}
        >
          {index === 0 && (
            <td
              className="center certificado-periodo"
              rowSpan={grupo.filas.length}
            >
              {grupo.periodo}
            </td>
          )}
          <td className="center certificado-ciclo">
            {fila.ciclo}
            {fila.cicloDetalle.map((detalle) => (
              <div key={detalle} className="certificado-ciclo-detalle">
                {detalle}
              </div>
            ))}
          </td>
          <td className="left">{fila.asignatura}</td>
          <td className="center">{formatCreditos(fila.creditos)}</td>
          <td
            className={`center${
              fila.calificacionReprobada ? " certificado-calif-reprobada" : ""
            }`}
          >
            {fila.calificacion}
          </td>
          <td
            className={`center certificado-obs certificado-obs-${fila.observacion.tono}`}
          >
            {fila.observacion.texto}
          </td>
        </tr>
      ))}
    </>
  );
}
