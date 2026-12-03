export type IdModulo = 'pacientes' | 'estudios' | 'usuarios' | 'inventario' | 'administracion' | 'datos';

export interface Modulo {
  id: IdModulo;
  nombre: string;
  frase: string;
  funciones: (string | { texto: string; nota: string })[];
}

const PENDIENTE = 'Por confirmar con sus equipos';

export const MODULOS: Modulo[] = [
  {
    id: 'pacientes',
    nombre: 'Pacientes',
    frase: 'Una ficha por persona, con todo lo que se ha hecho en el centro.',
    funciones: [
      'Registro y consulta de pacientes',
      'Datos de identificación y de contacto',
      'Historial de estudios, del más reciente al más antiguo',
      'Búsqueda por nombre, documento o teléfono, según el permiso de cada quien',
      'Aviso cuando un paciente parece estar repetido',
      'Importación de los registros actuales, con revisión previa',
    ],
  },
  {
    id: 'estudios',
    nombre: 'Estudios e imágenes',
    frase: 'Cada radiografía y cada ecografía, unida a su paciente.',
    funciones: [
      'Búsqueda por paciente, fecha o tipo de estudio',
      'Estudios anteriores a la mano para comparar',
      'Estado de cada estudio, desde que se recibe hasta que se entrega',
      'Registro de quién lo cargó y quién lo abrió',
      { texto: 'Visor en el navegador, sin instalar programas', nota: PENDIENTE },
      { texto: 'Conexión directa con los equipos por DICOM', nota: PENDIENTE },
    ],
  },
  {
    id: 'usuarios',
    nombre: 'Médicos y usuarios',
    frase: 'Cada persona entra con su cuenta y ve lo que le corresponde.',
    funciones: [
      'Perfiles para médicos, técnicos y administración',
      'Permisos separados para ver, modificar, descargar y compartir',
      'Un espacio de trabajo propio para cada perfil',
      'Registro de quién hizo qué y cuándo',
      'Cuentas que se crean, se suspenden y se retiran',
      'La cédula puede identificar a la persona, pero no basta para entrar',
    ],
  },
  {
    id: 'inventario',
    nombre: 'Inventario',
    frase: 'Lo que hay, lo que falta y quién movió cada cosa.',
    funciones: [
      'Catálogo de insumos y productos',
      'Existencias al día',
      'Entradas y salidas con responsable',
      'Historial de cada movimiento',
      'Aviso cuando algo baja del mínimo',
      'Reportes básicos de consumo',
    ],
  },
  {
    id: 'administracion',
    nombre: 'Administración y reportes',
    frase: 'La operación completa en un solo tablero.',
    funciones: [
      'Panel general del centro',
      'Indicadores de la operación',
      'Reportes de pacientes y de estudios',
      'Seguimiento de lo que está pendiente',
      'Exportación de información, solo con permiso',
    ],
  },
  {
    id: 'datos',
    nombre: 'Bases de datos y migración',
    frase: 'Lo que hoy está en Excel, revisado y en su lugar.',
    funciones: [
      'Revisión de los archivos actuales',
      'Repetidos e inconsistencias a la vista',
      'Los mismos campos para todos los registros',
      'Importación por partes, validada por su equipo',
      'Lista de lo que no se pudo importar, para corregirlo',
      'Ninguna migración se promete perfecta: se comprueba con ustedes',
    ],
  },
];
