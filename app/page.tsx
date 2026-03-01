"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import storage, { 
  Usuario, CuentaBancaria, Transaccion, Recordatorio, 
  MiembroFamilia, Medicamento, CitaMedica, MetaAhorro,
  Reunion, Proveedor, Entrega, Hackathon, GitHubRepo,
  PagoProgramado, AccionAgente, EventoCalendario, ModuloActivo,
  requestNotificationPermission
} from "./lib/storage";

// ==================== CONSTANTES ====================
const COLORES_MODULO = {
  personal: { bg: "bg-blue-500", text: "text-blue-400", border: "border-blue-500", gradient: "from-blue-500 to-blue-600" },
  familia: { bg: "bg-green-500", text: "text-green-400", border: "border-green-500", gradient: "from-green-500 to-emerald-600" },
  negocio: { bg: "bg-orange-500", text: "text-orange-400", border: "border-orange-500", gradient: "from-orange-500 to-amber-600" },
  agente: { bg: "bg-violet-500", text: "text-violet-400", border: "border-violet-500", gradient: "from-violet-500 to-purple-600" },
};

const BANCOS = [
  { nombre: "BBVA", color: "from-blue-600 to-blue-800", icono: "🏦" },
  { nombre: "Santander", color: "from-red-600 to-red-800", icono: "🔴" },
  { nombre: "Banorte", color: "from-red-500 to-orange-600", icono: "🟠" },
  { nombre: "Nu", color: "from-purple-600 to-purple-800", icono: "💜" },
  { nombre: "Mercado Pago", color: "from-blue-400 to-cyan-500", icono: "💙" },
  { nombre: "HSBC", color: "from-red-600 to-red-700", icono: "🔺" },
  { nombre: "Citibanamex", color: "from-blue-500 to-cyan-600", icono: "🏛️" },
  { nombre: "Scotiabank", color: "from-red-700 to-red-900", icono: "🍁" },
];

const SERVICIOS = [
  { id: "cfe", nombre: "CFE", icono: "💡", categoria: "Servicios" },
  { id: "telmex", nombre: "Telmex", icono: "📞", categoria: "Servicios" },
  { id: "liverpool", nombre: "Liverpool", icono: "🛍️", categoria: "Tiendas" },
  { id: "agua", nombre: "Agua", icono: "💧", categoria: "Servicios" },
  { id: "gas", nombre: "Gas", icono: "🔥", categoria: "Servicios" },
  { id: "internet", nombre: "Internet", icono: "📶", categoria: "Servicios" },
  { id: "netflix", nombre: "Netflix", icono: "🎬", categoria: "Streaming" },
  { id: "spotify", nombre: "Spotify", icono: "🎵", categoria: "Streaming" },
];

const CATEGORIAS_GASTO = [
  { id: "comida", nombre: "Comida", icono: "🍔" },
  { id: "transporte", nombre: "Transporte", icono: "🚗" },
  { id: "entretenimiento", nombre: "Entretenimiento", icono: "🎮" },
  { id: "salud", nombre: "Salud", icono: "💊" },
  { id: "gym", nombre: "Gym", icono: "💪" },
  { id: "hobbies", nombre: "Hobbies", icono: "🎨" },
  { id: "servicios", nombre: "Servicios", icono: "📱" },
  { id: "otros", nombre: "Otros", icono: "📦" },
];

const RELACIONES_FAMILIA = ["Pareja", "Hijo/a", "Madre", "Padre", "Hermano/a", "Abuelo/a", "Otro"];

