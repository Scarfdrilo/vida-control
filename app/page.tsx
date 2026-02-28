"use client";

import { useState, useEffect } from "react";

// ==================== TIPOS ====================
interface Usuario {
  id: string;
  nombre: string;
  email: string;
  avatar?: string;
  plan: "individual" | "familiar";
  ingresoMensual: number;
  metaAhorro: number;
  ahorroActual: number;
}

interface Recordatorio {
  id: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string;
  categoria: "pagos" | "familia" | "salud" | "finanzas" | "hogar" | "trabajo" | "escuela" | "comida";
  subcategoria?: string;
  recurrencia: "unico" | "diario" | "semanal" | "quincenal" | "mensual" | "anual";
  monto?: number;
  completado: boolean;
  alertaDiaAntes: boolean;
  prioridad: "baja" | "media" | "alta";
  tipo: "gasto" | "ingreso" | "recordatorio";
  hijo?: string;
}

interface Hijo {
  id: string;
  nombre: string;
  edad: number;
  escuela?: string;
  grado?: string;
}

interface CicloMenstrual {
  ultimoPeriodo: string;
  duracionCiclo: number;
  duracionPeriodo: number;
}

interface PlanAhorro {
  nombre: string;
  meta: number;
  actual: number;
  fechaInicio: string;
  fechaMeta: string;
}

// ==================== DATOS INICIALES ====================
const recordatoriosIniciales: Recordatorio[] = [
  {
    id: "1",
    titulo: "Netflix",
    descripcion: "Pago mensual de streaming",
    fecha: "2026-03-01",
    hora: "09:00",
    categoria: "pagos",
    recurrencia: "mensual",
    monto: 199,
    completado: false,
    alertaDiaAntes: true,
    prioridad: "media",
    tipo: "gasto",
  },
  {
    id: "2",
    titulo: "Gimnasio",
    descripcion: "Mensualidad SmartFit",
    fecha: "2026-03-05",
    hora: "10:00",
    categoria: "pagos",
    recurrencia: "mensual",
    monto: 699,
    completado: false,
    alertaDiaAntes: true,
    prioridad: "alta",
    tipo: "gasto",
  },
  {
    id: "3",
    titulo: "Sueldo quincenal",
    descripcion: "Depósito de nómina",
    fecha: "2026-03-15",
    hora: "08:00",
    categoria: "finanzas",
    recurrencia: "quincenal",
    monto: 12000,
    completado: false,
    alertaDiaAntes: false,
    prioridad: "alta",
    tipo: "ingreso",
  },
  {
    id: "4",
    titulo: "Súper semanal",
    descripcion: "Compra de despensa saludable",
    fecha: "2026-03-07",
    hora: "11:00",
    categoria: "comida",
    recurrencia: "semanal",
    monto: 1200,
    completado: false,
    alertaDiaAntes: true,
    prioridad: "media",
    tipo: "gasto",
  },
];

const recetasSaludables = [
  { nombre: "🥗 Ensalada mediterránea", calorias: 320, tiempo: "15 min", ingredientes: ["Lechuga", "Tomate", "Pepino", "Aceitunas", "Queso feta"] },
  { nombre: "🍗 Pollo a la plancha", calorias: 280, tiempo: "20 min", ingredientes: ["Pechuga de pollo", "Limón", "Hierbas", "Verduras"] },
  { nombre: "🐟 Salmón al horno", calorias: 350, tiempo: "25 min", ingredientes: ["Salmón", "Espárragos", "Limón", "Ajo"] },
  { nombre: "🥣 Bowl de quinoa", calorias: 400, tiempo: "20 min", ingredientes: ["Quinoa", "Aguacate", "Huevo", "Espinacas"] },
  { nombre: "🌮 Tacos de pescado", calorias: 380, tiempo: "25 min", ingredientes: ["Pescado blanco", "Col", "Crema", "Tortillas"] },
];

const plantillasAhorro = [
  { nombre: "50/30/20", descripcion: "50% necesidades, 30% deseos, 20% ahorro", icono: "📊" },
  { nombre: "Método Kakeibo", descripcion: "Sistema japonés de ahorro consciente", icono: "🎌" },
  { nombre: "Reto 52 semanas", descripcion: "Ahorra incrementalmente cada semana", icono: "📈" },
  { nombre: "Sobres de efectivo", descripcion: "Divide tu dinero en categorías", icono: "✉️" },
  { nombre: "No Spend Days", descripcion: "Días sin gastar nada", icono: "🚫" },
];

// Iconos y colores
const iconosCategorias: Record<string, string> = {
  pagos: "💳",
  familia: "👨‍👩‍👧‍👦",
  salud: "💊",
  finanzas: "📈",
  hogar: "🏠",
  trabajo: "💼",
  escuela: "🎒",
  comida: "🥗",
};

const coloresCategorias: Record<string, string> = {
  pagos: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  familia: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  salud: "bg-green-500/20 text-green-400 border-green-500/30",
  finanzas: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  hogar: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  trabajo: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  escuela: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  comida: "bg-lime-500/20 text-lime-400 border-lime-500/30",
};

