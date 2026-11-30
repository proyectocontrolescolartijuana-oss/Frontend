import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  ImageRun,
  Packer,
  PageBorderDisplay,
  PageBorderOffsetFrom,
  PageBorderZOrder,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";

/* ========================================================================
 * Exportación de la constancia a Word (.docx)
 * Recibe los datos ya resueltos desde ConstanciaEstudios.jsx, así que los
 * textos fijos (teléfonos, dirección, etc.) se siguen editando en un solo lugar.
 * ====================================================================== */

const COLOR_BORDE = "0F6375";
const COLOR_CONTACTO = "174E63";
const COLOR_CAMPUS = "D1BC28";
const COLOR_WEB = "0B5A78";

const SERIF = "Times New Roman";
const SANS = "Arial";

// Tamaños en medios puntos (docx usa size = pt * 2)
const PT = (pt) => Math.round(pt * 2);

const ANCHO_TEXTO = 10240; // Letter (12240) - márgenes laterales (2 x 1000), en DXA

const SIN_BORDE = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
};

const TABLA_SIN_BORDES = {
  ...SIN_BORDE,
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
};

// Lee ancho y alto de un PNG desde su cabecera (IHDR). Si no es PNG, usa un valor por defecto.
const dimensionesPng = (bytes, porDefecto = { ancho: 1, alto: 1 }) => {
  const esPng =
    bytes.length > 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;

  if (!esPng) return porDefecto;

  const vista = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  return { ancho: vista.getUint32(16), alto: vista.getUint32(20) };
};

const parrafoVacio = (despuesTwips = 0) =>
  new Paragraph({ spacing: { before: 0, after: despuesTwips }, children: [] });

const linea = (texto, opciones = {}) =>
  new Paragraph({
    alignment: opciones.alineacion ?? AlignmentType.LEFT,
    spacing: { before: 0, after: 0, line: opciones.interlineado ?? 240 },
    children: [
      new TextRun({
        text: texto,
        font: opciones.fuente ?? SERIF,
        size: PT(opciones.tamano ?? 12),
        bold: opciones.negrita ?? false,
        italics: opciones.cursiva ?? false,
        color: opciones.color,
      }),
    ],
  });

/* ----------------------------- Encabezado ------------------------------ */

