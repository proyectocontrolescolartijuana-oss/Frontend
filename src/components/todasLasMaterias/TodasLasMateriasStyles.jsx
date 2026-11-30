export default function TodasLasMateriasStyles() {
  return (
    <style>
      {`
        .certificado-documento {
          color: #111;
          font-family: Arial;
          font-size: 8pt;
          line-height: 1.3;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .certificado-documento,
        .certificado-documento * {
          box-sizing: border-box;
        }

        .certificado-hoja {
          width: 8.5in;
          min-height: 11in;
          padding: 0.4in 0.5in;
          background: #fff;
        }

        .certificado-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.3in;
          border-bottom: 2px solid #1c3f6e;
          padding-bottom: 0.12in;
          margin-bottom: 0.18in;
        }

        .certificado-logo {
          display: block;
          height: 0.68in;
          width: auto;
          object-fit: contain;
        }

        .certificado-header-right {
          text-align: right;
          line-height: 1.35;
        }

        .certificado-header-doc {
          font-size: 11pt;
          font-weight: 700;
          color: #1c3f6e;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }

        .certificado-header-title {
          font-size: 9pt;
          font-weight: 700;
          color: #111;
        }

        .certificado-header-sub {
          font-size: 7.5pt;
          color: #555;
        }

        .certificado-info-grid {
          display: grid;
          grid-template-columns: 1.1fr 1.3fr 1fr;
          column-gap: 0.22in;
          margin-bottom: 0.18in;
        }

        .certificado-info-col {
          font-size: 7.5pt;
        }

        .certificado-info-col-title {
          font-weight: 700;
          font-size: 8pt;
          color: #111;
          margin-bottom: 0.04in;
          letter-spacing: 0.2px;
          text-decoration: underline;
        }

        .certificado-info-col-title-hidden {
          font-size: 8pt;
          margin-bottom: 0.04in;
          visibility: hidden;
        }

        .certificado-info-line {
          padding: 0.01in 0;
          line-height: 1.5;
        }

        .certificado-info-label {
          color: #111;
          font-weight: 700;
        }

        .certificado-info-value {
          color: #111;
          font-weight: 400;
        }

        .certificado-info-value-alerta {
          color: #b91c1c;
          font-weight: 700;
        }

        .certificado-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 7.5pt;
        }

        .certificado-table th {
          background: #1c3f6e;
          color: #fff;
          padding: 0.04in 0.04in;
          text-align: center;
          border: 1px solid #14304f;
          font-weight: 600;
        }

        .certificado-table td {
          padding: 0.03in 0.04in;
          border: 1px solid #d6d6d6;
        }

        .certificado-table .center {
          text-align: center;
        }

        .certificado-table .left {
          text-align: left;
        }

        .certificado-cuatrimestre-header td {
          font-weight: 700;
          text-transform: uppercase;
          border-color: #14304f;
        }

        .certificado-cuatrimestre-azul td,
        .certificado-cuatrimestre-azul.certificado-cuatrimestre-header td {
          background: #e8f0fb;
        }

        .certificado-cuatrimestre-blanco td,
        .certificado-cuatrimestre-blanco.certificado-cuatrimestre-header td {
          background: #fff;
        }

        .certificado-table td.certificado-periodo {
          font-weight: 700;
          color: #1c3f6e;
          vertical-align: middle;
          border-color: #b9c7da;
        }

        .certificado-ciclo {
          white-space: nowrap;
        }

        .certificado-ciclo-detalle {
          font-size: 6.5pt;
          color: #555;
          font-style: normal;
        }

        .certificado-fila-extra td:not(.certificado-periodo) {
          font-style: italic;
        }

        .certificado-calif-reprobada {
          color: #b91c1c;
          font-weight: 700;
        }

        .certificado-obs {
          font-weight: 600;
          font-style: normal;
        }

        .certificado-obs-ok {
          color: #166534;
        }

        .certificado-obs-error {
          color: #b91c1c;
        }

        .certificado-obs-neutral {
          color: #475569;
        }

        .certificado-extra-nota {
          margin-top: 0.06in;
          font-size: 7pt;
          color: #555;
          font-style: italic;
        }

        .certificado-empty {
          padding: 0.3in 0;
          text-align: center;
          color: #64748b;
          font-size: 9pt;
        }

        @media print {
          html,
          body,
          #root {
            width: 8.5in;
            min-height: 11in;
            margin: 0;
          }

          body * {
            visibility: hidden;
          }

          #certificado-preview,
          #certificado-preview * {
            visibility: visible;
          }

          #certificado-preview {
            position: absolute;
            top: 0;
            left: 0;
            width: 8.5in;
            min-height: 11in;
            margin: 0;
            box-shadow: none;
          }

          @page {
            size: letter portrait;
            margin: 0;
          }
        }
      `}
    </style>
  );
}
