// ==================== STORAGE CENTRALIZADO ====================
// Prefijo para todas las keys de localStorage
const PREFIX = 'cv-';

// Tipos de datos
export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  avatar?: string;
  authProvider: 'email' | 'google' | 'github';
  modulosActivos: ModuloActivo;
  createdAt: string;
}

export interface ModuloActivo {
  personal: boolean;
  familia: boolean;
  negocio: boolean;
}

export interface CuentaBancaria {
  id: string;
  banco: string;
  tipo: 'debito' | 'credito' | 'ahorro';
  ultimos4: string;
  alias: string;
  saldo: number;
  limite?: number;
  color: string;
  modulo: 'personal' | 'familia' | 'negocio';
}

export interface Transaccion {
  id: string;
  tipo: 'ingreso' | 'gasto' | 'transferencia' | 'pago';
  monto: number;
  descripcion: string;
  categoria: string;
  fecha: string;
  cuentaOrigen?: string;
  cuentaDestino?: string;
  estado: 'pendiente' | 'completada' | 'cancelada';
  modulo: 'personal' | 'familia' | 'negocio';
}

export interface Recordatorio {
  id: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string;
  categoria: string;
  recurrencia: 'una-vez' | 'diario' | 'semanal' | 'mensual' | 'anual';
  completado: boolean;
  prioridad: 'baja' | 'media' | 'alta';
  modulo: 'personal' | 'familia' | 'negocio';
  miembroId?: string; // Para recordatorios de familia
  notificado?: boolean;
}

export interface MiembroFamilia {
  id: string;
  nombre: string;
  relacion: string;
  edad: number;
  avatar?: string;
  color: string;
}

export interface Medicamento {
  id: string;
  nombre: string;
  dosis: string;
  horarios: string[];
  miembroId: string;
  fechaInicio: string;
  fechaFin?: string;
  activo: boolean;
}

export interface CitaMedica {
  id: string;
  titulo: string;
  doctor: string;
  especialidad: string;
  fecha: string;
  hora: string;
  ubicacion: string;
  notas?: string;
  miembroId?: string;
  modulo: 'personal' | 'familia';
}

export interface MetaAhorro {
  id: string;
  nombre: string;
  meta: number;
  actual: number;
  fechaInicio: string;
  fechaMeta: string;
  icono: string;
  color: string;
  modulo: 'personal' | 'familia' | 'negocio';
}

export interface Reunion {
  id: string;
  titulo: string;
  fecha: string;
  hora: string;
  duracion: number;
  participantes: string[];
  ubicacion?: string;
  enlace?: string;
  notas?: string;
  status: 'pendiente' | 'completada' | 'cancelada';
}

export interface Proveedor {
  id: string;
  nombre: string;
  empresa: string;
  telefono: string;
  email: string;
  categoria: string;
  notas?: string;
}

export interface Entrega {
  id: string;
  descripcion: string;
  cliente?: string;
  fechaCreacion: string;
  fechaEntrega: string;
  status: 'pendiente' | 'en-proceso' | 'completado';
  monto?: number;
}

export interface Hackathon {
  id: string;
  nombre: string;
  fecha: string;
  fechaFin: string;
  equipo: string[];
  status: 'inscrito' | 'en-progreso' | 'completado' | 'ganador';
  premio?: string;
  proyecto?: string;
  enlace?: string;
}

export interface GitHubRepo {
  id: string;
  nombre: string;
  descripcion?: string;
  issues: number;
  prs: number;
  ultimoCommit: string;
  enlace: string;
}

export interface PagoProgramado {
  id: string;
  servicio: string;
  monto: number;
  cuentaId: string;
  fechaPago: string;
  recurrencia: 'unica' | 'semanal' | 'quincenal' | 'mensual';
  status: 'programado' | 'pendiente-aprobacion' | 'pagado' | 'rechazado';
  ultimoPago?: string;
}

export interface AccionAgente {
  id: string;
  tipo: 'pago' | 'conflicto' | 'meta' | 'recordatorio' | 'github';
  mensaje: string;
  prioridad: 'baja' | 'media' | 'alta' | 'urgente';
  fecha: string;
  datos?: Record<string, unknown>;
  resuelta: boolean;
}

export interface EventoCalendario {
  id: string;
  titulo: string;
  fecha: string;
  hora?: string;
  horaFin?: string;
  tipo: 'recordatorio' | 'cita' | 'reunion' | 'pago' | 'entrega' | 'hackathon' | 'personal';
  modulo: 'personal' | 'familia' | 'negocio';
  color: string;
  descripcion?: string;
}