const crearEncabezado = ({
  encabezado,
  departamento,
  asunto,
  logoBytes,
  conFoto,
  fotoBytes,
}) => {
  const [nombre, ...resto] = encabezado;

  const institucion = [
    linea(nombre, {
      alineacion: AlignmentType.CENTER,
      tamano: 12.5,
      negrita: true,
      interlineado: 250,
    }),
    ...resto.map((texto) =>
      linea(texto, {
        alineacion: AlignmentType.CENTER,
        tamano: 9.8,
        negrita: true,
        interlineado: 250,
      }),
    ),
  ];

  // Logo a 2.82 in de ancho, conservando la proporción original
  const { ancho, alto } = dimensionesPng(logoBytes, { ancho: 940, alto: 360 });
  const logoAncho = Math.round(2.82 * 96);
  const logoAlto = Math.round((logoAncho * alto) / ancho);

  const celdaLogo = new TableCell({
    width: { size: 5258, type: WidthType.DXA },
    borders: SIN_BORDE,
    verticalAlign: conFoto ? VerticalAlign.TOP : VerticalAlign.CENTER,
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    children: [
      new Paragraph({
        spacing: { before: 0, after: 0 },
        children: [
          new ImageRun({
            type: "png",
            data: logoBytes,
            transformation: { width: logoAncho, height: logoAlto },
            altText: {
              title: "UNIFRONT",
              description: "Logotipo de UNIFRONT",
              name: "Logo",
            },
          }),
        ],
      }),
    ],
  });

  const bordeMeta = { style: BorderStyle.DASHED, size: 8, color: "222222" };

  const cuadroMeta = new Table({
    alignment: AlignmentType.RIGHT,
    width: { size: 4982, type: WidthType.DXA },
    columnWidths: [4982],
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 4982, type: WidthType.DXA },
            borders: {
              top: bordeMeta,
              bottom: bordeMeta,
              left: bordeMeta,
              right: bordeMeta,
            },
            margins: { top: 115, bottom: 115, left: 190, right: 190 },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0, line: 262 },
                children: [
                  new TextRun({ text: "Departamento: ", font: SERIF, size: PT(12), bold: true }),
                  new TextRun({ text: departamento, font: SERIF, size: PT(12) }),
                ],
              }),
              new Paragraph({
                spacing: { before: 0, after: 0, line: 262 },
                children: [
                  new TextRun({ text: "Asunto: ", font: SERIF, size: PT(12), bold: true }),
                  new TextRun({ text: asunto, font: SERIF, size: PT(12) }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // Word exige un párrafo después de una tabla anidada; este es mínimo
  const cierreCelda = new Paragraph({
    spacing: { before: 0, after: 0, line: 20, lineRule: "exact" },
    children: [new TextRun({ text: "", size: 2 })],
  });

  const celdaDerecha = new TableCell({
    width: { size: 4982, type: WidthType.DXA },
    borders: SIN_BORDE,
    verticalAlign: VerticalAlign.TOP,
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    children: [
      cuadroMeta,
      ...(conFoto ? [parrafoVacio(100), crearFoto(fotoBytes)] : []),
      cierreCelda,
    ],
  });

  const tabla = new Table({
    width: { size: ANCHO_TEXTO, type: WidthType.DXA },
    columnWidths: [5258, 4982],
    layout: TableLayoutType.FIXED,
    borders: TABLA_SIN_BORDES,
    rows: [new TableRow({ children: [celdaLogo, celdaDerecha] })],
  });

  return [...institucion, parrafoVacio(120), tabla];
};

/* ------------------------------- Fotografía ----------------------------- */

const crearFoto = (fotoBytes) => {
  // 2.5 cm x 3 cm (igual que la vista previa)
  const anchoDxa = 1417;
  const altoDxa = 1701;
  const borde = { style: BorderStyle.SINGLE, size: 10, color: "222222" };

  const contenido = fotoBytes
    ? new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 0 },
        children: [
          new ImageRun({
            type: "png",
            data: fotoBytes,
            // 2.5 cm = 94.5 px, 3 cm = 113.4 px; 3 px menos para que respete el borde
            transformation: { width: 91, height: 110 },
            altText: {
              title: "Fotografía",
              description: "Fotografía del alumno",
              name: "Foto",
            },
          }),
        ],
      })
    : parrafoVacio();

  return new Table({
    alignment: AlignmentType.RIGHT,
    width: { size: anchoDxa, type: WidthType.DXA },
    columnWidths: [anchoDxa],
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        height: { value: altoDxa, rule: "exact" },
        children: [
          new TableCell({
            width: { size: anchoDxa, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: borde, bottom: borde, left: borde, right: borde },
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
            children: [contenido],
          }),
        ],
      }),
    ],
  });
};

/* -------------------------------- Cuerpo -------------------------------- */

const parrafoJustificado = (runs, despues) =>
  new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { before: 0, after: despues, line: 283 },
    children: runs.map(
      ({ texto, negrita }) =>
        new TextRun({ text: texto, font: SERIF, size: PT(13.5), bold: !!negrita }),
    ),
  });

const crearCuerpo = ({ introduccion, alumno, descripcion, cierre, conFoto }) => [
  new Paragraph({
    spacing: { before: 0, after: conFoto ? 430 : 600 },
    children: [
      new TextRun({
        text: "A QUIEN CORRESPONDA",
        font: SERIF,
        size: PT(12),
        bold: true,
        italics: true,
      }),
    ],
  }),

  parrafoJustificado([{ texto: introduccion }], conFoto ? 330 : 446),

  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 360 },
    children: [
      new TextRun({ text: alumno, font: SANS, size: PT(19), bold: true }),
    ],
  }),

  parrafoJustificado(descripcion, conFoto ? 330 : 446),
  parrafoJustificado([{ texto: cierre }], conFoto ? 280 : 400),
];

