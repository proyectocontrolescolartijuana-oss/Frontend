export default function InfoLine({ label, value, destacado = false }) {
  return (
    <div className="certificado-info-line">
      <span className="certificado-info-label">{label}: </span>
      <span
        className={`certificado-info-value${
          destacado ? " certificado-info-value-alerta" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}
