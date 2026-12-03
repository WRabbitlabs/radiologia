// Lo que falta por validar con el centro. Cada pregunta es una placa del tórax del cierre.
export interface Pregunta {
  /** Nombre corto: así aparece en el mensaje. */
  clave: string;
  texto: string;
  opciones: string[];
  detalle: string;
}

export const PREGUNTAS: Pregunta[] = [
  { clave: 'Equipos', texto: '¿Qué equipos tienen hoy?', opciones: ['Rayos X', 'Ecografía', 'Otros'], detalle: 'Marcas y modelos, si los tiene a la mano' },
  { clave: 'Formatos', texto: '¿En qué formato salen los estudios?', opciones: ['DICOM', 'JPG o PNG', 'Video', 'Placa o papel'], detalle: 'Cómo los sacan del equipo' },
  { clave: 'Conexión', texto: '¿Los equipos están conectados entre sí?', opciones: ['En red', 'A un PACS', 'Sin conexión'], detalle: 'El PACS es el servidor de imágenes, si tienen uno' },
  { clave: 'Estudios al día', texto: '¿Cuántos estudios hacen en un día?', opciones: ['Menos de 20', 'De 20 a 50', 'De 50 a 100', 'Más de 100'], detalle: 'También sirve el dato del mes o del año' },
  { clave: 'Peso de un estudio', texto: '¿Cuánto pesa un estudio?', opciones: ['Menos de 50 MB', 'De 50 a 500 MB', 'Más de 500 MB'], detalle: 'El más pesado que recuerden' },
  { clave: 'Historial', texto: '¿Cuántos años de estudios guardan?', opciones: ['De 1 a 3', 'De 4 a 10', 'Más de 10'], detalle: 'Desde qué año' },
  { clave: 'Dónde están', texto: '¿En cuántos computadores y discos están?', opciones: ['Hasta 5', 'De 6 a 15', 'Más de 15'], detalle: 'Cuente también las memorias' },
  { clave: 'Internet', texto: '¿Cómo es el internet del centro?', opciones: ['Fibra', 'De otro tipo', 'Se cae con frecuencia'], detalle: 'Velocidad, si la conoce' },
  { clave: 'Personas', texto: '¿Cuántas personas usarían el sistema?', opciones: ['Hasta 10', 'De 11 a 30', 'Más de 30'], detalle: 'Médicos, técnicos y administrativos' },
  { clave: 'Excel', texto: '¿Qué llevan en Excel?', opciones: ['Pacientes', 'Estudios', 'Pagos', 'Inventario', 'Turnos'], detalle: 'Otra cosa que lleven ahí' },
  { clave: 'Lo primero', texto: '¿Qué quieren ordenar primero?', opciones: ['Pacientes', 'Estudios', 'Inventario', 'Reportes'], detalle: 'El proceso que más tiempo les quita' },
  { clave: 'Entrega', texto: '¿Cómo reciben sus estudios los pacientes externos?', opciones: ['Impresos', 'En CD o USB', 'Por WhatsApp', 'Por correo'], detalle: 'Quién los entrega' },
  { clave: 'Permisos', texto: '¿Quién puede ver, cambiar, descargar y compartir?', opciones: ['Está definido', 'Falta definirlo', 'Hoy todos pueden'], detalle: 'Quién lo autoriza' },
  { clave: 'Presupuesto', texto: '¿Tienen un presupuesto previsto?', opciones: ['Sí', 'Lo están definiendo', 'Todavía no'], detalle: 'Solo si quiere compartirlo' },
  { clave: 'Respaldo', texto: '¿Cómo respaldan hoy la información?', opciones: ['En discos', 'En la nube', 'No hay respaldo', 'No se sabe'], detalle: '¿Alguna vez han recuperado una copia?' },
];

export const DESPUES = 'Lo vemos en la reunión';