// ==================== COMPONENTE PRINCIPAL ====================
export default function Home() {
  // Estado de autenticación
  const [autenticado, setAutenticado] = useState(false);
  const [vistaAuth, setVistaAuth] = useState<"login" | "registro" | "plan">("login");
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  
  // Formularios de auth
  const [formAuth, setFormAuth] = useState({ email: "", password: "", nombre: "" });
  const [planSeleccionado, setPlanSeleccionado] = useState<"individual" | "familiar">("individual");
  
  // Estado principal
  const [recordatorios, setRecordatorios] = useState<Recordatorio[]>(recordatoriosIniciales);
  const [hijos, setHijos] = useState<Hijo[]>([]);
  const [ciclo, setCiclo] = useState<CicloMenstrual>({ ultimoPeriodo: "", duracionCiclo: 28, duracionPeriodo: 5 });
  const [planesAhorro, setPlanesAhorro] = useState<PlanAhorro[]>([]);
  
  // Navegación
  const [seccionActual, setSeccionActual] = useState<"dashboard" | "calendario" | "finanzas" | "familia" | "salud" | "comida" | "ajustes">("dashboard");
  const [mostrarModal, setMostrarModal] = useState<string | null>(null);
  const [periodoReporte, setPeriodoReporte] = useState<"semana" | "quincena" | "mes">("mes");
  
  // Nuevo recordatorio
  const [nuevoRecordatorio, setNuevoRecordatorio] = useState<Partial<Recordatorio>>({
    titulo: "",
    descripcion: "",
    fecha: new Date().toISOString().split("T")[0],
    hora: "09:00",
    categoria: "pagos",
    recurrencia: "mensual",
    monto: undefined,
    alertaDiaAntes: true,
    prioridad: "media",
    tipo: "gasto",
  });

  // Cargar datos del localStorage
  useEffect(() => {
    const usuarioGuardado = localStorage.getItem("vidacontrol-usuario");
    const recordatoriosGuardados = localStorage.getItem("vidacontrol-recordatorios");
    const hijosGuardados = localStorage.getItem("vidacontrol-hijos");
    const cicloGuardado = localStorage.getItem("vidacontrol-ciclo");
    const ahorrosGuardados = localStorage.getItem("vidacontrol-ahorros");
    
    if (usuarioGuardado) {
      setUsuario(JSON.parse(usuarioGuardado));
      setAutenticado(true);
    }
    if (recordatoriosGuardados) setRecordatorios(JSON.parse(recordatoriosGuardados));
    if (hijosGuardados) setHijos(JSON.parse(hijosGuardados));
    if (cicloGuardado) setCiclo(JSON.parse(cicloGuardado));
    if (ahorrosGuardados) setPlanesAhorro(JSON.parse(ahorrosGuardados));
  }, []);

  // Guardar en localStorage
  useEffect(() => {
    if (usuario) localStorage.setItem("vidacontrol-usuario", JSON.stringify(usuario));
    localStorage.setItem("vidacontrol-recordatorios", JSON.stringify(recordatorios));
    localStorage.setItem("vidacontrol-hijos", JSON.stringify(hijos));
    localStorage.setItem("vidacontrol-ciclo", JSON.stringify(ciclo));
    localStorage.setItem("vidacontrol-ahorros", JSON.stringify(planesAhorro));
  }, [usuario, recordatorios, hijos, ciclo, planesAhorro]);

  // ==================== FUNCIONES DE AUTH ====================
  const handleLogin = (metodo: "email" | "google" | "github") => {
    if (metodo === "email" && (!formAuth.email || !formAuth.password)) return;
    
    // Simular login
    const nuevoUsuario: Usuario = {
      id: Date.now().toString(),
      nombre: formAuth.nombre || formAuth.email.split("@")[0] || "Usuario",
      email: formAuth.email || `user_${metodo}@example.com`,
      plan: "individual",
      ingresoMensual: 0,
      metaAhorro: 0,
      ahorroActual: 0,
    };
    
    setUsuario(nuevoUsuario);
    setVistaAuth("plan");
  };

  const handleSeleccionarPlan = () => {
    if (usuario) {
      setUsuario({ ...usuario, plan: planSeleccionado });
      setAutenticado(true);
    }
  };

  const handleRegistro = () => {
    if (!formAuth.email || !formAuth.password || !formAuth.nombre) return;
    
    const nuevoUsuario: Usuario = {
      id: Date.now().toString(),
      nombre: formAuth.nombre,
      email: formAuth.email,
      plan: "individual",
      ingresoMensual: 0,
      metaAhorro: 0,
      ahorroActual: 0,
    };
    
    setUsuario(nuevoUsuario);
    setVistaAuth("plan");
  };

  const handleLogout = () => {
    setAutenticado(false);
    setUsuario(null);
    localStorage.removeItem("vidacontrol-usuario");
  };

  // ==================== FUNCIONES DE DATOS ====================
  const hoy = new Date().toISOString().split("T")[0];
  
  // Cálculos financieros
  const calcularFinanzas = () => {
    const ahora = new Date();
    let fechaInicio = new Date();
    
    if (periodoReporte === "semana") {
      fechaInicio.setDate(ahora.getDate() - 7);
    } else if (periodoReporte === "quincena") {
      fechaInicio.setDate(ahora.getDate() - 15);
    } else {
      fechaInicio.setMonth(ahora.getMonth() - 1);
    }
    
    const fechaInicioStr = fechaInicio.toISOString().split("T")[0];
    
    const gastos = recordatorios
      .filter(r => r.tipo === "gasto" && r.monto && r.fecha >= fechaInicioStr && r.fecha <= hoy)
      .reduce((sum, r) => sum + (r.monto || 0), 0);
    
    const ingresos = recordatorios
      .filter(r => r.tipo === "ingreso" && r.monto && r.fecha >= fechaInicioStr && r.fecha <= hoy)
      .reduce((sum, r) => sum + (r.monto || 0), 0);
    
    const gastosPorCategoria = recordatorios
      .filter(r => r.tipo === "gasto" && r.monto && r.fecha >= fechaInicioStr)
      .reduce((acc, r) => {
        acc[r.categoria] = (acc[r.categoria] || 0) + (r.monto || 0);
        return acc;
      }, {} as Record<string, number>);
    
    return { gastos, ingresos, balance: ingresos - gastos, gastosPorCategoria };
  };

  const finanzas = calcularFinanzas();

  // Calcular días fértiles
  const calcularCiclo = () => {
    if (!ciclo.ultimoPeriodo) return null;
    
    const ultimoPeriodo = new Date(ciclo.ultimoPeriodo);
    const ovulacion = new Date(ultimoPeriodo);
    ovulacion.setDate(ultimoPeriodo.getDate() + ciclo.duracionCiclo - 14);
    
    const fertilInicio = new Date(ovulacion);
    fertilInicio.setDate(ovulacion.getDate() - 5);
    
    const fertilFin = new Date(ovulacion);
    fertilFin.setDate(ovulacion.getDate() + 1);
    
    const proximoPeriodo = new Date(ultimoPeriodo);
    proximoPeriodo.setDate(ultimoPeriodo.getDate() + ciclo.duracionCiclo);
    
    return { ovulacion, fertilInicio, fertilFin, proximoPeriodo };
  };

  const infoCiclo = calcularCiclo();

  // Pendientes de hoy
  const pendientesHoy = recordatorios.filter(r => r.fecha === hoy && !r.completado);

  // Agregar recordatorio
  const agregarRecordatorio = () => {
    if (!nuevoRecordatorio.titulo || !nuevoRecordatorio.fecha) return;
    
    const nuevo: Recordatorio = {
      id: Date.now().toString(),
      titulo: nuevoRecordatorio.titulo || "",
      descripcion: nuevoRecordatorio.descripcion || "",
      fecha: nuevoRecordatorio.fecha || hoy,
      hora: nuevoRecordatorio.hora || "09:00",
      categoria: nuevoRecordatorio.categoria as Recordatorio["categoria"] || "pagos",
      recurrencia: nuevoRecordatorio.recurrencia as Recordatorio["recurrencia"] || "mensual",
      monto: nuevoRecordatorio.monto,
      completado: false,
      alertaDiaAntes: nuevoRecordatorio.alertaDiaAntes ?? true,
      prioridad: nuevoRecordatorio.prioridad as Recordatorio["prioridad"] || "media",
      tipo: nuevoRecordatorio.tipo as Recordatorio["tipo"] || "gasto",
      hijo: nuevoRecordatorio.hijo,
    };
    
    setRecordatorios([...recordatorios, nuevo]);
    setMostrarModal(null);
    setNuevoRecordatorio({
      titulo: "",
      descripcion: "",
      fecha: hoy,
      hora: "09:00",
      categoria: "pagos",
      recurrencia: "mensual",
      monto: undefined,
      alertaDiaAntes: true,
      prioridad: "media",
      tipo: "gasto",
    });
  };

  const toggleCompletado = (id: string) => {
    setRecordatorios(recordatorios.map(r => r.id === id ? { ...r, completado: !r.completado } : r));
  };

  const eliminarRecordatorio = (id: string) => {
    setRecordatorios(recordatorios.filter(r => r.id !== id));
  };

  // Agregar hijo
  const [nuevoHijo, setNuevoHijo] = useState({ nombre: "", edad: 0, escuela: "", grado: "" });
  
  const agregarHijo = () => {
    if (!nuevoHijo.nombre) return;
    setHijos([...hijos, { ...nuevoHijo, id: Date.now().toString() }]);
    setNuevoHijo({ nombre: "", edad: 0, escuela: "", grado: "" });
    setMostrarModal(null);
  };

  // Agregar plan de ahorro
  const [nuevoPlanAhorro, setNuevoPlanAhorro] = useState({ nombre: "", meta: 0, fechaMeta: "" });
  
  const agregarPlanAhorro = () => {
    if (!nuevoPlanAhorro.nombre || !nuevoPlanAhorro.meta) return;
    setPlanesAhorro([...planesAhorro, {
      ...nuevoPlanAhorro,
      actual: 0,
      fechaInicio: hoy,
    }]);
    setNuevoPlanAhorro({ nombre: "", meta: 0, fechaMeta: "" });
    setMostrarModal(null);
  };

  // ==================== PANTALLA DE AUTH ====================
  if (!autenticado) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">VidaControl</h1>
            <p className="text-gray-300">Tu asistente personal inteligente</p>
          </div>

          {vistaAuth === "plan" ? (
            // Selección de plan
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 animate-fade-in">
              <h2 className="text-2xl font-bold text-white text-center mb-6">Elige tu plan</h2>
              
              <div className="space-y-4">
                <button
                  onClick={() => setPlanSeleccionado("individual")}
                  className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                    planSeleccionado === "individual"
                      ? "border-indigo-400 bg-indigo-500/20"
                      : "border-white/20 hover:border-white/40"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-4xl">🧑</span>
                    <div>
                      <p className="font-bold text-white text-lg">Individual</p>
                      <p className="text-gray-300 text-sm">
                        Finanzas, salud, calendario de ciclo, recordatorios y más
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setPlanSeleccionado("familiar")}
                  className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                    planSeleccionado === "familiar"
                      ? "border-pink-400 bg-pink-500/20"
                      : "border-white/20 hover:border-white/40"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-4xl">👨‍👩‍👧‍👦</span>
                    <div>
                      <p className="font-bold text-white text-lg">Familiar</p>
                      <p className="text-gray-300 text-sm">
                        Todo lo individual + gestión de hijos, escuela, actividades
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <button
                onClick={handleSeleccionarPlan}
                className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-medium hover:opacity-90 transition-all"
              >
                Continuar →
              </button>
            </div>
          ) : (
            // Login / Registro
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 animate-fade-in">
              <div className="flex mb-6">
                <button
                  onClick={() => setVistaAuth("login")}
                  className={`flex-1 py-2 text-center font-medium transition-all ${
                    vistaAuth === "login"
                      ? "text-white border-b-2 border-indigo-400"
                      : "text-gray-400"
                  }`}
                >
                  Iniciar Sesión
                </button>
                <button
                  onClick={() => setVistaAuth("registro")}
                  className={`flex-1 py-2 text-center font-medium transition-all ${
                    vistaAuth === "registro"
                      ? "text-white border-b-2 border-indigo-400"
                      : "text-gray-400"
                  }`}
                >
                  Registrarse
                </button>
              </div>

              {vistaAuth === "registro" && (
                <input
                  type="text"
                  placeholder="Tu nombre"
                  value={formAuth.nombre}
                  onChange={(e) => setFormAuth({ ...formAuth, nombre: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 mb-4 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-400"
                />
              )}

              <input
                type="email"
                placeholder="correo@ejemplo.com"
                value={formAuth.email}
                onChange={(e) => setFormAuth({ ...formAuth, email: e.target.value })}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 mb-4 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-400"
              />

              <input
                type="password"
                placeholder="Contraseña"
                value={formAuth.password}
                onChange={(e) => setFormAuth({ ...formAuth, password: e.target.value })}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 mb-4 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-400"
              />

              <button
                onClick={() => vistaAuth === "login" ? handleLogin("email") : handleRegistro()}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-medium hover:opacity-90 transition-all mb-4"
              >
                {vistaAuth === "login" ? "Entrar" : "Crear cuenta"}
              </button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/20"></div>
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-transparent px-4 text-gray-400 text-sm">o continúa con</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleLogin("google")}
                  className="flex items-center justify-center gap-2 bg-white/10 border border-white/20 rounded-xl py-3 hover:bg-white/20 transition-all"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M5.27 9.76A7.08 7.08 0 0 1 12 5.05c1.72 0 3.28.63 4.5 1.66l3.35-3.35A11.95 11.95 0 0 0 12 0C7.39 0 3.4 2.6 1.39 6.41l3.88 3.35z"/>
                    <path fill="#4285F4" d="M23.54 12.27c0-.91-.08-1.79-.22-2.64H12v5h6.47c-.3 1.48-1.14 2.73-2.4 3.58l3.86 3c2.26-2.09 3.6-5.17 3.6-8.94z"/>
                    <path fill="#FBBC05" d="M5.27 14.24A7.12 7.12 0 0 1 4.91 12c0-.79.13-1.54.36-2.24L1.39 6.4A11.95 11.95 0 0 0 0 12c0 2 .49 3.89 1.39 5.59l3.88-3.35z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.94-2.91l-3.86-3c-1.08.72-2.45 1.16-4.08 1.16a7.08 7.08 0 0 1-6.73-4.99l-3.88 3.35C3.4 21.4 7.39 24 12 24z"/>
                  </svg>
                  <span className="text-white">Google</span>
                </button>

                <button
                  onClick={() => handleLogin("github")}
                  className="flex items-center justify-center gap-2 bg-white/10 border border-white/20 rounded-xl py-3 hover:bg-white/20 transition-all"
                >
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.43 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                  </svg>
                  <span className="text-white">GitHub</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== APP PRINCIPAL ====================
  return (
    <div className="min-h-screen flex bg-[#0a0a0f]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#12121a] border-r border-white/5 p-4 flex flex-col">
        {/* Usuario */}
        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
            {usuario?.nombre?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-white truncate">{usuario?.nombre}</p>
            <p className="text-xs text-gray-500 capitalize">{usuario?.plan}</p>
          </div>
        </div>

        {/* Navegación */}
        <nav className="space-y-1 flex-1">
          {[
            { id: "dashboard", icono: "📊", nombre: "Dashboard" },
            { id: "calendario", icono: "📅", nombre: "Calendario" },
            { id: "finanzas", icono: "💰", nombre: "Finanzas" },
            ...(usuario?.plan === "familiar" ? [{ id: "familia", icono: "👨‍👩‍👧", nombre: "Familia" }] : []),
            { id: "salud", icono: "❤️", nombre: "Salud" },
            { id: "comida", icono: "🥗", nombre: "Comida" },
            { id: "ajustes", icono: "⚙️", nombre: "Ajustes" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setSeccionActual(item.id as typeof seccionActual)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                seccionActual === item.id
                  ? "bg-indigo-500/20 text-indigo-400"
                  : "text-gray-400 hover:bg-white/5"
              }`}
            >
              <span>{item.icono}</span>
              <span>{item.nombre}</span>
            </button>
          ))}
        </nav>

        {/* Botón nuevo */}
        <button
          onClick={() => setMostrarModal("recordatorio")}
          className="mt-4 w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-medium hover:opacity-90 transition-all flex items-center justify-center gap-2"
        >
          <span className="text-xl">+</span> Nuevo
        </button>

        {/* Cerrar sesión */}
        <button
          onClick={handleLogout}
          className="mt-2 text-gray-500 text-sm hover:text-gray-300 transition-all"
        >
          Cerrar sesión
        </button>
      </aside>

      {/* Contenido */}
      <main className="flex-1 p-6 overflow-auto">
        {/* ========== DASHBOARD ========== */}
        {seccionActual === "dashboard" && (
          <div className="animate-fade-in space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-white">Hola, {usuario?.nombre?.split(" ")[0]} 👋</h1>
                <p className="text-gray-500">
                  {new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })}
                </p>
              </div>
            </div>

            {/* Alertas */}
            {pendientesHoy.length > 0 && (
              <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🔔</span>
                  <div>
                    <p className="font-medium text-orange-400">
                      {pendientesHoy.length} pendiente(s) para hoy
                    </p>
                    <p className="text-sm text-gray-400">
                      {pendientesHoy.slice(0, 3).map(p => p.titulo).join(", ")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-[#12121a] rounded-xl p-5 border border-white/5">
                <p className="text-gray-500 text-sm">Balance del mes</p>
                <p className={`text-2xl font-bold mt-1 ${finanzas.balance >= 0 ? "text-green-400" : "text-red-400"}`}>
                  ${finanzas.balance.toLocaleString()}
                </p>
              </div>
              <div className="bg-[#12121a] rounded-xl p-5 border border-white/5">
                <p className="text-gray-500 text-sm">Ingresos</p>
                <p className="text-2xl font-bold mt-1 text-green-400">${finanzas.ingresos.toLocaleString()}</p>
              </div>
              <div className="bg-[#12121a] rounded-xl p-5 border border-white/5">
                <p className="text-gray-500 text-sm">Gastos</p>
                <p className="text-2xl font-bold mt-1 text-red-400">${finanzas.gastos.toLocaleString()}</p>
              </div>
              <div className="bg-[#12121a] rounded-xl p-5 border border-white/5">
                <p className="text-gray-500 text-sm">Pendientes</p>
                <p className="text-2xl font-bold mt-1 text-white">
                  {recordatorios.filter(r => !r.completado).length}
                </p>
              </div>
            </div>

            {/* Próximos recordatorios */}
            <div className="bg-[#12121a] rounded-xl border border-white/5">
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <h3 className="font-semibold text-white">Próximos recordatorios</h3>
              </div>
              <div className="divide-y divide-white/5 max-h-96 overflow-auto">
                {recordatorios
                  .filter(r => !r.completado)
                  .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime())
                  .slice(0, 5)
                  .map(r => (
                    <div key={r.id} className="p-4 flex items-center gap-4 hover:bg-white/5 transition-all">
                      <button
                        onClick={() => toggleCompletado(r.id)}
                        className="w-5 h-5 rounded-full border-2 border-gray-500 hover:border-indigo-400 transition-all"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${coloresCategorias[r.categoria]}`}>
                            {iconosCategorias[r.categoria]}
                          </span>
                          {r.tipo === "ingreso" && <span className="text-xs text-green-400">↑ Ingreso</span>}
                          {r.tipo === "gasto" && r.monto && <span className="text-xs text-red-400">↓ Gasto</span>}
                        </div>
                        <p className="font-medium text-white mt-1">{r.titulo}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-400">
                          {new Date(r.fecha + "T12:00:00").toLocaleDateString("es-MX", { day: "numeric", month: "short" })}
                        </p>
                        {r.monto && (
                          <p className={`text-sm font-medium ${r.tipo === "ingreso" ? "text-green-400" : "text-red-400"}`}>
                            {r.tipo === "ingreso" ? "+" : "-"}${r.monto.toLocaleString()}
                          </p>
                        )}
                      </div>
                      <button onClick={() => eliminarRecordatorio(r.id)} className="text-gray-600 hover:text-red-400">
                        🗑️
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* Planes de ahorro */}
            {planesAhorro.length > 0 && (
              <div className="bg-[#12121a] rounded-xl border border-white/5 p-4">
                <h3 className="font-semibold text-white mb-4">🎯 Mis metas de ahorro</h3>
                <div className="space-y-3">
                  {planesAhorro.map((plan, i) => (
                    <div key={i} className="bg-white/5 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium text-white">{plan.nombre}</p>
                        <p className="text-sm text-gray-400">
                          ${plan.actual.toLocaleString()} / ${plan.meta.toLocaleString()}
                        </p>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all"
                          style={{ width: `${Math.min((plan.actual / plan.meta) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========== FINANZAS ========== */}
        {seccionActual === "finanzas" && (
          <div className="animate-fade-in space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-white">💰 Finanzas</h1>
              <div className="flex gap-2">
                {(["semana", "quincena", "mes"] as const).map(p => (
                  <button
                    key={p}
                    onClick={() => setPeriodoReporte(p)}
                    className={`px-4 py-2 rounded-lg capitalize transition-all ${
                      periodoReporte === p ? "bg-indigo-500 text-white" : "bg-white/5 text-gray-400"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Resumen */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-5 border border-green-500/30">
                <p className="text-green-400 text-sm">Ingresos ({periodoReporte})</p>
                <p className="text-3xl font-bold text-white mt-2">${finanzas.ingresos.toLocaleString()}</p>
              </div>
              <div className="bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-xl p-5 border border-red-500/30">
                <p className="text-red-400 text-sm">Gastos ({periodoReporte})</p>
                <p className="text-3xl font-bold text-white mt-2">${finanzas.gastos.toLocaleString()}</p>
              </div>
              <div className={`bg-gradient-to-br rounded-xl p-5 border ${
                finanzas.balance >= 0 
                  ? "from-blue-500/20 to-indigo-500/20 border-blue-500/30" 
                  : "from-orange-500/20 to-red-500/20 border-orange-500/30"
              }`}>
                <p className={finanzas.balance >= 0 ? "text-blue-400 text-sm" : "text-orange-400 text-sm"}>
                  Balance
                </p>
                <p className="text-3xl font-bold text-white mt-2">${finanzas.balance.toLocaleString()}</p>
              </div>
            </div>

            {/* Gastos por categoría */}
            <div className="bg-[#12121a] rounded-xl border border-white/5 p-6">
              <h3 className="font-semibold text-white mb-4">📊 Gastos por categoría</h3>
              <div className="space-y-3">
                {Object.entries(finanzas.gastosPorCategoria)
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, monto]) => (
                    <div key={cat} className="flex items-center gap-4">
                      <span className="text-2xl">{iconosCategorias[cat]}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-white capitalize">{cat}</p>
                          <p className="text-gray-400">${monto.toLocaleString()}</p>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${coloresCategorias[cat]?.includes("blue") ? "bg-blue-500" : 
                              coloresCategorias[cat]?.includes("pink") ? "bg-pink-500" :
                              coloresCategorias[cat]?.includes("green") ? "bg-green-500" :
                              coloresCategorias[cat]?.includes("yellow") ? "bg-yellow-500" :
                              coloresCategorias[cat]?.includes("purple") ? "bg-purple-500" :
                              coloresCategorias[cat]?.includes("orange") ? "bg-orange-500" :
                              coloresCategorias[cat]?.includes("cyan") ? "bg-cyan-500" : "bg-lime-500"
                            }`}
                            style={{ width: `${(monto / finanzas.gastos) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                {Object.keys(finanzas.gastosPorCategoria).length === 0 && (
                  <p className="text-gray-500 text-center py-4">No hay gastos registrados en este periodo</p>
                )}
              </div>
            </div>

            {/* Plantillas de ahorro */}
            <div className="bg-[#12121a] rounded-xl border border-white/5 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">🎯 Planes de ahorro</h3>
                <button
                  onClick={() => setMostrarModal("ahorro")}
                  className="text-indigo-400 hover:text-indigo-300 text-sm"
                >
                  + Crear meta
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
                {plantillasAhorro.map((p, i) => (
                  <div key={i} className="bg-white/5 rounded-lg p-4 hover:bg-white/10 transition-all cursor-pointer">
                    <span className="text-2xl">{p.icono}</span>
                    <p className="font-medium text-white mt-2">{p.nombre}</p>
                    <p className="text-xs text-gray-500 mt-1">{p.descripcion}</p>
                  </div>
                ))}
              </div>

              {planesAhorro.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <p className="text-sm text-gray-400">Mis metas activas:</p>
                  {planesAhorro.map((plan, i) => (
                    <div key={i} className="bg-white/5 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium text-white">{plan.nombre}</p>
                        <p className="text-sm text-indigo-400">
                          {Math.round((plan.actual / plan.meta) * 100)}%
                        </p>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full"
                          style={{ width: `${Math.min((plan.actual / plan.meta) * 100, 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        ${plan.actual.toLocaleString()} de ${plan.meta.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========== FAMILIA ========== */}
        {seccionActual === "familia" && usuario?.plan === "familiar" && (
          <div className="animate-fade-in space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-white">👨‍👩‍👧 Familia</h1>
              <button
                onClick={() => setMostrarModal("hijo")}
                className="bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600 transition-all"
              >
                + Agregar hijo
              </button>
            </div>

            {/* Hijos */}
            {hijos.length === 0 ? (
              <div className="bg-[#12121a] rounded-xl border border-white/5 p-8 text-center">
                <span className="text-6xl">👶</span>
                <p className="text-gray-400 mt-4">Aún no has agregado a tus hijos</p>
                <button
                  onClick={() => setMostrarModal("hijo")}
                  className="mt-4 text-indigo-400 hover:text-indigo-300"
                >
                  Agregar ahora →
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hijos.map(hijo => (
                  <div key={hijo.id} className="bg-[#12121a] rounded-xl border border-white/5 p-5">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-2xl">
                        {hijo.edad < 5 ? "👶" : hijo.edad < 12 ? "🧒" : "🧑"}
                      </div>
                      <div>
                        <p className="font-bold text-white text-lg">{hijo.nombre}</p>
                        <p className="text-gray-400">{hijo.edad} años • {hijo.grado || "Sin escuela"}</p>
                      </div>
                    </div>
                    
                    {hijo.escuela && (
                      <div className="bg-white/5 rounded-lg p-3 mb-3">
                        <p className="text-sm text-gray-400">🎒 {hijo.escuela}</p>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setNuevoRecordatorio({ ...nuevoRecordatorio, categoria: "escuela", hijo: hijo.nombre });
                          setMostrarModal("recordatorio");
                        }}
                        className="flex-1 bg-cyan-500/20 text-cyan-400 py-2 rounded-lg text-sm hover:bg-cyan-500/30 transition-all"
                      >
                        + Tarea
                      </button>
                      <button
                        onClick={() => {
                          setNuevoRecordatorio({ ...nuevoRecordatorio, categoria: "salud", hijo: hijo.nombre });
                          setMostrarModal("recordatorio");
                        }}
                        className="flex-1 bg-green-500/20 text-green-400 py-2 rounded-lg text-sm hover:bg-green-500/30 transition-all"
                      >
                        + Cita médica
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Recordatorios de familia */}
            <div className="bg-[#12121a] rounded-xl border border-white/5">
              <div className="p-4 border-b border-white/5">
                <h3 className="font-semibold text-white">📋 Actividades familiares</h3>
              </div>
              <div className="divide-y divide-white/5">
                {recordatorios
                  .filter(r => r.categoria === "familia" || r.categoria === "escuela" || r.hijo)
                  .slice(0, 5)
                  .map(r => (
                    <div key={r.id} className="p-4 flex items-center gap-4">
                      <span className="text-2xl">{iconosCategorias[r.categoria]}</span>
                      <div className="flex-1">
                        <p className="text-white">{r.titulo}</p>
                        <p className="text-sm text-gray-500">
                          {r.hijo && `${r.hijo} • `}
                          {new Date(r.fecha + "T12:00:00").toLocaleDateString("es-MX", { day: "numeric", month: "short" })}
                        </p>
                      </div>
                      <button onClick={() => toggleCompletado(r.id)} className={`px-3 py-1 rounded-lg text-sm ${
                        r.completado ? "bg-green-500/20 text-green-400" : "bg-white/10 text-gray-400"
                      }`}>
                        {r.completado ? "✓ Hecho" : "Pendiente"}
                      </button>
                    </div>
                  ))}
                {recordatorios.filter(r => r.categoria === "familia" || r.categoria === "escuela" || r.hijo).length === 0 && (
                  <p className="p-8 text-center text-gray-500">No hay actividades familiares programadas</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========== SALUD ========== */}
        {seccionActual === "salud" && (
          <div className="animate-fade-in space-y-6">
            <h1 className="text-2xl font-bold text-white">❤️ Salud</h1>

            {/* Calendario de ciclo */}
            <div className="bg-[#12121a] rounded-xl border border-white/5 p-6">
              <h3 className="font-semibold text-white mb-4">🗓️ Calendario de ciclo menstrual</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400 block mb-1">Último periodo</label>
                    <input
                      type="date"
                      value={ciclo.ultimoPeriodo}
                      onChange={(e) => setCiclo({ ...ciclo, ultimoPeriodo: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 block mb-1">Duración del ciclo (días)</label>
                    <input
                      type="number"
                      value={ciclo.duracionCiclo}
                      onChange={(e) => setCiclo({ ...ciclo, duracionCiclo: parseInt(e.target.value) || 28 })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 block mb-1">Duración del periodo (días)</label>
                    <input
                      type="number"
                      value={ciclo.duracionPeriodo}
                      onChange={(e) => setCiclo({ ...ciclo, duracionPeriodo: parseInt(e.target.value) || 5 })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                    />
                  </div>
                </div>

                {infoCiclo && (
                  <div className="space-y-3">
                    <div className="bg-pink-500/20 border border-pink-500/30 rounded-lg p-4">
                      <p className="text-pink-400 text-sm">Próximo periodo</p>
                      <p className="text-white font-bold text-lg">
                        {infoCiclo.proximoPeriodo.toLocaleDateString("es-MX", { day: "numeric", month: "long" })}
                      </p>
                    </div>
                    <div className="bg-purple-500/20 border border-purple-500/30 rounded-lg p-4">
                      <p className="text-purple-400 text-sm">Días fértiles</p>
                      <p className="text-white font-bold">
                        {infoCiclo.fertilInicio.toLocaleDateString("es-MX", { day: "numeric", month: "short" })} - {infoCiclo.fertilFin.toLocaleDateString("es-MX", { day: "numeric", month: "short" })}
                      </p>
                    </div>
                    <div className="bg-indigo-500/20 border border-indigo-500/30 rounded-lg p-4">
                      <p className="text-indigo-400 text-sm">Ovulación estimada</p>
                      <p className="text-white font-bold">
                        {infoCiclo.ovulacion.toLocaleDateString("es-MX", { day: "numeric", month: "long" })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Recordatorios de salud */}
            <div className="bg-[#12121a] rounded-xl border border-white/5 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">💊 Medicamentos y citas</h3>
                <button
                  onClick={() => {
                    setNuevoRecordatorio({ ...nuevoRecordatorio, categoria: "salud" });
                    setMostrarModal("recordatorio");
                  }}
                  className="text-indigo-400 hover:text-indigo-300 text-sm"
                >
                  + Agregar
                </button>
              </div>
              <div className="space-y-2">
                {recordatorios
                  .filter(r => r.categoria === "salud")
                  .map(r => (
                    <div key={r.id} className="flex items-center gap-4 bg-white/5 rounded-lg p-3">
                      <span className="text-xl">💊</span>
                      <div className="flex-1">
                        <p className="text-white">{r.titulo}</p>
                        <p className="text-sm text-gray-500">{r.descripcion}</p>
                      </div>
                      <p className="text-sm text-gray-400">{r.hora}</p>
                      <button onClick={() => toggleCompletado(r.id)} className={`w-6 h-6 rounded-full border-2 ${
                        r.completado ? "bg-green-500 border-green-500" : "border-gray-500"
                      }`}>
                        {r.completado && "✓"}
                      </button>
                    </div>
                  ))}
                {recordatorios.filter(r => r.categoria === "salud").length === 0 && (
                  <p className="text-gray-500 text-center py-4">No hay medicamentos o citas programadas</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========== COMIDA ========== */}
        {seccionActual === "comida" && (
          <div className="animate-fade-in space-y-6">
            <h1 className="text-2xl font-bold text-white">🥗 Comida Saludable</h1>

            {/* Recetas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recetasSaludables.map((receta, i) => (
                <div key={i} className="bg-[#12121a] rounded-xl border border-white/5 p-5 hover:border-indigo-500/30 transition-all cursor-pointer">
                  <p className="text-xl mb-2">{receta.nombre}</p>
                  <div className="flex gap-4 text-sm text-gray-400 mb-3">
                    <span>🔥 {receta.calorias} cal</span>
                    <span>⏱️ {receta.tiempo}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {receta.ingredientes.map((ing, j) => (
                      <span key={j} className="text-xs bg-white/10 px-2 py-1 rounded-full text-gray-300">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Lista de compras saludables */}
            <div className="bg-[#12121a] rounded-xl border border-white/5 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">🛒 Lista de súper saludable</h3>
                <button
                  onClick={() => {
                    setNuevoRecordatorio({ ...nuevoRecordatorio, categoria: "comida", titulo: "Compras del súper" });
                    setMostrarModal("recordatorio");
                  }}
                  className="text-indigo-400 hover:text-indigo-300 text-sm"
                >
                  + Programar compra
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {["🥬 Verduras verdes", "🍎 Frutas frescas", "🥚 Proteína magra", "🥜 Frutos secos", 
                  "🧀 Lácteos bajos en grasa", "🍞 Granos integrales", "🫒 Aceite de oliva", "🧅 Especias"].map((item, i) => (
                  <div key={i} className="bg-white/5 rounded-lg p-3 text-center text-sm text-gray-300">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========== CALENDARIO ========== */}
        {seccionActual === "calendario" && (
          <div className="animate-fade-in space-y-6">
            <h1 className="text-2xl font-bold text-white">📅 Calendario</h1>
            
            <div className="bg-[#12121a] rounded-xl border border-white/5 p-6">
              <div className="grid grid-cols-7 gap-2 mb-4">
                {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map(d => (
                  <div key={d} className="text-center text-gray-500 text-sm py-2">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 35 }).map((_, i) => {
                  const fecha = new Date();
                  fecha.setDate(fecha.getDate() - fecha.getDay() + i - 7);
                  const fechaStr = fecha.toISOString().split("T")[0];
                  const eventos = recordatorios.filter(r => r.fecha === fechaStr);
                  const esHoy = fechaStr === hoy;

                  return (
                    <div
                      key={i}
                      className={`min-h-20 border border-white/5 rounded-lg p-2 ${
                        esHoy ? "bg-indigo-500/20 border-indigo-500/30" : "hover:bg-white/5"
                      }`}
                    >
                      <p className={`text-sm ${esHoy ? "text-indigo-400 font-bold" : "text-gray-400"}`}>
                        {fecha.getDate()}
                      </p>
                      {eventos.slice(0, 2).map(e => (
                        <div key={e.id} className={`text-xs mt-1 px-1 py-0.5 rounded truncate ${coloresCategorias[e.categoria]}`}>
                          {e.titulo}
                        </div>
                      ))}
                      {eventos.length > 2 && (
                        <p className="text-xs text-gray-500 mt-1">+{eventos.length - 2}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ========== AJUSTES ========== */}
        {seccionActual === "ajustes" && (
          <div className="animate-fade-in space-y-6">
            <h1 className="text-2xl font-bold text-white">⚙️ Ajustes</h1>

            <div className="bg-[#12121a] rounded-xl border border-white/5 p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-white mb-4">Perfil</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400">Nombre</label>
                    <input
                      type="text"
                      value={usuario?.nombre || ""}
                      onChange={(e) => usuario && setUsuario({ ...usuario, nombre: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400">Ingreso mensual</label>
                    <input
                      type="number"
                      value={usuario?.ingresoMensual || ""}
                      onChange={(e) => usuario && setUsuario({ ...usuario, ingresoMensual: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                      placeholder="$0.00"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-6">
                <h3 className="font-semibold text-white mb-4">Plan actual</h3>
                <div className="flex gap-4">
                  <button
                    onClick={() => usuario && setUsuario({ ...usuario, plan: "individual" })}
                    className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                      usuario?.plan === "individual" ? "border-indigo-500 bg-indigo-500/20" : "border-white/10"
                    }`}
                  >
                    <p className="text-2xl mb-2">🧑</p>
                    <p className="font-medium text-white">Individual</p>
                  </button>
                  <button
                    onClick={() => usuario && setUsuario({ ...usuario, plan: "familiar" })}
                    className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                      usuario?.plan === "familiar" ? "border-pink-500 bg-pink-500/20" : "border-white/10"
                    }`}
                  >
                    <p className="text-2xl mb-2">👨‍👩‍👧‍👦</p>
                    <p className="font-medium text-white">Familiar</p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================== MODALES ==================== */}
      {mostrarModal === "recordatorio" && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#12121a] rounded-2xl w-full max-w-md border border-white/10 animate-fade-in max-h-[90vh] overflow-auto">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Nuevo Recordatorio</h3>
              <button onClick={() => setMostrarModal(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm text-gray-400">Título *</label>
                <input
                  type="text"
                  value={nuevoRecordatorio.titulo}
                  onChange={(e) => setNuevoRecordatorio({ ...nuevoRecordatorio, titulo: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                  placeholder="Ej: Pago Netflix"
                />
              </div>

              <div>
                <label className="text-sm text-gray-400">Descripción</label>
                <input
                  type="text"
                  value={nuevoRecordatorio.descripcion}
                  onChange={(e) => setNuevoRecordatorio({ ...nuevoRecordatorio, descripcion: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400">Fecha</label>
                  <input
                    type="date"
                    value={nuevoRecordatorio.fecha}
                    onChange={(e) => setNuevoRecordatorio({ ...nuevoRecordatorio, fecha: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400">Hora</label>
                  <input
                    type="time"
                    value={nuevoRecordatorio.hora}
                    onChange={(e) => setNuevoRecordatorio({ ...nuevoRecordatorio, hora: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400">Tipo</label>
                  <select
                    value={nuevoRecordatorio.tipo}
                    onChange={(e) => setNuevoRecordatorio({ ...nuevoRecordatorio, tipo: e.target.value as "gasto" | "ingreso" | "recordatorio" })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                  >
                    <option value="recordatorio">📌 Recordatorio</option>
                    <option value="gasto">↓ Gasto</option>
                    <option value="ingreso">↑ Ingreso</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Categoría</label>
                  <select
                    value={nuevoRecordatorio.categoria}
                    onChange={(e) => setNuevoRecordatorio({ ...nuevoRecordatorio, categoria: e.target.value as Recordatorio["categoria"] })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                  >
                    {Object.entries(iconosCategorias).map(([cat, icono]) => (
                      <option key={cat} value={cat}>{icono} {cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400">Recurrencia</label>
                  <select
                    value={nuevoRecordatorio.recurrencia}
                    onChange={(e) => setNuevoRecordatorio({ ...nuevoRecordatorio, recurrencia: e.target.value as Recordatorio["recurrencia"] })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                  >
                    <option value="unico">Una vez</option>
                    <option value="diario">Diario</option>
                    <option value="semanal">Semanal</option>
                    <option value="quincenal">Quincenal</option>
                    <option value="mensual">Mensual</option>
                    <option value="anual">Anual</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Monto</label>
                  <input
                    type="number"
                    value={nuevoRecordatorio.monto || ""}
                    onChange={(e) => setNuevoRecordatorio({ ...nuevoRecordatorio, monto: parseFloat(e.target.value) || undefined })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                    placeholder="$0.00"
                  />
                </div>
              </div>

              {usuario?.plan === "familiar" && hijos.length > 0 && (
                <div>
                  <label className="text-sm text-gray-400">Relacionado con</label>
                  <select
                    value={nuevoRecordatorio.hijo || ""}
                    onChange={(e) => setNuevoRecordatorio({ ...nuevoRecordatorio, hijo: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                  >
                    <option value="">Ninguno</option>
                    {hijos.map(h => (
                      <option key={h.id} value={h.nombre}>{h.nombre}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-white/10 flex gap-3">
              <button onClick={() => setMostrarModal(null)} className="flex-1 px-4 py-3 border border-white/10 rounded-lg hover:bg-white/5">
                Cancelar
              </button>
              <button onClick={agregarRecordatorio} className="flex-1 bg-indigo-500 text-white py-3 rounded-lg hover:bg-indigo-600">
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarModal === "hijo" && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#12121a] rounded-2xl w-full max-w-md border border-white/10 animate-fade-in">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Agregar Hijo</h3>
              <button onClick={() => setMostrarModal(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm text-gray-400">Nombre *</label>
                <input
                  type="text"
                  value={nuevoHijo.nombre}
                  onChange={(e) => setNuevoHijo({ ...nuevoHijo, nombre: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Edad</label>
                <input
                  type="number"
                  value={nuevoHijo.edad || ""}
                  onChange={(e) => setNuevoHijo({ ...nuevoHijo, edad: parseInt(e.target.value) || 0 })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Escuela</label>
                <input
                  type="text"
                  value={nuevoHijo.escuela}
                  onChange={(e) => setNuevoHijo({ ...nuevoHijo, escuela: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Grado</label>
                <input
                  type="text"
                  value={nuevoHijo.grado}
                  onChange={(e) => setNuevoHijo({ ...nuevoHijo, grado: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                  placeholder="Ej: 3° Primaria"
                />
              </div>
            </div>

            <div className="p-5 border-t border-white/10 flex gap-3">
              <button onClick={() => setMostrarModal(null)} className="flex-1 px-4 py-3 border border-white/10 rounded-lg hover:bg-white/5">
                Cancelar
              </button>
              <button onClick={agregarHijo} className="flex-1 bg-pink-500 text-white py-3 rounded-lg hover:bg-pink-600">
                Agregar
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarModal === "ahorro" && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#12121a] rounded-2xl w-full max-w-md border border-white/10 animate-fade-in">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Nueva Meta de Ahorro</h3>
              <button onClick={() => setMostrarModal(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm text-gray-400">Nombre de la meta *</label>
                <input
                  type="text"
                  value={nuevoPlanAhorro.nombre}
                  onChange={(e) => setNuevoPlanAhorro({ ...nuevoPlanAhorro, nombre: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                  placeholder="Ej: Vacaciones, Fondo de emergencia"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Meta ($)</label>
                <input
                  type="number"
                  value={nuevoPlanAhorro.meta || ""}
                  onChange={(e) => setNuevoPlanAhorro({ ...nuevoPlanAhorro, meta: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                  placeholder="$10,000"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Fecha objetivo</label>
                <input
                  type="date"
                  value={nuevoPlanAhorro.fechaMeta}
                  onChange={(e) => setNuevoPlanAhorro({ ...nuevoPlanAhorro, fechaMeta: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1"
                />
              </div>
            </div>

            <div className="p-5 border-t border-white/10 flex gap-3">
              <button onClick={() => setMostrarModal(null)} className="flex-1 px-4 py-3 border border-white/10 rounded-lg hover:bg-white/5">
                Cancelar
              </button>
              <button onClick={agregarPlanAhorro} className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-lg hover:opacity-90">
                Crear meta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
