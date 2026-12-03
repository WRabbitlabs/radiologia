// Tres incidentes simulados. Nada de esto ocurre en un sistema real.
export interface Incidente {
  id: 'servidor' | 'borrado' | 'copia';
  boton: string;
  /** Los cuatro pasos de la recuperación, en orden. */
  pasos: [string, string, string, string];
  cierre: string;
}

export const INCIDENTES: Incidente[] = [
  {
    id: 'servidor',
    boton: 'Se daña el servidor principal',
    pasos: [
      'El sistema avisa que el almacenamiento principal no responde.',
      'Se revisan las copias y se elige la más reciente que esté completa.',
      'Los estudios vuelven desde la copia a un equipo sano.',
      'Se comprueba que estén todos y se abre el sistema otra vez.',
    ],
    cierre: 'Se podría perder lo trabajado después de la última copia. Por eso se define con ustedes cada cuánto se copia.',
  },
  {
    id: 'borrado',
    boton: 'Alguien borra un estudio',
    pasos: [
      'Queda registrado quién lo borró y a qué hora.',
      'Se busca ese estudio en la copia más reciente.',
      'Vuelve solo ese estudio, sin tocar los demás.',
      'Se comprueba que abre y que sigue unido a su paciente.',
    ],
    cierre: 'Un disco espejo no habría servido: también habría borrado el estudio. Una copia con historial, sí.',
  },
  {
    id: 'copia',
    boton: 'Una copia sale dañada',
    pasos: [
      'La revisión automática encuentra diferencias en una copia.',
      'Esa copia se descarta. El trabajo diario no se detiene.',
      'Se hace de nuevo desde el almacenamiento principal.',
      'Se restaura una muestra para confirmar que sirve.',
    ],
    cierre: 'Una copia que nunca se ha restaurado no da seguridad. Por eso se prueban con calendario.',
  },
];

export const CONTROLES = [
  { nombre: 'Entrada segura', texto: 'Usuario, contraseña y un segundo paso para los perfiles que ven información sensible.' },
  { nombre: 'Permisos por perfil', texto: 'Cada persona ve, modifica, descarga o comparte solo lo que le corresponde.' },
  { nombre: 'Registro de actividad', texto: 'Quién abrió, cambió o entregó un estudio, y cuándo.' },
  { nombre: 'Información cifrada', texto: 'Al viajar por la red y al quedar guardada.' },
  { nombre: 'Sesiones que se cierran', texto: 'Un computador olvidado no queda abierto a cualquiera.' },
  { nombre: 'Monitoreo y avisos', texto: 'El sistema avisa si falta espacio o si una copia no se hizo.' },
  { nombre: 'Conservación y eliminación', texto: 'Cuánto tiempo se guarda cada cosa y cómo se elimina.' },
  { nombre: 'Datos de salud', texto: 'La ley los trata como sensibles: se piden con autorización y se usan solo para lo acordado.' },
];