const crearFirma = ({ director, cargoDirector, conFoto }) => [
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: conFoto ? 640 : 1000 },
    children: [
      new TextRun({
        text: "A T E N T A M E N T E",
        font: SERIF,
        size: PT(12.5),
        characterSpacing: 120,
      }),
    ],
  }),
  linea(director.toUpperCase(), {
    alineacion: AlignmentType.CENTER,
    tamano: 13.5,
  }),
  linea(cargoDirector, { alineacion: AlignmentType.CENTER, tamano: 13.5 }),
];

/* ------------------------------ Pie de página --------------------------- */

const crearPie = ({ contacto, copias, sitioWeb }) => {
  const [campus, ...restoContacto] = contacto;

  const izquierda = new TableCell({
    width: { size: 5000, type: WidthType.DXA },
    borders: SIN_BORDE,
    verticalAlign: VerticalAlign.BOTTOM,
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    children: [
      linea(campus, {
        fuente: SANS,
        tamano: 9,
        negrita: true,
        color: COLOR_CAMPUS,
        interlineado: 230,
      }),
      ...restoContacto.map((texto) =>
        linea(texto, {
          fuente: SANS,
          tamano: 9,
          negrita: true,
          color: COLOR_CONTACTO,
          interlineado: 230,
        }),
      ),
    ],
  });

  const derecha = new TableCell({
    width: { size: 5240, type: WidthType.DXA },
    borders: SIN_BORDE,
    verticalAlign: VerticalAlign.BOTTOM,
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    children: [
      ...copias.map((texto) =>
        linea(texto, {
          alineacion: AlignmentType.RIGHT,
          tamano: 7.2,
          interlineado: 200,
        }),
      ),
      parrafoVacio(160),
      linea(sitioWeb, {
        alineacion: AlignmentType.RIGHT,
        fuente: SANS,
        tamano: 16,
        negrita: true,
        color: COLOR_WEB,
      }),
    ],
  });

  return new Footer({
    children: [
      new Table({
        width: { size: ANCHO_TEXTO, type: WidthType.DXA },
        columnWidths: [5000, 5240],
        layout: TableLayoutType.FIXED,
        borders: TABLA_SIN_BORDES,
        rows: [new TableRow({ children: [izquierda, derecha] })],
      }),
    ],
  });
};

/* ------------------------------- Documento ------------------------------ */

export const crearDocumentoConstancia = (datos) => {
  const borde = { style: BorderStyle.DOUBLE, size: 18, color: COLOR_BORDE, space: 10 };

  return new Document({
    creator: "UNIFRONT",
    title: datos.titulo ?? "Constancia de Estudios",
    styles: {
      default: { document: { run: { font: SERIF, size: PT(13.5) } } },
    },
    sections: [
      {
        properties: {
          page: {
            // Carta
            size: { width: 12240, height: 15840 },
            margin: {
              top: 800,
              bottom: 1900,
              left: 1000,
              right: 1000,
              header: 400,
              footer: 560,
            },
            borders: {
              pageBorders: {
                display: PageBorderDisplay.ALL_PAGES,
                offsetFrom: PageBorderOffsetFrom.PAGE,
                zOrder: PageBorderZOrder.FRONT,
              },
              pageBorderTop: borde,
              pageBorderBottom: borde,
              pageBorderLeft: borde,
              pageBorderRight: borde,
            },
          },
        },
        footers: { default: crearPie(datos) },
        children: [
          ...crearEncabezado(datos),
          parrafoVacio(datos.conFoto ? 60 : 200),
          ...crearCuerpo(datos),
          ...crearFirma(datos),
        ],
      },
    ],
  });
};

export const generarConstanciaWord = async (datos) => {
  const documento = crearDocumentoConstancia(datos);

  return Packer.toBlob(documento);
};

// Descarga un Blob sin depender de librerías externas
export const descargarBlob = (blob, nombreArchivo) => {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");

  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
};