// ==================== COMPONENTE PRINCIPAL ====================
export default function ControlDeVida() {
  // ========== ESTADO DE AUTENTICACIÓN ==========
  const [autenticado, setAutenticado] = useState(false);
  const [vistaAuth, setVistaAuth] = useState<"login" | "registro" | "oauth-flow">("login");
  const [oauthProvider, setOauthProvider] = useState<"google" | "github" | null>(null);
  const [oauthStep, setOauthStep] = useState(0);
  const [formAuth, setFormAuth] = useState({ email: "", password: "", nombre: "" });
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  // ========== ESTADO DE MÓDULOS ==========
  const [modulosActivos, setModulosActivos] = useState<ModuloActivo>({
    personal: true,
    familia: false,
    negocio: false,
  });

  // ========== ESTADO DE DATOS ==========
  const [cuentas, setCuentas] = useState<CuentaBancaria[]>([]);
  const [transacciones, setTransacciones] = useState<Transaccion[]>([]);
  const [recordatorios, setRecordatorios] = useState<Recordatorio[]>([]);
  const [miembros, setMiembros] = useState<MiembroFamilia[]>([]);
  const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
  const [citas, setCitas] = useState<CitaMedica[]>([]);
  const [metas, setMetas] = useState<MetaAhorro[]>([]);
  const [reuniones, setReuniones] = useState<Reunion[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [hackathones, setHackathones] = useState<Hackathon[]>([]);
  const [githubRepos, setGithubRepos] = useState<GitHubRepo[]>([]);
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubUsername, setGithubUsername] = useState("");
  const [pagosProgramados, setPagosProgramados] = useState<PagoProgramado[]>([]);
  const [accionesAgente, setAccionesAgente] = useState<AccionAgente[]>([]);
  const [bancoConectado, setBancoConectado] = useState<string | null>(null);

  // ========== ESTADO DE UI ==========
  const [seccion, setSeccion] = useState<string>("dashboard");
  const [modal, setModal] = useState<string | null>(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [mostrarAgente, setMostrarAgente] = useState(false);
  const [mensajesAgente, setMensajesAgente] = useState<Array<{
    id: string;
    tipo: "agente" | "usuario" | "confirmacion";
    mensaje: string;
    opciones?: Array<{ texto: string; accion: () => void }>;
  }>>([]);
  const [inputAgente, setInputAgente] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);

  // ========== ESTADO DE FORMULARIOS ==========
  const [formCuenta, setFormCuenta] = useState({ banco: "", tipo: "debito" as const, ultimos4: "", alias: "", saldo: 0 });
  const [formTransaccion, setFormTransaccion] = useState({ tipo: "gasto" as const, monto: 0, descripcion: "", categoria: "comida", cuentaId: "" });
  const [formRecordatorio, setFormRecordatorio] = useState({ titulo: "", descripcion: "", fecha: "", hora: "", categoria: "personal", prioridad: "media" as const });
  const [formMiembro, setFormMiembro] = useState({ nombre: "", relacion: "", edad: 0 });
  const [formMeta, setFormMeta] = useState({ nombre: "", meta: 0, fechaMeta: "", icono: "🎯" });
  const [formReunion, setFormReunion] = useState({ titulo: "", fecha: "", hora: "", duracion: 60, participantes: "" });
  const [formHackathon, setFormHackathon] = useState({ nombre: "", fecha: "", fechaFin: "", equipo: "", proyecto: "" });
  const [formPago, setFormPago] = useState({ servicio: "", monto: 0, cuentaId: "", fecha: "", recurrencia: "mensual" as const });
  const [formCita, setFormCita] = useState({ titulo: "", doctor: "", especialidad: "", fecha: "", hora: "", ubicacion: "" });

  // ========== CARGAR DATOS ==========
  useEffect(() => {
    const cargarDatos = () => {
      const user = storage.getUsuario();
      if (user) {
        setUsuario(user);
        setModulosActivos(user.modulosActivos);
        setAutenticado(true);
      }
      setCuentas(storage.getCuentas());
      setTransacciones(storage.getTransacciones());
      setRecordatorios(storage.getRecordatorios());
      setMiembros(storage.getMiembros());
      setMedicamentos(storage.getMedicamentos());
      setCitas(storage.getCitas());
      setMetas(storage.getMetas());
      setReuniones(storage.getReuniones());
      setProveedores(storage.getProveedores());
      setEntregas(storage.getEntregas());
      setHackathones(storage.getHackathones());
      setGithubRepos(storage.getGitHubRepos());
      setGithubConnected(storage.isGitHubConnected());
      setGithubUsername(storage.getGitHubUsername());
      setPagosProgramados(storage.getPagosProgramados());
      setAccionesAgente(storage.getAccionesAgente());
      setBancoConectado(storage.getBancoConectado());
      setCargando(false);
    };
    cargarDatos();
  }, []);

  // ========== GUARDAR DATOS ==========
  useEffect(() => {
    if (!cargando) {
      storage.setCuentas(cuentas);
      storage.setTransacciones(transacciones);
      storage.setRecordatorios(recordatorios);
      storage.setMiembros(miembros);
      storage.setMedicamentos(medicamentos);
      storage.setCitas(citas);
      storage.setMetas(metas);
      storage.setReuniones(reuniones);
      storage.setProveedores(proveedores);
      storage.setEntregas(entregas);
      storage.setHackathones(hackathones);
      storage.setGitHubRepos(githubRepos);
      storage.setGitHubConnected(githubConnected);
      storage.setGitHubUsername(githubUsername);
      storage.setPagosProgramados(pagosProgramados);
      storage.setAccionesAgente(accionesAgente);
      storage.setBancoConectado(bancoConectado);
    }
  }, [cuentas, transacciones, recordatorios, miembros, medicamentos, citas, metas, reuniones, proveedores, entregas, hackathones, githubRepos, githubConnected, githubUsername, pagosProgramados, accionesAgente, bancoConectado, cargando]);

  useEffect(() => {
    if (usuario) {
      storage.setUsuario({ ...usuario, modulosActivos });
    }
  }, [modulosActivos, usuario]);

  // ========== AUTO-SCROLL CHAT ==========
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [mensajesAgente]);

  // ========== FUNCIONES DE AUTENTICACIÓN ==========
  const iniciarOAuth = (provider: "google" | "github") => {
    setOauthProvider(provider);
    setVistaAuth("oauth-flow");
    setOauthStep(1);
    
    // Simular flujo OAuth
    setTimeout(() => setOauthStep(2), 1500);
    setTimeout(() => setOauthStep(3), 3000);
    setTimeout(() => {
      const nuevoUsuario: Usuario = {
        id: Date.now().toString(),
        nombre: provider === "google" ? "Usuario Google" : "Usuario GitHub",
        email: provider === "google" ? "usuario@gmail.com" : "usuario@github.com",
        avatar: provider === "google" ? "🟢" : "⚫",
        authProvider: provider,
        modulosActivos: { personal: true, familia: false, negocio: false },
        createdAt: new Date().toISOString(),
      };
      setUsuario(nuevoUsuario);
      storage.setUsuario(nuevoUsuario);
      setAutenticado(true);
    }, 4500);
  };

  const registrar = () => {
    if (!formAuth.email || !formAuth.password || !formAuth.nombre) return;
    const nuevoUsuario: Usuario = {
      id: Date.now().toString(),
      nombre: formAuth.nombre,
      email: formAuth.email,
      authProvider: "email",
      modulosActivos: { personal: true, familia: false, negocio: false },
      createdAt: new Date().toISOString(),
    };
    setUsuario(nuevoUsuario);
    storage.setUsuario(nuevoUsuario);
    setAutenticado(true);
  };

  const login = () => {
    // Simular login - en producción verificaría credenciales
    const user = storage.getUsuario();
    if (user && user.email === formAuth.email) {
      setUsuario(user);
      setModulosActivos(user.modulosActivos);
      setAutenticado(true);
    } else if (formAuth.email && formAuth.password) {
      // Crear usuario si no existe
      registrar();
    }
  };

  const logout = () => {
    storage.clearUsuario();
    setAutenticado(false);
    setUsuario(null);
  };

  // ========== FUNCIONES DEL AGENTE ==========
  const agregarMensajeAgente = useCallback((mensaje: string, opciones?: Array<{ texto: string; accion: () => void }>) => {
    setMensajesAgente(prev => [...prev, {
      id: Date.now().toString(),
      tipo: opciones ? "confirmacion" : "agente",
      mensaje,
      opciones,
    }]);
  }, []);

  const procesarMensajeUsuario = () => {
    if (!inputAgente.trim()) return;
    
    setMensajesAgente(prev => [...prev, {
      id: Date.now().toString(),
      tipo: "usuario",
      mensaje: inputAgente,
    }]);

    const msg = inputAgente.toLowerCase();
    setInputAgente("");

    setTimeout(() => {
      if (msg.includes("gasto") || msg.includes("gastado")) {
        const totalGastos = transacciones.filter(t => t.tipo === "gasto").reduce((s, t) => s + t.monto, 0);
        agregarMensajeAgente(`📊 Este mes has gastado $${totalGastos.toLocaleString()} MXN.`);
      } else if (msg.includes("ahorro") || msg.includes("meta")) {
        const metasActivas = metas.filter(m => m.actual < m.meta);
        if (metasActivas.length > 0) {
          const info = metasActivas.map(m => `• ${m.nombre}: ${Math.round((m.actual/m.meta)*100)}%`).join("\n");
          agregarMensajeAgente(`🎯 Tus metas de ahorro:\n${info}`);
        } else {
          agregarMensajeAgente("No tienes metas de ahorro activas. ¿Quieres crear una?");
        }
      } else if (msg.includes("recordatorio") || msg.includes("pendiente")) {
        const pendientes = recordatorios.filter(r => !r.completado).slice(0, 5);
        if (pendientes.length > 0) {
          const info = pendientes.map(r => `• ${r.titulo} - ${r.fecha}`).join("\n");
          agregarMensajeAgente(`📋 Recordatorios pendientes:\n${info}`);
        } else {
          agregarMensajeAgente("¡No tienes recordatorios pendientes! 🎉");
        }
      } else if (msg.includes("saldo") || msg.includes("cuenta")) {
        const total = cuentas.reduce((s, c) => s + c.saldo, 0);
        agregarMensajeAgente(`💰 Tu saldo total es $${total.toLocaleString()} MXN.`);
      } else {
        agregarMensajeAgente("¿En qué puedo ayudarte? Puedo informarte sobre gastos, ahorros, recordatorios o saldos.");
      }
    }, 800);
  };

  const generarAccionesAgente = useCallback(() => {
    const nuevasAcciones: AccionAgente[] = [];
    const hoy = new Date().toISOString().split("T")[0];
    const manana = new Date(Date.now() + 86400000).toISOString().split("T")[0];

    // Verificar pagos pendientes
    pagosProgramados.forEach(pago => {
      if (pago.fechaPago === hoy || pago.fechaPago === manana) {
        nuevasAcciones.push({
          id: `pago-${pago.id}`,
          tipo: "pago",
          mensaje: `${pago.fechaPago === hoy ? "Hoy" : "Mañana"} vence el pago de ${pago.servicio} ($${pago.monto})`,
          prioridad: pago.fechaPago === hoy ? "urgente" : "alta",
          fecha: pago.fechaPago,
          datos: { pagoId: pago.id },
          resuelta: false,
        });
      }
    });

    // Verificar conflictos de horario
    const eventosHoy = [...reuniones, ...citas].filter(e => e.fecha === hoy);
    for (let i = 0; i < eventosHoy.length; i++) {
      for (let j = i + 1; j < eventosHoy.length; j++) {
        if (eventosHoy[i].hora === eventosHoy[j].hora) {
          nuevasAcciones.push({
            id: `conflicto-${i}-${j}`,
            tipo: "conflicto",
            mensaje: `Conflicto de horario: "${eventosHoy[i].titulo}" y "${eventosHoy[j].titulo}" a las ${eventosHoy[i].hora}`,
            prioridad: "alta",
            fecha: hoy,
            resuelta: false,
          });
        }
      }
    }

    // Verificar metas de ahorro
    metas.forEach(meta => {
      const progreso = (meta.actual / meta.meta) * 100;
      if (progreso >= 80 && progreso < 100) {
        nuevasAcciones.push({
          id: `meta-${meta.id}`,
          tipo: "meta",
          mensaje: `Tu meta "${meta.nombre}" va al ${Math.round(progreso)}%. ¡Ya casi llegas!`,
          prioridad: "baja",
          fecha: hoy,
          datos: { metaId: meta.id },
          resuelta: false,
        });
      }
    });

    if (nuevasAcciones.length > 0) {
      setAccionesAgente(prev => {
        const existingIds = new Set(prev.map(a => a.id));
        const nuevas = nuevasAcciones.filter(a => !existingIds.has(a.id));
        return [...prev, ...nuevas];
      });
    }
  }, [pagosProgramados, reuniones, citas, metas]);

  useEffect(() => {
    if (autenticado) {
      generarAccionesAgente();
    }
  }, [autenticado, generarAccionesAgente]);

  // ========== FUNCIONES DE DATOS ==========
  const agregarCuenta = () => {
    if (!formCuenta.banco || !formCuenta.ultimos4) return;
    const banco = BANCOS.find(b => b.nombre === formCuenta.banco);
    const nueva: CuentaBancaria = {
      id: Date.now().toString(),
      ...formCuenta,
      color: banco?.color || "from-gray-600 to-gray-800",
      modulo: "personal",
    };
    setCuentas([...cuentas, nueva]);
    setFormCuenta({ banco: "", tipo: "debito", ultimos4: "", alias: "", saldo: 0 });
    setModal(null);
    agregarMensajeAgente(`✅ Cuenta ${formCuenta.banco} ****${formCuenta.ultimos4} vinculada.`);
  };

  const agregarTransaccion = () => {
    if (!formTransaccion.monto || !formTransaccion.cuentaId) return;
    const nueva: Transaccion = {
      id: Date.now().toString(),
      ...formTransaccion,
      fecha: new Date().toISOString().split("T")[0],
      estado: "completada",
      modulo: "personal",
    };
    setTransacciones([nueva, ...transacciones]);
    
    // Actualizar saldo
    setCuentas(cuentas.map(c => {
      if (c.id === formTransaccion.cuentaId) {
        return {
          ...c,
          saldo: formTransaccion.tipo === "ingreso" 
            ? c.saldo + formTransaccion.monto 
            : c.saldo - formTransaccion.monto
        };
      }
      return c;
    }));
    
    setFormTransaccion({ tipo: "gasto", monto: 0, descripcion: "", categoria: "comida", cuentaId: "" });
    setModal(null);
  };

  const agregarRecordatorio = () => {
    if (!formRecordatorio.titulo || !formRecordatorio.fecha) return;
    const nuevo: Recordatorio = {
      id: Date.now().toString(),
      ...formRecordatorio,
      recurrencia: "una-vez",
      completado: false,
      modulo: "personal",
    };
    setRecordatorios([nuevo, ...recordatorios]);
    setFormRecordatorio({ titulo: "", descripcion: "", fecha: "", hora: "", categoria: "personal", prioridad: "media" });
    setModal(null);
    
    // Solicitar permiso de notificaciones
    requestNotificationPermission();
  };

  const agregarMiembro = () => {
    if (!formMiembro.nombre || !formMiembro.relacion) return;
    const colores = ["bg-pink-500", "bg-cyan-500", "bg-amber-500", "bg-lime-500", "bg-rose-500"];
    const nuevo: MiembroFamilia = {
      id: Date.now().toString(),
      ...formMiembro,
      color: colores[miembros.length % colores.length],
    };
    setMiembros([...miembros, nuevo]);
    setFormMiembro({ nombre: "", relacion: "", edad: 0 });
    setModal(null);
  };

  const agregarMeta = () => {
    if (!formMeta.nombre || !formMeta.meta) return;
    const nueva: MetaAhorro = {
      id: Date.now().toString(),
      ...formMeta,
      actual: 0,
      fechaInicio: new Date().toISOString().split("T")[0],
      color: "bg-gradient-to-r from-blue-500 to-purple-500",
      modulo: "personal",
    };
    setMetas([...metas, nueva]);
    setFormMeta({ nombre: "", meta: 0, fechaMeta: "", icono: "🎯" });
    setModal(null);
  };

  const agregarReunion = () => {
    if (!formReunion.titulo || !formReunion.fecha) return;
    const nueva: Reunion = {
      id: Date.now().toString(),
      ...formReunion,
      participantes: formReunion.participantes.split(",").map(p => p.trim()),
      status: "pendiente",
    };
    setReuniones([...reuniones, nueva]);
    setFormReunion({ titulo: "", fecha: "", hora: "", duracion: 60, participantes: "" });
    setModal(null);
  };

  const agregarHackathon = () => {
    if (!formHackathon.nombre || !formHackathon.fecha) return;
    const nuevo: Hackathon = {
      id: Date.now().toString(),
      ...formHackathon,
      equipo: formHackathon.equipo.split(",").map(e => e.trim()),
      status: "inscrito",
    };
    setHackathones([...hackathones, nuevo]);
    setFormHackathon({ nombre: "", fecha: "", fechaFin: "", equipo: "", proyecto: "" });
    setModal(null);
  };

  const conectarGitHub = () => {
    setOauthProvider("github");
    setVistaAuth("oauth-flow");
    setOauthStep(1);
    
    setTimeout(() => setOauthStep(2), 1000);
    setTimeout(() => setOauthStep(3), 2000);
    setTimeout(() => {
      setGithubConnected(true);
      setGithubUsername("mi-usuario");
      // Simular repos
      setGithubRepos([
        { id: "1", nombre: "proyecto-web", descripcion: "Mi proyecto principal", issues: 5, prs: 2, ultimoCommit: "hace 2 horas", enlace: "#" },
        { id: "2", nombre: "app-mobile", descripcion: "App móvil", issues: 3, prs: 1, ultimoCommit: "ayer", enlace: "#" },
        { id: "3", nombre: "api-backend", descripcion: "Backend API", issues: 8, prs: 4, ultimoCommit: "hace 3 días", enlace: "#" },
      ]);
      setVistaAuth("login");
      setModal(null);
      agregarMensajeAgente("✅ GitHub conectado. Veo que tienes 3 repos con 16 issues pendientes.");
    }, 3000);
  };

  const agregarPagoProgramado = () => {
    if (!formPago.servicio || !formPago.monto) return;
    const nuevo: PagoProgramado = {
      id: Date.now().toString(),
      ...formPago,
      status: "programado",
    };
    setPagosProgramados([...pagosProgramados, nuevo]);
    setFormPago({ servicio: "", monto: 0, cuentaId: "", fecha: "", recurrencia: "mensual" });
    setModal(null);
  };

  const agregarCita = () => {
    if (!formCita.titulo || !formCita.fecha) return;
    const nueva: CitaMedica = {
      id: Date.now().toString(),
      ...formCita,
      modulo: "personal",
    };
    setCitas([...citas, nueva]);
    setFormCita({ titulo: "", doctor: "", especialidad: "", fecha: "", hora: "", ubicacion: "" });
    setModal(null);
  };

  const conectarBanco = (banco: string) => {
    setBancoConectado(banco);
    setModal(null);
    agregarMensajeAgente(`🏦 Banco ${banco} vinculado. Mostrando saldo simulado: $15,420.50`);
  };

  // ========== CÁLCULOS ==========
  const calcularFinanzas = () => {
    const mesActual = new Date().toISOString().slice(0, 7);
    const txMes = transacciones.filter(t => t.fecha.startsWith(mesActual));
    
    const ingresos = txMes.filter(t => t.tipo === "ingreso").reduce((s, t) => s + t.monto, 0);
    const gastos = txMes.filter(t => t.tipo === "gasto").reduce((s, t) => s + t.monto, 0);
    
    const porCategoria = txMes.filter(t => t.tipo === "gasto").reduce((acc, t) => {
      acc[t.categoria] = (acc[t.categoria] || 0) + t.monto;
      return acc;
    }, {} as Record<string, number>);
    
    return { ingresos, gastos, balance: ingresos - gastos, porCategoria };
  };

  const finanzas = calcularFinanzas();
  const saldoTotal = cuentas.reduce((s, c) => s + c.saldo, 0);
  const accionesPendientes = accionesAgente.filter(a => !a.resuelta).length;

  // ========== RENDERIZADO ==========
  if (cargando) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Cargando...</p>
        </div>
      </div>
    );
  }

  // ========== PANTALLA DE AUTH ==========
  if (!autenticado) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-500/30">
              <span className="text-4xl">🎯</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Control de Vida</h1>
            <p className="text-slate-400">Organiza tu vida inteligentemente</p>
          </div>

          {vistaAuth === "oauth-flow" ? (
            <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-8 border border-slate-700">
              <div className="text-center">
                <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  {oauthProvider === "google" ? "🔵" : "⚫"}
                </div>
                <h2 className="text-xl font-bold text-white mb-6">
                  Conectando con {oauthProvider === "google" ? "Google" : "GitHub"}
                </h2>
                <div className="space-y-4">
                  {[
                    { step: 1, text: "Redirigiendo..." },
                    { step: 2, text: "Autorizando acceso..." },
                    { step: 3, text: "Obteniendo perfil..." },
                  ].map(({ step, text }) => (
                    <div key={step} className={`flex items-center gap-3 ${oauthStep >= step ? "text-white" : "text-slate-500"}`}>
                      {oauthStep > step ? (
                        <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">✓</div>
                      ) : oauthStep === step ? (
                        <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <div className="w-6 h-6 border-2 border-slate-600 rounded-full"></div>
                      )}
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-8 border border-slate-700">
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setVistaAuth("login")}
                  className={`flex-1 py-2 rounded-lg font-medium transition ${
                    vistaAuth === "login" ? "bg-violet-500 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Iniciar sesión
                </button>
                <button
                  onClick={() => setVistaAuth("registro")}
                  className={`flex-1 py-2 rounded-lg font-medium transition ${
                    vistaAuth === "registro" ? "bg-violet-500 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Registrarse
                </button>
              </div>

              {vistaAuth === "registro" && (
                <input
                  type="text"
                  placeholder="Nombre completo"
                  value={formAuth.nombre}
                  onChange={e => setFormAuth({ ...formAuth, nombre: e.target.value })}
                  className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white mb-4 focus:outline-none focus:border-violet-500"
                />
              )}
              
              <input
                type="email"
                placeholder="Correo electrónico"
                value={formAuth.email}
                onChange={e => setFormAuth({ ...formAuth, email: e.target.value })}
                className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white mb-4 focus:outline-none focus:border-violet-500"
              />
              
              <input
                type="password"
                placeholder="Contraseña"
                value={formAuth.password}
                onChange={e => setFormAuth({ ...formAuth, password: e.target.value })}
                className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white mb-6 focus:outline-none focus:border-violet-500"
              />

              <button
                onClick={vistaAuth === "registro" ? registrar : login}
                className="w-full bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:shadow-violet-500/30 transition mb-6"
              >
                {vistaAuth === "registro" ? "Crear cuenta" : "Entrar"}
              </button>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-600"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-slate-800 text-slate-400">o continúa con</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => iniciarOAuth("google")}
                  className="flex items-center justify-center gap-2 bg-white text-gray-800 font-medium py-3 rounded-xl hover:bg-gray-100 transition"
                >
                  <span className="text-xl">🔵</span> Google
                </button>
                <button
                  onClick={() => iniciarOAuth("github")}
                  className="flex items-center justify-center gap-2 bg-slate-700 text-white font-medium py-3 rounded-xl hover:bg-slate-600 transition"
                >
                  <span className="text-xl">⚫</span> GitHub
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ========== APP PRINCIPAL ==========
  return (
    <div className="min-h-screen bg-slate-900 text-white pb-20 md:pb-0 md:pl-64">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-slate-800 border-r border-slate-700 flex-col z-40">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
              🎯
            </div>
            <div>
              <h1 className="font-bold">Control de Vida</h1>
              <p className="text-xs text-slate-400">{usuario?.nombre}</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {[
            { id: "dashboard", icono: "📊", nombre: "Dashboard" },
            { id: "finanzas", icono: "💰", nombre: "Finanzas", modulo: "personal" },
            { id: "calendario", icono: "📅", nombre: "Calendario" },
            { id: "recordatorios", icono: "🔔", nombre: "Recordatorios" },
            ...(modulosActivos.personal ? [
              { id: "metas", icono: "🎯", nombre: "Metas", modulo: "personal" },
              { id: "salud", icono: "💊", nombre: "Salud", modulo: "personal" },
            ] : []),
            ...(modulosActivos.familia ? [
              { id: "familia", icono: "👨‍👩‍👧‍👦", nombre: "Familia", modulo: "familia" },
            ] : []),
            ...(modulosActivos.negocio ? [
              { id: "negocio", icono: "💼", nombre: "Negocio", modulo: "negocio" },
              { id: "github", icono: "⚫", nombre: "GitHub", modulo: "negocio" },
              { id: "hackathones", icono: "🏆", nombre: "Hackathones", modulo: "negocio" },
            ] : []),
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setSeccion(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                seccion === item.id
                  ? `bg-gradient-to-r ${item.modulo ? COLORES_MODULO[item.modulo as keyof typeof COLORES_MODULO].gradient : "from-violet-500 to-purple-600"} text-white`
                  : "text-slate-400 hover:bg-slate-700 hover:text-white"
              }`}
            >
              <span className="text-xl">{item.icono}</span>
              <span className="font-medium">{item.nombre}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700 space-y-2">
          <button
            onClick={() => setSeccion("configuracion")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
              seccion === "configuracion" ? "bg-slate-700 text-white" : "text-slate-400 hover:bg-slate-700"
            }`}
          >
            <span>⚙️</span> Configuración
          </button>
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10">
            <span>🚪</span> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* HEADER MOBILE */}
      <header className="md:hidden fixed top-0 left-0 right-0 bg-slate-800/95 backdrop-blur border-b border-slate-700 z-40 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center text-sm">
            🎯
          </div>
          <span className="font-bold">Control de Vida</span>
        </div>
        <button onClick={() => setMostrarAgente(true)} className="relative p-2">
          <span className="text-2xl">🤖</span>
          {accionesPendientes > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
              {accionesPendientes}
            </span>
          )}
        </button>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="p-4 md:p-8 pt-20 md:pt-8">
        {/* DASHBOARD */}
        {seccion === "dashboard" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">Hola, {usuario?.nombre?.split(" ")[0]} 👋</h1>
                <p className="text-slate-400">Resumen de hoy</p>
              </div>
              <button
                onClick={() => setMostrarAgente(true)}
                className="hidden md:flex items-center gap-2 bg-gradient-to-r from-violet-500 to-purple-600 px-4 py-2 rounded-xl"
              >
                <span>🤖</span> Agente
                {accionesPendientes > 0 && (
                  <span className="bg-white/20 px-2 py-0.5 rounded-full text-sm">{accionesPendientes}</span>
                )}
              </button>
            </div>

            {/* TARJETAS RESUMEN */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 md:p-6">
                <p className="text-blue-100 text-sm">Saldo total</p>
                <p className="text-2xl md:text-3xl font-bold">${saldoTotal.toLocaleString()}</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 md:p-6">
                <p className="text-green-100 text-sm">Ingresos</p>
                <p className="text-2xl md:text-3xl font-bold">${finanzas.ingresos.toLocaleString()}</p>
              </div>
              <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl p-4 md:p-6">
                <p className="text-red-100 text-sm">Gastos</p>
                <p className="text-2xl md:text-3xl font-bold">${finanzas.gastos.toLocaleString()}</p>
              </div>
              <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl p-4 md:p-6">
                <p className="text-violet-100 text-sm">Balance</p>
                <p className="text-2xl md:text-3xl font-bold">${finanzas.balance.toLocaleString()}</p>
              </div>
            </div>

            {/* MÓDULOS ACTIVOS */}
            <div className="grid md:grid-cols-3 gap-4">
              {modulosActivos.personal && (
                <div className="bg-slate-800 rounded-2xl p-6 border border-blue-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">👤</div>
                    <h3 className="font-bold text-blue-400">Personal</h3>
                  </div>
                  <div className="space-y-2 text-sm text-slate-400">
                    <p>🎯 {metas.filter(m => m.modulo === "personal").length} metas activas</p>
                    <p>📋 {recordatorios.filter(r => !r.completado).length} recordatorios</p>
                    <p>💊 {citas.length} citas médicas</p>
                  </div>
                </div>
              )}
              
              {modulosActivos.familia && (
                <div className="bg-slate-800 rounded-2xl p-6 border border-green-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">👨‍👩‍👧‍👦</div>
                    <h3 className="font-bold text-green-400">Familia</h3>
                  </div>
                  <div className="space-y-2 text-sm text-slate-400">
                    <p>👥 {miembros.length} miembros</p>
                    <p>💊 {medicamentos.filter(m => m.activo).length} medicamentos activos</p>
                  </div>
                </div>
              )}
              
              {modulosActivos.negocio && (
                <div className="bg-slate-800 rounded-2xl p-6 border border-orange-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">💼</div>
                    <h3 className="font-bold text-orange-400">Negocio</h3>
                  </div>
                  <div className="space-y-2 text-sm text-slate-400">
                    <p>📅 {reuniones.filter(r => r.status === "pendiente").length} reuniones pendientes</p>
                    <p>📦 {entregas.filter(e => e.status !== "completado").length} entregas activas</p>
                    <p>🏆 {hackathones.length} hackathones</p>
                  </div>
                </div>
              )}
            </div>

            {/* ACCIONES RÁPIDAS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button onClick={() => setModal("transaccion")} className="bg-slate-800 hover:bg-slate-700 rounded-2xl p-4 flex flex-col items-center gap-2 transition">
                <span className="text-2xl">💸</span>
                <span className="text-sm">Agregar gasto</span>
              </button>
              <button onClick={() => setModal("recordatorio")} className="bg-slate-800 hover:bg-slate-700 rounded-2xl p-4 flex flex-col items-center gap-2 transition">
                <span className="text-2xl">🔔</span>
                <span className="text-sm">Recordatorio</span>
              </button>
              <button onClick={() => setModal("cuenta")} className="bg-slate-800 hover:bg-slate-700 rounded-2xl p-4 flex flex-col items-center gap-2 transition">
                <span className="text-2xl">🏦</span>
                <span className="text-sm">Vincular banco</span>
              </button>
              <button onClick={() => setModal("pago")} className="bg-slate-800 hover:bg-slate-700 rounded-2xl p-4 flex flex-col items-center gap-2 transition">
                <span className="text-2xl">📱</span>
                <span className="text-sm">Pagar servicio</span>
              </button>
            </div>

            {/* ÚLTIMAS TRANSACCIONES */}
            <div className="bg-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-4">Últimas transacciones</h3>
              {transacciones.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <span className="text-4xl mb-2 block">📊</span>
                  <p>No hay transacciones aún</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transacciones.slice(0, 5).map(tx => (
                    <div key={tx.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{CATEGORIAS_GASTO.find(c => c.id === tx.categoria)?.icono || "📦"}</span>
                        <div>
                          <p className="font-medium">{tx.descripcion || tx.categoria}</p>
                          <p className="text-xs text-slate-400">{tx.fecha}</p>
                        </div>
                      </div>
                      <span className={tx.tipo === "ingreso" ? "text-green-400" : "text-red-400"}>
                        {tx.tipo === "ingreso" ? "+" : "-"}${tx.monto.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FINANZAS */}
        {seccion === "finanzas" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">💰 Finanzas</h1>
              <button onClick={() => setModal("cuenta")} className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-xl flex items-center gap-2">
                <span>+</span> Cuenta
              </button>
            </div>

            {/* CUENTAS */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cuentas.map(cuenta => (
                <div key={cuenta.id} className={`bg-gradient-to-br ${cuenta.color} rounded-2xl p-6`}>
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-2xl">{BANCOS.find(b => b.nombre === cuenta.banco)?.icono || "🏦"}</span>
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{cuenta.tipo}</span>
                  </div>
                  <p className="text-sm opacity-80">{cuenta.banco}</p>
                  <p className="text-2xl font-bold">${cuenta.saldo.toLocaleString()}</p>
                  <p className="text-sm opacity-60 mt-2">****{cuenta.ultimos4}</p>
                </div>
              ))}
              
              {bancoConectado && (
                <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-6">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-2xl">🔗</span>
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Conectado</span>
                  </div>
                  <p className="text-sm opacity-80">{bancoConectado}</p>
                  <p className="text-2xl font-bold">$15,420.50</p>
                  <p className="text-sm opacity-60 mt-2">Sincronizado</p>
                </div>
              )}

              {cuentas.length === 0 && !bancoConectado && (
                <button
                  onClick={() => setModal("vincular-banco")}
                  className="border-2 border-dashed border-slate-600 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 hover:border-blue-500 transition"
                >
                  <span className="text-3xl">🏦</span>
                  <p className="text-slate-400">Vincular banco</p>
                </button>
              )}
            </div>

            {/* GASTOS POR CATEGORÍA */}
            <div className="bg-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-4">Gastos por categoría</h3>
              <div className="space-y-3">
                {Object.entries(finanzas.porCategoria).map(([cat, monto]) => (
                  <div key={cat} className="flex items-center gap-4">
                    <span className="text-xl">{CATEGORIAS_GASTO.find(c => c.id === cat)?.icono || "📦"}</span>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="capitalize">{cat}</span>
                        <span>${monto.toLocaleString()}</span>
                      </div>
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full"
                          style={{ width: `${Math.min((monto / finanzas.gastos) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
                {Object.keys(finanzas.porCategoria).length === 0 && (
                  <p className="text-center text-slate-400 py-4">No hay gastos este mes</p>
                )}
              </div>
            </div>

            {/* PAGOS PROGRAMADOS */}
            <div className="bg-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">Pagos programados</h3>
                <button onClick={() => setModal("pago")} className="text-blue-400 text-sm">+ Agregar</button>
              </div>
              {pagosProgramados.length === 0 ? (
                <p className="text-center text-slate-400 py-4">No hay pagos programados</p>
              ) : (
                <div className="space-y-3">
                  {pagosProgramados.map(pago => (
                    <div key={pago.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{SERVICIOS.find(s => s.id === pago.servicio)?.icono || "📱"}</span>
                        <div>
                          <p className="font-medium">{SERVICIOS.find(s => s.id === pago.servicio)?.nombre || pago.servicio}</p>
                          <p className="text-xs text-slate-400">{pago.fechaPago} • {pago.recurrencia}</p>
                        </div>
                      </div>
                      <span className="font-bold">${pago.monto.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* RECORDATORIOS */}
        {seccion === "recordatorios" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">🔔 Recordatorios</h1>
              <button onClick={() => setModal("recordatorio")} className="bg-violet-500 hover:bg-violet-600 px-4 py-2 rounded-xl flex items-center gap-2">
                <span>+</span> Nuevo
              </button>
            </div>

            <div className="space-y-3">
              {recordatorios.length === 0 ? (
                <div className="bg-slate-800 rounded-2xl p-8 text-center">
                  <span className="text-4xl mb-4 block">🔔</span>
                  <p className="text-slate-400">No tienes recordatorios</p>
                </div>
              ) : (
                recordatorios.map(rec => (
                  <div 
                    key={rec.id} 
                    className={`bg-slate-800 rounded-2xl p-4 flex items-center gap-4 ${rec.completado ? "opacity-50" : ""}`}
                  >
                    <button
                      onClick={() => setRecordatorios(recordatorios.map(r => r.id === rec.id ? { ...r, completado: !r.completado } : r))}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                        rec.completado ? "bg-green-500 border-green-500" : "border-slate-500 hover:border-violet-500"
                      }`}
                    >
                      {rec.completado && "✓"}
                    </button>
                    <div className="flex-1">
                      <p className={`font-medium ${rec.completado ? "line-through" : ""}`}>{rec.titulo}</p>
                      <p className="text-sm text-slate-400">{rec.fecha} {rec.hora && `• ${rec.hora}`}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      rec.prioridad === "alta" ? "bg-red-500/20 text-red-400" :
                      rec.prioridad === "media" ? "bg-yellow-500/20 text-yellow-400" :
                      "bg-slate-600 text-slate-400"
                    }`}>
                      {rec.prioridad}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* METAS */}
        {seccion === "metas" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">🎯 Metas de ahorro</h1>
              <button onClick={() => setModal("meta")} className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-xl flex items-center gap-2">
                <span>+</span> Nueva meta
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {metas.map(meta => {
                const progreso = Math.round((meta.actual / meta.meta) * 100);
                return (
                  <div key={meta.id} className="bg-slate-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{meta.icono}</span>
                        <h3 className="font-bold">{meta.nombre}</h3>
                      </div>
                      <span className="text-sm text-slate-400">{progreso}%</span>
                    </div>
                    <div className="h-3 bg-slate-700 rounded-full overflow-hidden mb-3">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full transition-all"
                        style={{ width: `${progreso}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">${meta.actual.toLocaleString()}</span>
                      <span className="font-medium">${meta.meta.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => setMetas(metas.map(m => m.id === meta.id ? { ...m, actual: m.actual + 100 } : m))}
                      className="w-full mt-4 bg-slate-700 hover:bg-slate-600 py-2 rounded-xl text-sm transition"
                    >
                      + Abonar $100
                    </button>
                  </div>
                );
              })}
              
              {metas.length === 0 && (
                <div className="col-span-2 bg-slate-800 rounded-2xl p-8 text-center">
                  <span className="text-4xl mb-4 block">🎯</span>
                  <p className="text-slate-400 mb-4">Crea tu primera meta de ahorro</p>
                  <button onClick={() => setModal("meta")} className="bg-blue-500 hover:bg-blue-600 px-6 py-2 rounded-xl">
                    Crear meta
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SALUD */}
        {seccion === "salud" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">💊 Salud</h1>
              <button onClick={() => setModal("cita")} className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-xl flex items-center gap-2">
                <span>+</span> Cita médica
              </button>
            </div>

            <div className="bg-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-4">Próximas citas</h3>
              {citas.length === 0 ? (
                <p className="text-center text-slate-400 py-4">No tienes citas programadas</p>
              ) : (
                <div className="space-y-3">
                  {citas.map(cita => (
                    <div key={cita.id} className="flex items-center gap-4 p-3 bg-slate-700/50 rounded-xl">
                      <span className="text-2xl">🏥</span>
                      <div className="flex-1">
                        <p className="font-medium">{cita.titulo}</p>
                        <p className="text-sm text-slate-400">{cita.doctor} • {cita.especialidad}</p>
                        <p className="text-sm text-slate-400">{cita.fecha} {cita.hora && `• ${cita.hora}`}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FAMILIA */}
        {seccion === "familia" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">👨‍👩‍👧‍👦 Familia</h1>
              <button onClick={() => setModal("miembro")} className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-xl flex items-center gap-2">
                <span>+</span> Miembro
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {miembros.map(miembro => (
                <div key={miembro.id} className="bg-slate-800 rounded-2xl p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-12 h-12 ${miembro.color} rounded-full flex items-center justify-center text-xl`}>
                      {miembro.nombre[0]}
                    </div>
                    <div>
                      <h3 className="font-bold">{miembro.nombre}</h3>
                      <p className="text-sm text-slate-400">{miembro.relacion} • {miembro.edad} años</p>
                    </div>
                  </div>
                </div>
              ))}
              
              {miembros.length === 0 && (
                <div className="col-span-full bg-slate-800 rounded-2xl p-8 text-center">
                  <span className="text-4xl mb-4 block">👨‍👩‍👧‍👦</span>
                  <p className="text-slate-400 mb-4">Agrega a los miembros de tu familia</p>
                  <button onClick={() => setModal("miembro")} className="bg-green-500 hover:bg-green-600 px-6 py-2 rounded-xl">
                    Agregar miembro
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* NEGOCIO */}
        {seccion === "negocio" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">💼 Negocio</h1>
              <button onClick={() => setModal("reunion")} className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-xl flex items-center gap-2">
                <span>+</span> Reunión
              </button>
            </div>

            {/* REUNIONES */}
            <div className="bg-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-4">📅 Reuniones</h3>
              {reuniones.length === 0 ? (
                <p className="text-center text-slate-400 py-4">No hay reuniones programadas</p>
              ) : (
                <div className="space-y-3">
                  {reuniones.map(reunion => (
                    <div key={reunion.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">📅</span>
                        <div>
                          <p className="font-medium">{reunion.titulo}</p>
                          <p className="text-sm text-slate-400">{reunion.fecha} • {reunion.hora} ({reunion.duracion}min)</p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        reunion.status === "completada" ? "bg-green-500/20 text-green-400" :
                        reunion.status === "cancelada" ? "bg-red-500/20 text-red-400" :
                        "bg-orange-500/20 text-orange-400"
                      }`}>
                        {reunion.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ENTREGAS */}
            <div className="bg-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-4">📦 Entregas/Pedidos</h3>
              {entregas.length === 0 ? (
                <p className="text-center text-slate-400 py-4">No hay entregas pendientes</p>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {["pendiente", "en-proceso", "completado"].map(status => (
                    <div key={status} className="space-y-2">
                      <h4 className="text-sm font-medium text-slate-400 capitalize">{status.replace("-", " ")}</h4>
                      {entregas.filter(e => e.status === status).map(entrega => (
                        <div key={entrega.id} className="bg-slate-700/50 rounded-lg p-3">
                          <p className="text-sm font-medium">{entrega.descripcion}</p>
                          <p className="text-xs text-slate-400">{entrega.fechaEntrega}</p>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* GITHUB */}
        {seccion === "github" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">⚫ GitHub</h1>
              {!githubConnected && (
                <button onClick={conectarGitHub} className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-xl flex items-center gap-2">
                  Conectar GitHub
                </button>
              )}
            </div>

            {githubConnected ? (
              <div className="space-y-4">
                <div className="bg-slate-800 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center text-xl">⚫</div>
                  <div>
                    <p className="font-bold">@{githubUsername}</p>
                    <p className="text-sm text-green-400">Conectado</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {githubRepos.map(repo => (
                    <div key={repo.id} className="bg-slate-800 rounded-2xl p-6">
                      <h3 className="font-bold mb-2">{repo.nombre}</h3>
                      <p className="text-sm text-slate-400 mb-4">{repo.descripcion}</p>
                      <div className="flex gap-4 text-sm">
                        <span className="text-yellow-400">🔴 {repo.issues} issues</span>
                        <span className="text-green-400">🟢 {repo.prs} PRs</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-2">{repo.ultimoCommit}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-slate-800 rounded-2xl p-8 text-center">
                <span className="text-6xl mb-4 block">⚫</span>
                <h3 className="text-xl font-bold mb-2">Conecta tu GitHub</h3>
                <p className="text-slate-400 mb-6">Sincroniza tus repos, issues y PRs</p>
                <button onClick={conectarGitHub} className="bg-slate-700 hover:bg-slate-600 px-6 py-3 rounded-xl">
                  Conectar con GitHub
                </button>
              </div>
            )}
          </div>
        )}

        {/* HACKATHONES */}
        {seccion === "hackathones" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">🏆 Hackathones</h1>
              <button onClick={() => setModal("hackathon")} className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-xl flex items-center gap-2">
                <span>+</span> Agregar
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {hackathones.map(hack => (
                <div key={hack.id} className="bg-slate-800 rounded-2xl p-6 border border-orange-500/30">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold">{hack.nombre}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      hack.status === "ganador" ? "bg-yellow-500/20 text-yellow-400" :
                      hack.status === "completado" ? "bg-green-500/20 text-green-400" :
                      hack.status === "en-progreso" ? "bg-blue-500/20 text-blue-400" :
                      "bg-slate-600 text-slate-400"
                    }`}>
                      {hack.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 mb-2">📅 {hack.fecha} - {hack.fechaFin}</p>
                  <p className="text-sm text-slate-400">👥 {hack.equipo.join(", ")}</p>
                  {hack.proyecto && <p className="text-sm text-orange-400 mt-2">🚀 {hack.proyecto}</p>}
                  {hack.premio && <p className="text-sm text-yellow-400 mt-1">🏆 {hack.premio}</p>}
                </div>
              ))}
              
              {hackathones.length === 0 && (
                <div className="col-span-2 bg-slate-800 rounded-2xl p-8 text-center">
                  <span className="text-4xl mb-4 block">🏆</span>
                  <p className="text-slate-400 mb-4">Registra tus hackathones</p>
                  <button onClick={() => setModal("hackathon")} className="bg-orange-500 hover:bg-orange-600 px-6 py-2 rounded-xl">
                    Agregar hackathon
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CALENDARIO */}
        {seccion === "calendario" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">📅 Calendario</h1>
            
            <div className="bg-slate-800 rounded-2xl p-6">
              <div className="grid grid-cols-7 gap-2 mb-4 text-center text-sm text-slate-400">
                {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map(d => (
                  <div key={d}>{d}</div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 35 }, (_, i) => {
                  const dia = i - new Date(new Date().getFullYear(), new Date().getMonth(), 1).getDay() + 1;
                  const esHoy = dia === new Date().getDate();
                  const fechaDia = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
                  const eventosDelDia = [...recordatorios.filter(r => r.fecha === fechaDia), ...citas.filter(c => c.fecha === fechaDia)];
                  
                  if (dia < 1 || dia > new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()) {
                    return <div key={i} className="aspect-square"></div>;
                  }
                  
                  return (
                    <div 
                      key={i}
                      className={`aspect-square rounded-lg flex flex-col items-center justify-center text-sm relative ${
                        esHoy ? "bg-violet-500 text-white" : "bg-slate-700/50 hover:bg-slate-700"
                      }`}
                    >
                      {dia}
                      {eventosDelDia.length > 0 && (
                        <div className="absolute bottom-1 flex gap-0.5">
                          {eventosDelDia.slice(0, 3).map((_, idx) => (
                            <div key={idx} className="w-1 h-1 bg-blue-400 rounded-full"></div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* EVENTOS DE HOY */}
            <div className="bg-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-4">Eventos de hoy</h3>
              {(() => {
                const hoy = new Date().toISOString().split("T")[0];
                const eventosHoy = [
                  ...recordatorios.filter(r => r.fecha === hoy).map(r => ({ ...r, tipo: "recordatorio" })),
                  ...citas.filter(c => c.fecha === hoy).map(c => ({ ...c, tipo: "cita" })),
                  ...reuniones.filter(r => r.fecha === hoy).map(r => ({ ...r, tipo: "reunion" })),
                ];
                
                if (eventosHoy.length === 0) {
                  return <p className="text-center text-slate-400 py-4">No hay eventos hoy</p>;
                }
                
                return (
                  <div className="space-y-3">
                    {eventosHoy.map((evento, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-xl">
                        <span className="text-xl">
                          {evento.tipo === "recordatorio" ? "🔔" : evento.tipo === "cita" ? "🏥" : "📅"}
                        </span>
                        <div>
                          <p className="font-medium">{evento.titulo}</p>
                          <p className="text-sm text-slate-400">{evento.hora || "Todo el día"}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* CONFIGURACIÓN */}
        {seccion === "configuracion" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">⚙️ Configuración</h1>

            {/* PERFIL */}
            <div className="bg-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-4">Perfil</h3>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center text-2xl">
                  {usuario?.avatar || usuario?.nombre?.[0] || "👤"}
                </div>
                <div>
                  <p className="font-bold text-lg">{usuario?.nombre}</p>
                  <p className="text-slate-400">{usuario?.email}</p>
                  <p className="text-sm text-slate-500">Conectado con {usuario?.authProvider}</p>
                </div>
              </div>
            </div>

            {/* MÓDULOS */}
            <div className="bg-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-4">Módulos activos</h3>
              <p className="text-sm text-slate-400 mb-4">Activa o desactiva los módulos según tus necesidades</p>
              
              <div className="space-y-4">
                {[
                  { id: "personal", nombre: "Personal", descripcion: "Gastos, metas, salud, recordatorios", icono: "👤", color: "blue" },
                  { id: "familia", nombre: "Familia", descripcion: "Miembros, gastos compartidos, medicamentos", icono: "👨‍👩‍👧‍👦", color: "green" },
                  { id: "negocio", nombre: "Negocio", descripcion: "Reuniones, GitHub, hackathones, entregas", icono: "💼", color: "orange" },
                ].map(modulo => (
                  <div key={modulo.id} className="flex items-center justify-between p-4 bg-slate-700/50 rounded-xl">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 bg-${modulo.color}-500/20 rounded-xl flex items-center justify-center text-2xl`}>
                        {modulo.icono}
                      </div>
                      <div>
                        <p className="font-medium">{modulo.nombre}</p>
                        <p className="text-sm text-slate-400">{modulo.descripcion}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setModulosActivos({ ...modulosActivos, [modulo.id]: !modulosActivos[modulo.id as keyof ModuloActivo] })}
                      className={`w-14 h-8 rounded-full transition-colors ${
                        modulosActivos[modulo.id as keyof ModuloActivo] ? `bg-${modulo.color}-500` : "bg-slate-600"
                      }`}
                    >
                      <div className={`w-6 h-6 bg-white rounded-full transition-transform ${
                        modulosActivos[modulo.id as keyof ModuloActivo] ? "translate-x-7" : "translate-x-1"
                      }`}></div>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* NOTIFICACIONES */}
            <div className="bg-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-4">Notificaciones</h3>
              <button
                onClick={async () => {
                  const granted = await requestNotificationPermission();
                  agregarMensajeAgente(granted ? "✅ Notificaciones activadas" : "❌ Notificaciones denegadas");
                  setMostrarAgente(true);
                }}
                className="bg-violet-500 hover:bg-violet-600 px-4 py-2 rounded-xl"
              >
                Activar notificaciones
              </button>
            </div>

            {/* CERRAR SESIÓN */}
            <button
              onClick={logout}
              className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 py-4 rounded-2xl font-medium transition"
            >
              🚪 Cerrar sesión
            </button>
          </div>
        )}
      </main>

      {/* BOTTOM NAVIGATION (MOBILE) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-800 border-t border-slate-700 px-2 py-2 flex justify-around z-40">
        {[
          { id: "dashboard", icono: "📊" },
          { id: "finanzas", icono: "💰" },
          { id: "calendario", icono: "📅" },
          { id: "recordatorios", icono: "🔔" },
          { id: "configuracion", icono: "⚙️" },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setSeccion(item.id)}
            className={`flex flex-col items-center p-2 rounded-xl transition min-w-[56px] ${
              seccion === item.id ? "bg-violet-500/20 text-violet-400" : "text-slate-400"
            }`}
          >
            <span className="text-xl">{item.icono}</span>
            <span className="text-xs mt-1 capitalize">{item.id}</span>
          </button>
        ))}
      </nav>

      {/* PANEL DEL AGENTE */}
      {mostrarAgente && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center">
          <div className="bg-slate-800 w-full md:max-w-lg md:rounded-2xl rounded-t-2xl max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center">
                  🤖
                </div>
                <div>
                  <h3 className="font-bold">Agente Inteligente</h3>
                  <p className="text-xs text-slate-400">{accionesPendientes} acciones pendientes</p>
                </div>
              </div>
              <button onClick={() => setMostrarAgente(false)} className="p-2 hover:bg-slate-700 rounded-lg">
                ✕
              </button>
            </div>

            {/* ACCIONES PENDIENTES */}
            {accionesPendientes > 0 && (
              <div className="p-4 border-b border-slate-700 space-y-2">
                <h4 className="text-sm font-medium text-slate-400">Requiere tu atención:</h4>
                {accionesAgente.filter(a => !a.resuelta).slice(0, 3).map(accion => (
                  <div key={accion.id} className="bg-slate-700/50 rounded-xl p-3">
                    <p className="text-sm mb-2">{accion.mensaje}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setAccionesAgente(accionesAgente.map(a => a.id === accion.id ? { ...a, resuelta: true } : a))}
                        className="bg-green-500/20 text-green-400 px-3 py-1 rounded-lg text-sm"
                      >
                        ✓ Aprobar
                      </button>
                      <button
                        onClick={() => setAccionesAgente(accionesAgente.map(a => a.id === accion.id ? { ...a, resuelta: true } : a))}
                        className="bg-slate-600 text-slate-300 px-3 py-1 rounded-lg text-sm"
                      >
                        Posponer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CHAT */}
            <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {mensajesAgente.length === 0 && (
                <div className="text-center py-8">
                  <span className="text-4xl mb-4 block">🤖</span>
                  <p className="text-slate-400">¡Hola! Soy tu asistente.</p>
                  <p className="text-sm text-slate-500">Pregúntame sobre gastos, metas, recordatorios...</p>
                </div>
              )}
              {mensajesAgente.map(msg => (
                <div key={msg.id} className={`flex ${msg.tipo === "usuario" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-2xl p-3 ${
                    msg.tipo === "usuario" 
                      ? "bg-violet-500 text-white" 
                      : "bg-slate-700"
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.mensaje}</p>
                    {msg.opciones && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {msg.opciones.map((op, idx) => (
                          <button
                            key={idx}
                            onClick={op.accion}
                            className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg text-sm"
                          >
                            {op.texto}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* INPUT */}
            <div className="p-4 border-t border-slate-700 flex gap-2">
              <input
                type="text"
                value={inputAgente}
                onChange={e => setInputAgente(e.target.value)}
                onKeyDown={e => e.key === "Enter" && procesarMensajeUsuario()}
                placeholder="Escribe un mensaje..."
                className="flex-1 bg-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              <button
                onClick={procesarMensajeUsuario}
                className="bg-violet-500 hover:bg-violet-600 px-4 rounded-xl"
              >
                ➤
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALES */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center" onClick={() => setModal(null)}>
          <div className="bg-slate-800 w-full md:max-w-md md:rounded-2xl rounded-t-2xl p-6" onClick={e => e.stopPropagation()}>
            {/* MODAL CUENTA */}
            {modal === "cuenta" && (
              <>
                <h3 className="text-xl font-bold mb-4">🏦 Agregar cuenta</h3>
                <div className="space-y-4">
                  <select
                    value={formCuenta.banco}
                    onChange={e => setFormCuenta({ ...formCuenta, banco: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  >
                    <option value="">Selecciona banco</option>
                    {BANCOS.map(b => <option key={b.nombre} value={b.nombre}>{b.icono} {b.nombre}</option>)}
                  </select>
                  <select
                    value={formCuenta.tipo}
                    onChange={e => setFormCuenta({ ...formCuenta, tipo: e.target.value as "debito" | "credito" | "ahorro" })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  >
                    <option value="debito">Débito</option>
                    <option value="credito">Crédito</option>
                    <option value="ahorro">Ahorro</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Últimos 4 dígitos"
                    maxLength={4}
                    value={formCuenta.ultimos4}
                    onChange={e => setFormCuenta({ ...formCuenta, ultimos4: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <input
                    type="number"
                    placeholder="Saldo actual"
                    value={formCuenta.saldo || ""}
                    onChange={e => setFormCuenta({ ...formCuenta, saldo: Number(e.target.value) })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <button onClick={agregarCuenta} className="w-full bg-blue-500 hover:bg-blue-600 py-3 rounded-xl font-medium">
                    Agregar cuenta
                  </button>
                </div>
              </>
            )}

            {/* MODAL TRANSACCIÓN */}
            {modal === "transaccion" && (
              <>
                <h3 className="text-xl font-bold mb-4">💸 Nueva transacción</h3>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFormTransaccion({ ...formTransaccion, tipo: "gasto" })}
                      className={`flex-1 py-2 rounded-xl ${formTransaccion.tipo === "gasto" ? "bg-red-500" : "bg-slate-700"}`}
                    >
                      Gasto
                    </button>
                    <button
                      onClick={() => setFormTransaccion({ ...formTransaccion, tipo: "ingreso" })}
                      className={`flex-1 py-2 rounded-xl ${formTransaccion.tipo === "ingreso" ? "bg-green-500" : "bg-slate-700"}`}
                    >
                      Ingreso
                    </button>
                  </div>
                  <input
                    type="number"
                    placeholder="Monto"
                    value={formTransaccion.monto || ""}
                    onChange={e => setFormTransaccion({ ...formTransaccion, monto: Number(e.target.value) })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <input
                    type="text"
                    placeholder="Descripción"
                    value={formTransaccion.descripcion}
                    onChange={e => setFormTransaccion({ ...formTransaccion, descripcion: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <select
                    value={formTransaccion.categoria}
                    onChange={e => setFormTransaccion({ ...formTransaccion, categoria: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  >
                    {CATEGORIAS_GASTO.map(c => <option key={c.id} value={c.id}>{c.icono} {c.nombre}</option>)}
                  </select>
                  <select
                    value={formTransaccion.cuentaId}
                    onChange={e => setFormTransaccion({ ...formTransaccion, cuentaId: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  >
                    <option value="">Selecciona cuenta</option>
                    {cuentas.map(c => <option key={c.id} value={c.id}>{c.banco} ****{c.ultimos4}</option>)}
                  </select>
                  <button onClick={agregarTransaccion} className="w-full bg-violet-500 hover:bg-violet-600 py-3 rounded-xl font-medium">
                    Registrar
                  </button>
                </div>
              </>
            )}

            {/* MODAL RECORDATORIO */}
            {modal === "recordatorio" && (
              <>
                <h3 className="text-xl font-bold mb-4">🔔 Nuevo recordatorio</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Título"
                    value={formRecordatorio.titulo}
                    onChange={e => setFormRecordatorio({ ...formRecordatorio, titulo: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <textarea
                    placeholder="Descripción (opcional)"
                    value={formRecordatorio.descripcion}
                    onChange={e => setFormRecordatorio({ ...formRecordatorio, descripcion: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3 resize-none h-20"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="date"
                      value={formRecordatorio.fecha}
                      onChange={e => setFormRecordatorio({ ...formRecordatorio, fecha: e.target.value })}
                      className="bg-slate-700 rounded-xl px-4 py-3"
                    />
                    <input
                      type="time"
                      value={formRecordatorio.hora}
                      onChange={e => setFormRecordatorio({ ...formRecordatorio, hora: e.target.value })}
                      className="bg-slate-700 rounded-xl px-4 py-3"
                    />
                  </div>
                  <select
                    value={formRecordatorio.prioridad}
                    onChange={e => setFormRecordatorio({ ...formRecordatorio, prioridad: e.target.value as "baja" | "media" | "alta" })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  >
                    <option value="baja">🟢 Prioridad baja</option>
                    <option value="media">🟡 Prioridad media</option>
                    <option value="alta">🔴 Prioridad alta</option>
                  </select>
                  <button onClick={agregarRecordatorio} className="w-full bg-violet-500 hover:bg-violet-600 py-3 rounded-xl font-medium">
                    Crear recordatorio
                  </button>
                </div>
              </>
            )}

            {/* MODAL META */}
            {modal === "meta" && (
              <>
                <h3 className="text-xl font-bold mb-4">🎯 Nueva meta de ahorro</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Nombre de la meta"
                    value={formMeta.nombre}
                    onChange={e => setFormMeta({ ...formMeta, nombre: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <input
                    type="number"
                    placeholder="Monto objetivo"
                    value={formMeta.meta || ""}
                    onChange={e => setFormMeta({ ...formMeta, meta: Number(e.target.value) })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <input
                    type="date"
                    value={formMeta.fechaMeta}
                    onChange={e => setFormMeta({ ...formMeta, fechaMeta: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <div className="flex gap-2 flex-wrap">
                    {["🎯", "🏖️", "🚗", "🏠", "💻", "🎓", "💍", "✈️"].map(emoji => (
                      <button
                        key={emoji}
                        onClick={() => setFormMeta({ ...formMeta, icono: emoji })}
                        className={`text-2xl p-2 rounded-lg ${formMeta.icono === emoji ? "bg-violet-500" : "bg-slate-700"}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                  <button onClick={agregarMeta} className="w-full bg-blue-500 hover:bg-blue-600 py-3 rounded-xl font-medium">
                    Crear meta
                  </button>
                </div>
              </>
            )}

            {/* MODAL MIEMBRO FAMILIA */}
            {modal === "miembro" && (
              <>
                <h3 className="text-xl font-bold mb-4">👨‍👩‍👧‍👦 Agregar miembro</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Nombre"
                    value={formMiembro.nombre}
                    onChange={e => setFormMiembro({ ...formMiembro, nombre: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <select
                    value={formMiembro.relacion}
                    onChange={e => setFormMiembro({ ...formMiembro, relacion: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  >
                    <option value="">Relación</option>
                    {RELACIONES_FAMILIA.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <input
                    type="number"
                    placeholder="Edad"
                    value={formMiembro.edad || ""}
                    onChange={e => setFormMiembro({ ...formMiembro, edad: Number(e.target.value) })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <button onClick={agregarMiembro} className="w-full bg-green-500 hover:bg-green-600 py-3 rounded-xl font-medium">
                    Agregar miembro
                  </button>
                </div>
              </>
            )}

            {/* MODAL REUNIÓN */}
            {modal === "reunion" && (
              <>
                <h3 className="text-xl font-bold mb-4">📅 Nueva reunión</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Título"
                    value={formReunion.titulo}
                    onChange={e => setFormReunion({ ...formReunion, titulo: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="date"
                      value={formReunion.fecha}
                      onChange={e => setFormReunion({ ...formReunion, fecha: e.target.value })}
                      className="bg-slate-700 rounded-xl px-4 py-3"
                    />
                    <input
                      type="time"
                      value={formReunion.hora}
                      onChange={e => setFormReunion({ ...formReunion, hora: e.target.value })}
                      className="bg-slate-700 rounded-xl px-4 py-3"
                    />
                  </div>
                  <input
                    type="number"
                    placeholder="Duración (minutos)"
                    value={formReunion.duracion || ""}
                    onChange={e => setFormReunion({ ...formReunion, duracion: Number(e.target.value) })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <input
                    type="text"
                    placeholder="Participantes (separados por coma)"
                    value={formReunion.participantes}
                    onChange={e => setFormReunion({ ...formReunion, participantes: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <button onClick={agregarReunion} className="w-full bg-orange-500 hover:bg-orange-600 py-3 rounded-xl font-medium">
                    Crear reunión
                  </button>
                </div>
              </>
            )}

            {/* MODAL HACKATHON */}
            {modal === "hackathon" && (
              <>
                <h3 className="text-xl font-bold mb-4">🏆 Nuevo hackathon</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Nombre del hackathon"
                    value={formHackathon.nombre}
                    onChange={e => setFormHackathon({ ...formHackathon, nombre: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="date"
                      placeholder="Fecha inicio"
                      value={formHackathon.fecha}
                      onChange={e => setFormHackathon({ ...formHackathon, fecha: e.target.value })}
                      className="bg-slate-700 rounded-xl px-4 py-3"
                    />
                    <input
                      type="date"
                      placeholder="Fecha fin"
                      value={formHackathon.fechaFin}
                      onChange={e => setFormHackathon({ ...formHackathon, fechaFin: e.target.value })}
                      className="bg-slate-700 rounded-xl px-4 py-3"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Equipo (separados por coma)"
                    value={formHackathon.equipo}
                    onChange={e => setFormHackathon({ ...formHackathon, equipo: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <input
                    type="text"
                    placeholder="Nombre del proyecto"
                    value={formHackathon.proyecto}
                    onChange={e => setFormHackathon({ ...formHackathon, proyecto: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <button onClick={agregarHackathon} className="w-full bg-orange-500 hover:bg-orange-600 py-3 rounded-xl font-medium">
                    Registrar hackathon
                  </button>
                </div>
              </>
            )}

            {/* MODAL PAGO PROGRAMADO */}
            {modal === "pago" && (
              <>
                <h3 className="text-xl font-bold mb-4">📱 Programar pago</h3>
                <div className="space-y-4">
                  <select
                    value={formPago.servicio}
                    onChange={e => setFormPago({ ...formPago, servicio: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  >
                    <option value="">Selecciona servicio</option>
                    {SERVICIOS.map(s => <option key={s.id} value={s.id}>{s.icono} {s.nombre}</option>)}
                  </select>
                  <input
                    type="number"
                    placeholder="Monto"
                    value={formPago.monto || ""}
                    onChange={e => setFormPago({ ...formPago, monto: Number(e.target.value) })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <select
                    value={formPago.cuentaId}
                    onChange={e => setFormPago({ ...formPago, cuentaId: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  >
                    <option value="">Selecciona cuenta</option>
                    {cuentas.map(c => <option key={c.id} value={c.id}>{c.banco} ****{c.ultimos4}</option>)}
                  </select>
                  <input
                    type="date"
                    value={formPago.fecha}
                    onChange={e => setFormPago({ ...formPago, fecha: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <select
                    value={formPago.recurrencia}
                    onChange={e => setFormPago({ ...formPago, recurrencia: e.target.value as "unica" | "semanal" | "quincenal" | "mensual" })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  >
                    <option value="unica">Pago único</option>
                    <option value="semanal">Semanal</option>
                    <option value="quincenal">Quincenal</option>
                    <option value="mensual">Mensual</option>
                  </select>
                  <button onClick={agregarPagoProgramado} className="w-full bg-blue-500 hover:bg-blue-600 py-3 rounded-xl font-medium">
                    Programar pago
                  </button>
                </div>
              </>
            )}

            {/* MODAL CITA MÉDICA */}
            {modal === "cita" && (
              <>
                <h3 className="text-xl font-bold mb-4">🏥 Nueva cita médica</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Motivo de la cita"
                    value={formCita.titulo}
                    onChange={e => setFormCita({ ...formCita, titulo: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <input
                    type="text"
                    placeholder="Doctor"
                    value={formCita.doctor}
                    onChange={e => setFormCita({ ...formCita, doctor: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <input
                    type="text"
                    placeholder="Especialidad"
                    value={formCita.especialidad}
                    onChange={e => setFormCita({ ...formCita, especialidad: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="date"
                      value={formCita.fecha}
                      onChange={e => setFormCita({ ...formCita, fecha: e.target.value })}
                      className="bg-slate-700 rounded-xl px-4 py-3"
                    />
                    <input
                      type="time"
                      value={formCita.hora}
                      onChange={e => setFormCita({ ...formCita, hora: e.target.value })}
                      className="bg-slate-700 rounded-xl px-4 py-3"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Ubicación"
                    value={formCita.ubicacion}
                    onChange={e => setFormCita({ ...formCita, ubicacion: e.target.value })}
                    className="w-full bg-slate-700 rounded-xl px-4 py-3"
                  />
                  <button onClick={agregarCita} className="w-full bg-green-500 hover:bg-green-600 py-3 rounded-xl font-medium">
                    Agendar cita
                  </button>
                </div>
              </>
            )}

            {/* MODAL VINCULAR BANCO */}
            {modal === "vincular-banco" && (
              <>
                <h3 className="text-xl font-bold mb-4">🏦 Vincular banco</h3>
                <p className="text-slate-400 text-sm mb-4">Selecciona tu banco para conectar tu cuenta</p>
                <div className="grid grid-cols-2 gap-3">
                  {BANCOS.map(banco => (
                    <button
                      key={banco.nombre}
                      onClick={() => conectarBanco(banco.nombre)}
                      className={`bg-gradient-to-br ${banco.color} p-4 rounded-xl text-center hover:scale-105 transition`}
                    >
                      <span className="text-2xl block mb-1">{banco.icono}</span>
                      <span className="text-sm">{banco.nombre}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