// ==================== FUNCIONES DE STORAGE ====================

function getKey(key: string): string {
  return `${PREFIX}${key}`;
}

export function get<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(getKey(key));
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function set<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getKey(key), JSON.stringify(value));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

export function remove(key: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(getKey(key));
}

export function clear(): void {
  if (typeof window === 'undefined') return;
  Object.keys(localStorage)
    .filter(key => key.startsWith(PREFIX))
    .forEach(key => localStorage.removeItem(key));
}

// ==================== HELPERS DE DATOS ====================

export const storage = {
  // Usuario
  getUsuario: () => get<Usuario | null>('usuario', null),
  setUsuario: (usuario: Usuario) => set('usuario', usuario),
  clearUsuario: () => remove('usuario'),

  // Cuentas bancarias
  getCuentas: () => get<CuentaBancaria[]>('cuentas', []),
  setCuentas: (cuentas: CuentaBancaria[]) => set('cuentas', cuentas),

  // Transacciones
  getTransacciones: () => get<Transaccion[]>('transacciones', []),
  setTransacciones: (tx: Transaccion[]) => set('transacciones', tx),

  // Recordatorios
  getRecordatorios: () => get<Recordatorio[]>('recordatorios', []),
  setRecordatorios: (rec: Recordatorio[]) => set('recordatorios', rec),

  // Miembros familia
  getMiembros: () => get<MiembroFamilia[]>('miembros', []),
  setMiembros: (m: MiembroFamilia[]) => set('miembros', m),

  // Medicamentos
  getMedicamentos: () => get<Medicamento[]>('medicamentos', []),
  setMedicamentos: (m: Medicamento[]) => set('medicamentos', m),

  // Citas médicas
  getCitas: () => get<CitaMedica[]>('citas', []),
  setCitas: (c: CitaMedica[]) => set('citas', c),

  // Metas de ahorro
  getMetas: () => get<MetaAhorro[]>('metas', []),
  setMetas: (m: MetaAhorro[]) => set('metas', m),

  // Reuniones (negocio)
  getReuniones: () => get<Reunion[]>('reuniones', []),
  setReuniones: (r: Reunion[]) => set('reuniones', r),

  // Proveedores
  getProveedores: () => get<Proveedor[]>('proveedores', []),
  setProveedores: (p: Proveedor[]) => set('proveedores', p),

  // Entregas
  getEntregas: () => get<Entrega[]>('entregas', []),
  setEntregas: (e: Entrega[]) => set('entregas', e),

  // Hackathones
  getHackathones: () => get<Hackathon[]>('hackathones', []),
  setHackathones: (h: Hackathon[]) => set('hackathones', h),

  // GitHub repos (simulado)
  getGitHubRepos: () => get<GitHubRepo[]>('github-repos', []),
  setGitHubRepos: (r: GitHubRepo[]) => set('github-repos', r),
  isGitHubConnected: () => get<boolean>('github-connected', false),
  setGitHubConnected: (c: boolean) => set('github-connected', c),
  getGitHubUsername: () => get<string>('github-username', ''),
  setGitHubUsername: (u: string) => set('github-username', u),

  // Pagos programados
  getPagosProgramados: () => get<PagoProgramado[]>('pagos-programados', []),
  setPagosProgramados: (p: PagoProgramado[]) => set('pagos-programados', p),

  // Acciones del agente
  getAccionesAgente: () => get<AccionAgente[]>('acciones-agente', []),
  setAccionesAgente: (a: AccionAgente[]) => set('acciones-agente', a),

  // Eventos calendario
  getEventos: () => get<EventoCalendario[]>('eventos', []),
  setEventos: (e: EventoCalendario[]) => set('eventos', e),

  // Conexión bancaria
  getBancoConectado: () => get<string | null>('banco-conectado', null),
  setBancoConectado: (b: string | null) => set('banco-conectado', b),
};

// ==================== NOTIFICACIONES ====================

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  
  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

export function scheduleNotification(
  titulo: string, 
  opciones: NotificationOptions & { scheduledTime?: Date }
): void {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const { scheduledTime, ...notifOptions } = opciones;
  
  if (scheduledTime) {
    const delay = scheduledTime.getTime() - Date.now();
    if (delay > 0) {
      setTimeout(() => {
        new Notification(titulo, notifOptions);
      }, delay);
    }
  } else {
    new Notification(titulo, notifOptions);
  }
}

// ==================== SERVICE WORKER ====================

export async function registerServiceWorker(): Promise<void> {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('SW registered:', registration.scope);
    } catch (error) {
      console.error('SW registration failed:', error);
    }
  }
}

export default storage;
