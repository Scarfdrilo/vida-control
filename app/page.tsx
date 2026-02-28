"use client";

import { useState, useEffect, useRef } from "react";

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

interface CuentaBancaria {
  id: string;
  banco: string;
  tipo: "debito" | "credito" | "ahorro";
  ultimos4: string;
  alias: string;
  saldo: number;
  limite?: number;
  color: string;
}

interface Transaccion {
  id: string;
  tipo: "ingreso" | "gasto" | "transferencia" | "pago";
  monto: number;
  descripcion: string;
  categoria: string;
  fecha: string;
  cuentaOrigen?: string;
  cuentaDestino?: string;
  estado: "pendiente" | "completada" | "cancelada";
}

interface PagoServicio {
  id: string;
  nombre: string;
  icono: string;
  categoria: string;
  montoMinimo?: number;
}

interface Recordatorio {
  id: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string;
  categoria: string;
  recurrencia: string;
  monto?: number;
  completado: boolean;
  alertaDiaAntes: boolean;
  prioridad: string;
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
  cuentaOrigen?: string;
  cuentaDestino?: string;
  frecuencia: "diario" | "semanal" | "quincenal" | "mensual";
  montoAutomatico: number;
  activo: boolean;
}

interface MensajeAgente {
  id: string;
  tipo: "agente" | "usuario" | "confirmacion";
  mensaje: string;
  opciones?: { texto: string; accion: () => void }[];
  timestamp: Date;
}

// ==================== DATOS ====================
const bancosDisponibles = [
  { nombre: "BBVA", color: "from-blue-600 to-blue-800", icono: "🏦" },
  { nombre: "Santander", color: "from-red-600 to-red-800", icono: "🔴" },
  { nombre: "Banorte", color: "from-red-500 to-orange-600", icono: "🟠" },
  { nombre: "HSBC", color: "from-red-600 to-red-700", icono: "🔺" },
  { nombre: "Citibanamex", color: "from-blue-500 to-cyan-600", icono: "💙" },
  { nombre: "Scotiabank", color: "from-red-700 to-red-900", icono: "🍁" },
  { nombre: "Nu", color: "from-purple-600 to-purple-800", icono: "💜" },
  { nombre: "Rappi", color: "from-orange-500 to-pink-500", icono: "🧡" },
];

const serviciosPago: PagoServicio[] = [
  { id: "liverpool", nombre: "Liverpool", icono: "🛍️", categoria: "Tiendas" },
  { id: "sears", nombre: "Sears", icono: "🏬", categoria: "Tiendas" },
  { id: "sanborns", nombre: "Sanborns", icono: "📚", categoria: "Tiendas" },
  { id: "coppel", nombre: "Coppel", icono: "🏪", categoria: "Tiendas" },
  { id: "elektra", nombre: "Elektra", icono: "⚡", categoria: "Tiendas" },
  { id: "palacio", nombre: "Palacio de Hierro", icono: "👑", categoria: "Tiendas" },
  { id: "telmex", nombre: "Telmex", icono: "📞", categoria: "Servicios" },
  { id: "cfe", nombre: "CFE (Luz)", icono: "💡", categoria: "Servicios" },
  { id: "agua", nombre: "Agua", icono: "💧", categoria: "Servicios" },
  { id: "gas", nombre: "Gas Natural", icono: "🔥", categoria: "Servicios" },
  { id: "netflix", nombre: "Netflix", icono: "🎬", categoria: "Streaming" },
  { id: "spotify", nombre: "Spotify", icono: "🎵", categoria: "Streaming" },
  { id: "disney", nombre: "Disney+", icono: "✨", categoria: "Streaming" },
  { id: "amazon", nombre: "Amazon Prime", icono: "📦", categoria: "Streaming" },
];

const iconosCategorias: Record<string, string> = {
  pagos: "💳", familia: "👨‍👩‍👧‍👦", salud: "💊", finanzas: "📈",
  hogar: "🏠", trabajo: "💼", escuela: "🎒", comida: "🥗",
  transporte: "🚗", entretenimiento: "🎮", servicios: "📱",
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

const recetasSaludables = [
  { nombre: "🥗 Ensalada mediterránea", calorias: 320, tiempo: "15 min", ingredientes: ["Lechuga", "Tomate", "Pepino", "Aceitunas", "Queso feta"] },
  { nombre: "🍗 Pollo a la plancha", calorias: 280, tiempo: "20 min", ingredientes: ["Pechuga de pollo", "Limón", "Hierbas", "Verduras"] },
  { nombre: "🐟 Salmón al horno", calorias: 350, tiempo: "25 min", ingredientes: ["Salmón", "Espárragos", "Limón", "Ajo"] },
  { nombre: "🥣 Bowl de quinoa", calorias: 400, tiempo: "20 min", ingredientes: ["Quinoa", "Aguacate", "Huevo", "Espinacas"] },
];

const plantillasAhorro = [
  { nombre: "50/30/20", descripcion: "50% necesidades, 30% deseos, 20% ahorro", icono: "📊" },
  { nombre: "Método Kakeibo", descripcion: "Sistema japonés de ahorro consciente", icono: "🎌" },
  { nombre: "Reto 52 semanas", descripcion: "Ahorra incrementalmente cada semana", icono: "📈" },
  { nombre: "Sobres de efectivo", descripcion: "Divide tu dinero en categorías", icono: "✉️" },
];

// ==================== COMPONENTE PRINCIPAL ====================
export default function Home() {
  // Auth
  const [autenticado, setAutenticado] = useState(false);
  const [vistaAuth, setVistaAuth] = useState<"login" | "registro" | "plan">("login");
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [formAuth, setFormAuth] = useState({ email: "", password: "", nombre: "" });
  const [planSeleccionado, setPlanSeleccionado] = useState<"individual" | "familiar">("individual");

  // Datos principales
  const [cuentas, setCuentas] = useState<CuentaBancaria[]>([]);
  const [transacciones, setTransacciones] = useState<Transaccion[]>([]);
  const [recordatorios, setRecordatorios] = useState<Recordatorio[]>([]);
  const [hijos, setHijos] = useState<Hijo[]>([]);
  const [ciclo, setCiclo] = useState<CicloMenstrual>({ ultimoPeriodo: "", duracionCiclo: 28, duracionPeriodo: 5 });
  const [planesAhorro, setPlanesAhorro] = useState<PlanAhorro[]>([]);

  // UI
  const [seccionActual, setSeccionActual] = useState<string>("dashboard");
  const [mostrarModal, setMostrarModal] = useState<string | null>(null);
  const [periodoReporte, setPeriodoReporte] = useState<"semana" | "quincena" | "mes">("mes");

  // Agente virtual
  const [mensajesAgente, setMensajesAgente] = useState<MensajeAgente[]>([]);
  const [mostrarAgente, setMostrarAgente] = useState(false);
  const [inputAgente, setInputAgente] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);

  // Formularios
  const [nuevaCuenta, setNuevaCuenta] = useState({ banco: "", tipo: "debito" as const, ultimos4: "", alias: "", saldo: 0, limite: 0 });
  const [nuevoIngreso, setNuevoIngreso] = useState({ monto: 0, descripcion: "", categoria: "finanzas", cuenta: "", fecha: new Date().toISOString().split("T")[0] });
  const [nuevoGasto, setNuevoGasto] = useState({ monto: 0, descripcion: "", categoria: "pagos", cuenta: "", fecha: new Date().toISOString().split("T")[0] });
  const [nuevoPago, setNuevoPago] = useState({ servicio: "", monto: 0, cuenta: "" });
  const [nuevoPlanAhorro, setNuevoPlanAhorro] = useState({ nombre: "", meta: 0, fechaMeta: "", cuentaOrigen: "", cuentaDestino: "", frecuencia: "mensual" as const, montoAutomatico: 0 });
  const [nuevoHijo, setNuevoHijo] = useState({ nombre: "", edad: 0, escuela: "", grado: "" });

  // Cargar datos
  useEffect(() => {
    const datos = {
      usuario: localStorage.getItem("vc-usuario"),
      cuentas: localStorage.getItem("vc-cuentas"),
      transacciones: localStorage.getItem("vc-transacciones"),
      recordatorios: localStorage.getItem("vc-recordatorios"),
      hijos: localStorage.getItem("vc-hijos"),
      ciclo: localStorage.getItem("vc-ciclo"),
      ahorros: localStorage.getItem("vc-ahorros"),
    };

    if (datos.usuario) { setUsuario(JSON.parse(datos.usuario)); setAutenticado(true); }
    if (datos.cuentas) setCuentas(JSON.parse(datos.cuentas));
    if (datos.transacciones) setTransacciones(JSON.parse(datos.transacciones));
    if (datos.recordatorios) setRecordatorios(JSON.parse(datos.recordatorios));
    if (datos.hijos) setHijos(JSON.parse(datos.hijos));
    if (datos.ciclo) setCiclo(JSON.parse(datos.ciclo));
    if (datos.ahorros) setPlanesAhorro(JSON.parse(datos.ahorros));
  }, []);

  // Guardar datos
  useEffect(() => {
    if (usuario) localStorage.setItem("vc-usuario", JSON.stringify(usuario));
    localStorage.setItem("vc-cuentas", JSON.stringify(cuentas));
    localStorage.setItem("vc-transacciones", JSON.stringify(transacciones));
    localStorage.setItem("vc-recordatorios", JSON.stringify(recordatorios));
    localStorage.setItem("vc-hijos", JSON.stringify(hijos));
    localStorage.setItem("vc-ciclo", JSON.stringify(ciclo));
    localStorage.setItem("vc-ahorros", JSON.stringify(planesAhorro));
  }, [usuario, cuentas, transacciones, recordatorios, hijos, ciclo, planesAhorro]);

  // Auto-scroll chat
  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [mensajesAgente]);

  // ==================== FUNCIONES AGENTE ====================
  const agregarMensajeAgente = (mensaje: string, opciones?: { texto: string; accion: () => void }[]) => {
    setMensajesAgente(prev => [...prev, {
      id: Date.now().toString(),
      tipo: opciones ? "confirmacion" : "agente",
      mensaje,
      opciones,
      timestamp: new Date(),
    }]);
  };

  const agregarMensajeUsuario = (mensaje: string) => {
    setMensajesAgente(prev => [...prev, {
      id: Date.now().toString(),
      tipo: "usuario",
      mensaje,
      timestamp: new Date(),
    }]);
  };

  const iniciarAgente = () => {
    setMostrarAgente(true);
    if (mensajesAgente.length === 0) {
      setTimeout(() => {
        agregarMensajeAgente(`¡Hola ${usuario?.nombre?.split(" ")[0]}! 👋 Soy tu asistente financiero. ¿En qué puedo ayudarte hoy?`);
      }, 500);
    }
  };

  // ==================== FUNCIONES DE DATOS ====================
  const hoy = new Date().toISOString().split("T")[0];

  const calcularFinanzas = () => {
    const ahora = new Date();
    let fechaInicio = new Date();

    if (periodoReporte === "semana") fechaInicio.setDate(ahora.getDate() - 7);
    else if (periodoReporte === "quincena") fechaInicio.setDate(ahora.getDate() - 15);
    else fechaInicio.setMonth(ahora.getMonth() - 1);

    const fechaInicioStr = fechaInicio.toISOString().split("T")[0];

    const ingresos = transacciones
      .filter(t => t.tipo === "ingreso" && t.fecha >= fechaInicioStr)
      .reduce((sum, t) => sum + t.monto, 0);

    const gastos = transacciones
      .filter(t => (t.tipo === "gasto" || t.tipo === "pago") && t.fecha >= fechaInicioStr)
      .reduce((sum, t) => sum + t.monto, 0);

    const gastosPorCategoria = transacciones
      .filter(t => (t.tipo === "gasto" || t.tipo === "pago") && t.fecha >= fechaInicioStr)
      .reduce((acc, t) => {
        acc[t.categoria] = (acc[t.categoria] || 0) + t.monto;
        return acc;
      }, {} as Record<string, number>);

    return { ingresos, gastos, balance: ingresos - gastos, gastosPorCategoria };
  };

  const finanzas = calcularFinanzas();
  const saldoTotal = cuentas.filter(c => c.tipo !== "credito").reduce((sum, c) => sum + c.saldo, 0);
  const deudaTotal = cuentas.filter(c => c.tipo === "credito").reduce((sum, c) => sum + (c.limite || 0) - c.saldo, 0);

  // Calcular ciclo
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

  // ==================== ACCIONES CON CONFIRMACIÓN ====================
  const agregarCuenta = () => {
    if (!nuevaCuenta.banco || !nuevaCuenta.ultimos4) return;
    
    const banco = bancosDisponibles.find(b => b.nombre === nuevaCuenta.banco);
    const cuenta: CuentaBancaria = {
      id: Date.now().toString(),
      ...nuevaCuenta,
      color: banco?.color || "from-gray-600 to-gray-800",
    };

    agregarMensajeAgente(
      `🏦 ¿Confirmas vincular tu tarjeta ${nuevaCuenta.tipo} de **${nuevaCuenta.banco}** terminación **${nuevaCuenta.ultimos4}**?`,
      [
        {
          texto: "✅ Sí, vincular",
          accion: () => {
            setCuentas([...cuentas, cuenta]);
            setMostrarModal(null);
            setNuevaCuenta({ banco: "", tipo: "debito", ultimos4: "", alias: "", saldo: 0, limite: 0 });
            agregarMensajeAgente(`✅ ¡Listo! Tu tarjeta ${nuevaCuenta.banco} ****${nuevaCuenta.ultimos4} ha sido vinculada exitosamente.`);
          }
        },
        {
          texto: "❌ Cancelar",
          accion: () => agregarMensajeAgente("Operación cancelada. Tu tarjeta no fue vinculada.")
        }
      ]
    );
    setMostrarAgente(true);
  };

  const registrarIngreso = () => {
    if (!nuevoIngreso.monto || !nuevoIngreso.cuenta) return;

    const cuenta = cuentas.find(c => c.id === nuevoIngreso.cuenta);
    
    agregarMensajeAgente(
      `💵 ¿Confirmas registrar un ingreso de **$${nuevoIngreso.monto.toLocaleString()}** en tu cuenta ${cuenta?.banco} ****${cuenta?.ultimos4}?\n\n📝 Concepto: ${nuevoIngreso.descripcion || "Sin descripción"}`,
      [
        {
          texto: "✅ Sí, registrar",
          accion: () => {
            // Actualizar saldo de cuenta
            setCuentas(cuentas.map(c => 
              c.id === nuevoIngreso.cuenta 
                ? { ...c, saldo: c.saldo + nuevoIngreso.monto }
                : c
            ));

            // Agregar transacción
            const transaccion: Transaccion = {
              id: Date.now().toString(),
              tipo: "ingreso",
              monto: nuevoIngreso.monto,
              descripcion: nuevoIngreso.descripcion || "Ingreso",
              categoria: nuevoIngreso.categoria,
              fecha: nuevoIngreso.fecha,
              cuentaDestino: nuevoIngreso.cuenta,
              estado: "completada",
            };
            setTransacciones([transaccion, ...transacciones]);

            setMostrarModal(null);
            setNuevoIngreso({ monto: 0, descripcion: "", categoria: "finanzas", cuenta: "", fecha: hoy });
            agregarMensajeAgente(`✅ ¡Ingreso registrado! Se agregaron $${nuevoIngreso.monto.toLocaleString()} a tu cuenta.`);
          }
        },
        {
          texto: "❌ Cancelar",
          accion: () => agregarMensajeAgente("Operación cancelada.")
        }
      ]
    );
    setMostrarAgente(true);
  };

  const registrarGasto = () => {
    if (!nuevoGasto.monto || !nuevoGasto.cuenta) return;

    const cuenta = cuentas.find(c => c.id === nuevoGasto.cuenta);
    
    if (cuenta && cuenta.tipo !== "credito" && cuenta.saldo < nuevoGasto.monto) {
      agregarMensajeAgente(`⚠️ No tienes suficiente saldo en ${cuenta.banco} ****${cuenta.ultimos4}. Saldo disponible: $${cuenta.saldo.toLocaleString()}`);
      setMostrarAgente(true);
      return;
    }

    agregarMensajeAgente(
      `💸 ¿Confirmas registrar un gasto de **$${nuevoGasto.monto.toLocaleString()}** desde tu cuenta ${cuenta?.banco} ****${cuenta?.ultimos4}?\n\n📝 Concepto: ${nuevoGasto.descripcion || "Sin descripción"}\n📂 Categoría: ${nuevoGasto.categoria}`,
      [
        {
          texto: "✅ Sí, registrar",
          accion: () => {
            setCuentas(cuentas.map(c => 
              c.id === nuevoGasto.cuenta 
                ? { ...c, saldo: c.tipo === "credito" ? c.saldo : c.saldo - nuevoGasto.monto }
                : c
            ));

            const transaccion: Transaccion = {
              id: Date.now().toString(),
              tipo: "gasto",
              monto: nuevoGasto.monto,
              descripcion: nuevoGasto.descripcion || "Gasto",
              categoria: nuevoGasto.categoria,
              fecha: nuevoGasto.fecha,
              cuentaOrigen: nuevoGasto.cuenta,
              estado: "completada",
            };
            setTransacciones([transaccion, ...transacciones]);

            setMostrarModal(null);
            setNuevoGasto({ monto: 0, descripcion: "", categoria: "pagos", cuenta: "", fecha: hoy });
            agregarMensajeAgente(`✅ ¡Gasto registrado! Se descontaron $${nuevoGasto.monto.toLocaleString()} de tu cuenta.`);
          }
        },
        {
          texto: "❌ Cancelar",
          accion: () => agregarMensajeAgente("Operación cancelada.")
        }
      ]
    );
    setMostrarAgente(true);
  };

  const realizarPago = () => {
    if (!nuevoPago.servicio || !nuevoPago.monto || !nuevoPago.cuenta) return;

    const servicio = serviciosPago.find(s => s.id === nuevoPago.servicio);
    const cuenta = cuentas.find(c => c.id === nuevoPago.cuenta);

    if (cuenta && cuenta.tipo !== "credito" && cuenta.saldo < nuevoPago.monto) {
      agregarMensajeAgente(`⚠️ Saldo insuficiente en ${cuenta.banco} ****${cuenta.ultimos4}. Disponible: $${cuenta.saldo.toLocaleString()}`);
      setMostrarAgente(true);
      return;
    }

    agregarMensajeAgente(
      `${servicio?.icono} ¿Confirmas pagar **$${nuevoPago.monto.toLocaleString()}** a **${servicio?.nombre}** desde tu cuenta ${cuenta?.banco} ****${cuenta?.ultimos4}?`,
      [
        {
          texto: "✅ Sí, pagar",
          accion: () => {
            setCuentas(cuentas.map(c => 
              c.id === nuevoPago.cuenta 
                ? { ...c, saldo: c.tipo === "credito" ? c.saldo : c.saldo - nuevoPago.monto }
                : c
            ));

            const transaccion: Transaccion = {
              id: Date.now().toString(),
              tipo: "pago",
              monto: nuevoPago.monto,
              descripcion: `Pago a ${servicio?.nombre}`,
              categoria: servicio?.categoria.toLowerCase() || "servicios",
              fecha: hoy,
              cuentaOrigen: nuevoPago.cuenta,
              estado: "completada",
            };
            setTransacciones([transaccion, ...transacciones]);

            setMostrarModal(null);
            setNuevoPago({ servicio: "", monto: 0, cuenta: "" });
            agregarMensajeAgente(`✅ ¡Pago exitoso! Se pagaron $${nuevoPago.monto.toLocaleString()} a ${servicio?.nombre}.`);
          }
        },
        {
          texto: "❌ Cancelar",
          accion: () => agregarMensajeAgente("Pago cancelado.")
        }
      ]
    );
    setMostrarAgente(true);
  };

  const crearPlanAhorro = () => {
    if (!nuevoPlanAhorro.nombre || !nuevoPlanAhorro.meta || !nuevoPlanAhorro.cuentaOrigen || !nuevoPlanAhorro.cuentaDestino) return;

    const cuentaOrigen = cuentas.find(c => c.id === nuevoPlanAhorro.cuentaOrigen);
    const cuentaDestino = cuentas.find(c => c.id === nuevoPlanAhorro.cuentaDestino);

    agregarMensajeAgente(
      `🎯 ¿Confirmas crear el plan de ahorro **"${nuevoPlanAhorro.nombre}"**?\n\n💰 Meta: $${nuevoPlanAhorro.meta.toLocaleString()}\n📤 De: ${cuentaOrigen?.banco} ****${cuentaOrigen?.ultimos4}\n📥 A: ${cuentaDestino?.banco} ****${cuentaDestino?.ultimos4}\n🔄 Frecuencia: ${nuevoPlanAhorro.frecuencia}\n💵 Monto automático: $${nuevoPlanAhorro.montoAutomatico.toLocaleString()}`,
      [
        {
          texto: "✅ Sí, crear plan",
          accion: () => {
            const plan: PlanAhorro = {
              ...nuevoPlanAhorro,
              actual: 0,
              fechaInicio: hoy,
              activo: true,
            };
            setPlanesAhorro([...planesAhorro, plan]);

            setMostrarModal(null);
            setNuevoPlanAhorro({ nombre: "", meta: 0, fechaMeta: "", cuentaOrigen: "", cuentaDestino: "", frecuencia: "mensual", montoAutomatico: 0 });
            agregarMensajeAgente(`✅ ¡Plan de ahorro creado! Transferiré $${nuevoPlanAhorro.montoAutomatico.toLocaleString()} ${nuevoPlanAhorro.frecuencia} a tu cuenta de ahorro. Te avisaré antes de cada transferencia.`);
          }
        },
        {
          texto: "❌ Cancelar",
          accion: () => agregarMensajeAgente("Plan de ahorro no creado.")
        }
      ]
    );
    setMostrarAgente(true);
  };

  const ejecutarTransferenciaAhorro = (plan: PlanAhorro) => {
    const cuentaOrigen = cuentas.find(c => c.id === plan.cuentaOrigen);
    const cuentaDestino = cuentas.find(c => c.id === plan.cuentaDestino);

    if (!cuentaOrigen || cuentaOrigen.saldo < plan.montoAutomatico) {
      agregarMensajeAgente(`⚠️ No puedo transferir a tu plan "${plan.nombre}" porque no tienes suficiente saldo en ${cuentaOrigen?.banco}.`);
      return;
    }

    agregarMensajeAgente(
      `💰 Es momento de ahorrar para **"${plan.nombre}"**. ¿Confirmas transferir **$${plan.montoAutomatico.toLocaleString()}** de ${cuentaOrigen.banco} a ${cuentaDestino?.banco}?`,
      [
        {
          texto: "✅ Sí, transferir",
          accion: () => {
            // Actualizar cuentas
            setCuentas(cuentas.map(c => {
              if (c.id === plan.cuentaOrigen) return { ...c, saldo: c.saldo - plan.montoAutomatico };
              if (c.id === plan.cuentaDestino) return { ...c, saldo: c.saldo + plan.montoAutomatico };
              return c;
            }));

            // Actualizar plan
            setPlanesAhorro(planesAhorro.map(p => 
              p.nombre === plan.nombre 
                ? { ...p, actual: p.actual + plan.montoAutomatico }
                : p
            ));

            // Agregar transacción
            const transaccion: Transaccion = {
              id: Date.now().toString(),
              tipo: "transferencia",
              monto: plan.montoAutomatico,
              descripcion: `Ahorro: ${plan.nombre}`,
              categoria: "finanzas",
              fecha: hoy,
              cuentaOrigen: plan.cuentaOrigen,
              cuentaDestino: plan.cuentaDestino,
              estado: "completada",
            };
            setTransacciones([transaccion, ...transacciones]);

            agregarMensajeAgente(`✅ ¡Transferencia exitosa! Ahorraste $${plan.montoAutomatico.toLocaleString()} para "${plan.nombre}". Llevas $${(plan.actual + plan.montoAutomatico).toLocaleString()} de $${plan.meta.toLocaleString()} 🎉`);
          }
        },
        {
          texto: "⏭️ Saltar esta vez",
          accion: () => agregarMensajeAgente("Okay, no transferí esta vez. Te recordaré en la próxima fecha.")
        },
        {
          texto: "❌ Desactivar plan",
          accion: () => {
            setPlanesAhorro(planesAhorro.map(p => 
              p.nombre === plan.nombre ? { ...p, activo: false } : p
            ));
            agregarMensajeAgente("Plan de ahorro desactivado. Puedes reactivarlo cuando quieras.")
          }
        }
      ]
    );
    setMostrarAgente(true);
  };

  // ==================== AUTH ====================
  const handleLogin = (metodo: string) => {
    const nuevoUsuario: Usuario = {
      id: Date.now().toString(),
      nombre: formAuth.nombre || formAuth.email?.split("@")[0] || "Usuario",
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

  // ==================== RENDER AUTH ====================
  if (!autenticado) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">VidaControl</h1>
            <p className="text-gray-300">Tu asistente financiero inteligente</p>
          </div>

          {vistaAuth === "plan" ? (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
              <h2 className="text-2xl font-bold text-white text-center mb-6">Elige tu plan</h2>
              <div className="space-y-4">
                {[
                  { id: "individual", icono: "🧑", titulo: "Individual", desc: "Finanzas, salud, calendario y más" },
                  { id: "familiar", icono: "👨‍👩‍👧‍👦", titulo: "Familiar", desc: "Todo + gestión de hijos y escuela" },
                ].map(plan => (
                  <button
                    key={plan.id}
                    onClick={() => setPlanSeleccionado(plan.id as "individual" | "familiar")}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                      planSeleccionado === plan.id ? "border-indigo-400 bg-indigo-500/20" : "border-white/20"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-4xl">{plan.icono}</span>
                      <div>
                        <p className="font-bold text-white text-lg">{plan.titulo}</p>
                        <p className="text-gray-300 text-sm">{plan.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <button onClick={handleSeleccionarPlan} className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-medium">
                Continuar →
              </button>
            </div>
          ) : (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
              <div className="flex mb-6">
                {["login", "registro"].map(v => (
                  <button
                    key={v}
                    onClick={() => setVistaAuth(v as "login" | "registro")}
                    className={`flex-1 py-2 text-center font-medium ${vistaAuth === v ? "text-white border-b-2 border-indigo-400" : "text-gray-400"}`}
                  >
                    {v === "login" ? "Iniciar Sesión" : "Registrarse"}
                  </button>
                ))}
              </div>

              {vistaAuth === "registro" && (
                <input
                  type="text"
                  placeholder="Tu nombre"
                  value={formAuth.nombre}
                  onChange={(e) => setFormAuth({ ...formAuth, nombre: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 mb-4 text-white placeholder-gray-400"
                />
              )}
              <input
                type="email"
                placeholder="correo@ejemplo.com"
                value={formAuth.email}
                onChange={(e) => setFormAuth({ ...formAuth, email: e.target.value })}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 mb-4 text-white placeholder-gray-400"
              />
              <input
                type="password"
                placeholder="Contraseña"
                value={formAuth.password}
                onChange={(e) => setFormAuth({ ...formAuth, password: e.target.value })}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 mb-4 text-white placeholder-gray-400"
              />
              <button onClick={() => handleLogin("email")} className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-medium mb-4">
                {vistaAuth === "login" ? "Entrar" : "Crear cuenta"}
              </button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/20" /></div>
                <div className="relative flex justify-center"><span className="px-4 text-gray-400 text-sm">o continúa con</span></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => handleLogin("google")} className="flex items-center justify-center gap-2 bg-white/10 border border-white/20 rounded-xl py-3 hover:bg-white/20">
                  <span>🔵</span><span className="text-white">Google</span>
                </button>
                <button onClick={() => handleLogin("github")} className="flex items-center justify-center gap-2 bg-white/10 border border-white/20 rounded-xl py-3 hover:bg-white/20">
                  <span>⚫</span><span className="text-white">GitHub</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== RENDER APP ====================
  return (
    <div className="min-h-screen flex bg-[#0a0a0f]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#12121a] border-r border-white/5 p-4 flex flex-col">
        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
            {usuario?.nombre?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-white truncate">{usuario?.nombre}</p>
            <p className="text-xs text-gray-500 capitalize">{usuario?.plan}</p>
          </div>
        </div>

        <nav className="space-y-1 flex-1">
          {[
            { id: "dashboard", icono: "📊", nombre: "Dashboard" },
            { id: "cuentas", icono: "💳", nombre: "Mis Cuentas" },
            { id: "finanzas", icono: "💰", nombre: "Finanzas" },
            { id: "pagos", icono: "🏪", nombre: "Pagar Servicios" },
            ...(usuario?.plan === "familiar" ? [{ id: "familia", icono: "👨‍👩‍👧", nombre: "Familia" }] : []),
            { id: "salud", icono: "❤️", nombre: "Salud" },
            { id: "comida", icono: "🥗", nombre: "Comida" },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setSeccionActual(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                seccionActual === item.id ? "bg-indigo-500/20 text-indigo-400" : "text-gray-400 hover:bg-white/5"
              }`}
            >
              <span>{item.icono}</span><span>{item.nombre}</span>
            </button>
          ))}
        </nav>

        <button
          onClick={iniciarAgente}
          className="mt-4 w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2"
        >
          <span>🤖</span> Asistente
        </button>

        <button
          onClick={() => { setAutenticado(false); setUsuario(null); localStorage.removeItem("vc-usuario"); }}
          className="mt-2 text-gray-500 text-sm hover:text-gray-300"
        >
          Cerrar sesión
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        {/* ========== DASHBOARD ========== */}
        {seccionActual === "dashboard" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Hola, {usuario?.nombre?.split(" ")[0]} 👋</h1>
              <p className="text-gray-500">{new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })}</p>
            </div>

            {cuentas.length === 0 && (
              <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 rounded-xl p-6 text-center">
                <span className="text-4xl">💳</span>
                <p className="text-white mt-3 font-medium">¡Vincula tu primera cuenta!</p>
                <p className="text-gray-400 text-sm mt-1">Para empezar a registrar tus ingresos y gastos</p>
                <button
                  onClick={() => { setMostrarModal("cuenta"); iniciarAgente(); }}
                  className="mt-4 bg-indigo-500 text-white px-6 py-2 rounded-lg"
                >
                  + Vincular cuenta
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-[#12121a] rounded-xl p-5 border border-white/5">
                <p className="text-gray-500 text-sm">Saldo total</p>
                <p className="text-2xl font-bold text-white mt-1">${saldoTotal.toLocaleString()}</p>
              </div>
              <div className="bg-[#12121a] rounded-xl p-5 border border-white/5">
                <p className="text-gray-500 text-sm">Ingresos (mes)</p>
                <p className="text-2xl font-bold text-green-400 mt-1">${finanzas.ingresos.toLocaleString()}</p>
              </div>
              <div className="bg-[#12121a] rounded-xl p-5 border border-white/5">
                <p className="text-gray-500 text-sm">Gastos (mes)</p>
                <p className="text-2xl font-bold text-red-400 mt-1">${finanzas.gastos.toLocaleString()}</p>
              </div>
              <div className="bg-[#12121a] rounded-xl p-5 border border-white/5">
                <p className="text-gray-500 text-sm">Deuda tarjetas</p>
                <p className="text-2xl font-bold text-orange-400 mt-1">${deudaTotal.toLocaleString()}</p>
              </div>
            </div>

            {/* Cuentas rápidas */}
            {cuentas.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {cuentas.slice(0, 3).map(cuenta => (
                  <div key={cuenta.id} className={`bg-gradient-to-br ${cuenta.color} rounded-xl p-5`}>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-white/80 text-sm">{cuenta.banco}</p>
                      <span className="text-white/60">{cuenta.tipo === "credito" ? "💳" : "🏦"}</span>
                    </div>
                    <p className="text-white text-xl font-mono">•••• {cuenta.ultimos4}</p>
                    <div className="mt-4 flex justify-between items-end">
                      <div>
                        <p className="text-white/60 text-xs">{cuenta.tipo === "credito" ? "Disponible" : "Saldo"}</p>
                        <p className="text-white font-bold">${cuenta.saldo.toLocaleString()}</p>
                      </div>
                      {cuenta.alias && <p className="text-white/60 text-sm">{cuenta.alias}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Últimas transacciones */}
            <div className="bg-[#12121a] rounded-xl border border-white/5">
              <div className="p-4 border-b border-white/5 flex justify-between items-center">
                <h3 className="font-semibold text-white">Últimos movimientos</h3>
                <div className="flex gap-2">
                  <button onClick={() => setMostrarModal("ingreso")} className="text-green-400 text-sm hover:text-green-300">+ Ingreso</button>
                  <button onClick={() => setMostrarModal("gasto")} className="text-red-400 text-sm hover:text-red-300">+ Gasto</button>
                </div>
              </div>
              <div className="divide-y divide-white/5 max-h-80 overflow-auto">
                {transacciones.slice(0, 10).map(t => {
                  const cuenta = cuentas.find(c => c.id === t.cuentaOrigen || c.id === t.cuentaDestino);
                  return (
                    <div key={t.id} className="p-4 flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        t.tipo === "ingreso" ? "bg-green-500/20 text-green-400" :
                        t.tipo === "transferencia" ? "bg-blue-500/20 text-blue-400" :
                        "bg-red-500/20 text-red-400"
                      }`}>
                        {t.tipo === "ingreso" ? "↓" : t.tipo === "transferencia" ? "↔" : "↑"}
                      </div>
                      <div className="flex-1">
                        <p className="text-white">{t.descripcion}</p>
                        <p className="text-sm text-gray-500">{cuenta?.banco} •••• {cuenta?.ultimos4}</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-medium ${t.tipo === "ingreso" ? "text-green-400" : "text-red-400"}`}>
                          {t.tipo === "ingreso" ? "+" : "-"}${t.monto.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">{t.fecha}</p>
                      </div>
                    </div>
                  );
                })}
                {transacciones.length === 0 && (
                  <p className="p-8 text-center text-gray-500">No hay movimientos aún</p>
                )}
              </div>
            </div>

            {/* Planes de ahorro */}
            {planesAhorro.length > 0 && (
              <div className="bg-[#12121a] rounded-xl border border-white/5 p-5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-white">🎯 Metas de ahorro</h3>
                </div>
                <div className="space-y-4">
                  {planesAhorro.map((plan, i) => (
                    <div key={i} className="bg-white/5 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-white font-medium">{plan.nombre}</p>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-1 rounded ${plan.activo ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}`}>
                            {plan.activo ? "Activo" : "Pausado"}
                          </span>
                          {plan.activo && (
                            <button
                              onClick={() => ejecutarTransferenciaAhorro(plan)}
                              className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded hover:bg-indigo-500/30"
                            >
                              Ahorrar ahora
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-3 mb-2">
                        <div
                          className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full transition-all"
                          style={{ width: `${Math.min((plan.actual / plan.meta) * 100, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">${plan.actual.toLocaleString()} / ${plan.meta.toLocaleString()}</span>
                        <span className="text-indigo-400">{Math.round((plan.actual / plan.meta) * 100)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========== MIS CUENTAS ========== */}
        {seccionActual === "cuentas" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-white">💳 Mis Cuentas</h1>
              <button
                onClick={() => { setMostrarModal("cuenta"); iniciarAgente(); }}
                className="bg-indigo-500 text-white px-4 py-2 rounded-lg"
              >
                + Vincular cuenta
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cuentas.map(cuenta => (
                <div key={cuenta.id} className={`bg-gradient-to-br ${cuenta.color} rounded-xl p-6 relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
                  <div className="relative">
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-white font-medium">{cuenta.banco}</p>
                      <span className="text-2xl">{cuenta.tipo === "credito" ? "💳" : cuenta.tipo === "ahorro" ? "🐷" : "🏦"}</span>
                    </div>
                    <p className="text-white text-2xl font-mono tracking-wider mb-6">•••• •••• •••• {cuenta.ultimos4}</p>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-white/60 text-xs uppercase">{cuenta.tipo === "credito" ? "Disponible" : "Saldo"}</p>
                        <p className="text-white text-xl font-bold">${cuenta.saldo.toLocaleString()}</p>
                      </div>
                      {cuenta.tipo === "credito" && cuenta.limite && (
                        <div className="text-right">
                          <p className="text-white/60 text-xs uppercase">Límite</p>
                          <p className="text-white">${cuenta.limite.toLocaleString()}</p>
                        </div>
                      )}
                    </div>
                    {cuenta.alias && <p className="text-white/60 text-sm mt-4">{cuenta.alias}</p>}
                  </div>
                </div>
              ))}

              {cuentas.length === 0 && (
                <div className="col-span-full bg-[#12121a] rounded-xl border border-dashed border-white/20 p-12 text-center">
                  <span className="text-6xl">💳</span>
                  <p className="text-gray-400 mt-4">No tienes cuentas vinculadas</p>
                  <button
                    onClick={() => { setMostrarModal("cuenta"); iniciarAgente(); }}
                    className="mt-4 text-indigo-400 hover:text-indigo-300"
                  >
                    Vincular primera cuenta →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========== FINANZAS ========== */}
        {seccionActual === "finanzas" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-white">💰 Finanzas</h1>
              <div className="flex gap-2">
                {(["semana", "quincena", "mes"] as const).map(p => (
                  <button
                    key={p}
                    onClick={() => setPeriodoReporte(p)}
                    className={`px-4 py-2 rounded-lg capitalize ${periodoReporte === p ? "bg-indigo-500 text-white" : "bg-white/5 text-gray-400"}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-5 border border-green-500/30">
                <p className="text-green-400 text-sm">Ingresos</p>
                <p className="text-3xl font-bold text-white mt-2">${finanzas.ingresos.toLocaleString()}</p>
                <button onClick={() => setMostrarModal("ingreso")} className="mt-3 text-green-400 text-sm hover:text-green-300">+ Agregar ingreso</button>
              </div>
              <div className="bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-xl p-5 border border-red-500/30">
                <p className="text-red-400 text-sm">Gastos</p>
                <p className="text-3xl font-bold text-white mt-2">${finanzas.gastos.toLocaleString()}</p>
                <button onClick={() => setMostrarModal("gasto")} className="mt-3 text-red-400 text-sm hover:text-red-300">+ Agregar gasto</button>
              </div>
              <div className={`bg-gradient-to-br rounded-xl p-5 border ${finanzas.balance >= 0 ? "from-blue-500/20 to-indigo-500/20 border-blue-500/30" : "from-orange-500/20 to-red-500/20 border-orange-500/30"}`}>
                <p className={finanzas.balance >= 0 ? "text-blue-400 text-sm" : "text-orange-400 text-sm"}>Balance</p>
                <p className="text-3xl font-bold text-white mt-2">${finanzas.balance.toLocaleString()}</p>
              </div>
            </div>

            {/* Gastos por categoría */}
            <div className="bg-[#12121a] rounded-xl border border-white/5 p-6">
              <h3 className="font-semibold text-white mb-4">📊 Gastos por categoría</h3>
              <div className="space-y-3">
                {Object.entries(finanzas.gastosPorCategoria).sort((a, b) => b[1] - a[1]).map(([cat, monto]) => (
                  <div key={cat} className="flex items-center gap-4">
                    <span className="text-2xl w-8">{iconosCategorias[cat] || "📌"}</span>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <p className="text-white capitalize">{cat}</p>
                        <p className="text-gray-400">${monto.toLocaleString()}</p>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${(monto / finanzas.gastos) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
                {Object.keys(finanzas.gastosPorCategoria).length === 0 && (
                  <p className="text-gray-500 text-center py-4">No hay gastos en este periodo</p>
                )}
              </div>
            </div>

            {/* Planes de ahorro */}
            <div className="bg-[#12121a] rounded-xl border border-white/5 p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-white">🎯 Planes de Ahorro Automático</h3>
                <button onClick={() => setMostrarModal("planAhorro")} className="text-indigo-400 hover:text-indigo-300 text-sm">+ Crear plan</button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {plantillasAhorro.map((p, i) => (
                  <div key={i} className="bg-white/5 rounded-lg p-3 text-center hover:bg-white/10 cursor-pointer">
                    <span className="text-2xl">{p.icono}</span>
                    <p className="text-white text-sm mt-1">{p.nombre}</p>
                  </div>
                ))}
              </div>

              {planesAhorro.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-white/10">
                  {planesAhorro.map((plan, i) => {
                    const cuentaOrigen = cuentas.find(c => c.id === plan.cuentaOrigen);
                    const cuentaDestino = cuentas.find(c => c.id === plan.cuentaDestino);
                    return (
                      <div key={i} className="bg-white/5 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <p className="text-white font-medium">{plan.nombre}</p>
                            <p className="text-xs text-gray-500">
                              {cuentaOrigen?.banco} → {cuentaDestino?.banco} • ${plan.montoAutomatico.toLocaleString()} {plan.frecuencia}
                            </p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded ${plan.activo ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}`}>
                            {plan.activo ? "Activo" : "Pausado"}
                          </span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-3">
                          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full" style={{ width: `${Math.min((plan.actual / plan.meta) * 100, 100)}%` }} />
                        </div>
                        <p className="text-xs text-gray-400 mt-2">${plan.actual.toLocaleString()} de ${plan.meta.toLocaleString()} ({Math.round((plan.actual / plan.meta) * 100)}%)</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========== PAGAR SERVICIOS ========== */}
        {seccionActual === "pagos" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">🏪 Pagar Servicios</h1>

            {cuentas.length === 0 ? (
              <div className="bg-[#12121a] rounded-xl border border-white/5 p-8 text-center">
                <span className="text-4xl">💳</span>
                <p className="text-gray-400 mt-4">Primero vincula una cuenta para poder pagar</p>
                <button onClick={() => setMostrarModal("cuenta")} className="mt-4 text-indigo-400">Vincular cuenta →</button>
              </div>
            ) : (
              <>
                {["Tiendas", "Servicios", "Streaming"].map(categoria => (
                  <div key={categoria} className="bg-[#12121a] rounded-xl border border-white/5 p-5">
                    <h3 className="font-semibold text-white mb-4">{categoria}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {serviciosPago.filter(s => s.categoria === categoria).map(servicio => (
                        <button
                          key={servicio.id}
                          onClick={() => { setNuevoPago({ ...nuevoPago, servicio: servicio.id }); setMostrarModal("pago"); }}
                          className="bg-white/5 hover:bg-white/10 rounded-xl p-4 text-center transition-all"
                        >
                          <span className="text-3xl">{servicio.icono}</span>
                          <p className="text-white text-sm mt-2">{servicio.nombre}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* ========== FAMILIA ========== */}
        {seccionActual === "familia" && usuario?.plan === "familiar" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-white">👨‍👩‍👧 Familia</h1>
              <button onClick={() => setMostrarModal("hijo")} className="bg-pink-500 text-white px-4 py-2 rounded-lg">+ Agregar hijo</button>
            </div>

            {hijos.length === 0 ? (
              <div className="bg-[#12121a] rounded-xl border border-white/5 p-8 text-center">
                <span className="text-6xl">👶</span>
                <p className="text-gray-400 mt-4">Aún no has agregado a tus hijos</p>
                <button onClick={() => setMostrarModal("hijo")} className="mt-4 text-pink-400">Agregar ahora →</button>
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
                    {hijo.escuela && <div className="bg-white/5 rounded-lg p-3 mb-3"><p className="text-sm text-gray-400">🎒 {hijo.escuela}</p></div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========== SALUD ========== */}
        {seccionActual === "salud" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">❤️ Salud</h1>

            <div className="bg-[#12121a] rounded-xl border border-white/5 p-6">
              <h3 className="font-semibold text-white mb-4">🗓️ Calendario de ciclo</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400">Último periodo</label>
                    <input type="date" value={ciclo.ultimoPeriodo} onChange={(e) => setCiclo({ ...ciclo, ultimoPeriodo: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400">Duración del ciclo</label>
                    <input type="number" value={ciclo.duracionCiclo} onChange={(e) => setCiclo({ ...ciclo, duracionCiclo: parseInt(e.target.value) || 28 })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" />
                  </div>
                </div>
                {infoCiclo && (
                  <div className="space-y-3">
                    <div className="bg-pink-500/20 border border-pink-500/30 rounded-lg p-4">
                      <p className="text-pink-400 text-sm">Próximo periodo</p>
                      <p className="text-white font-bold">{infoCiclo.proximoPeriodo.toLocaleDateString("es-MX", { day: "numeric", month: "long" })}</p>
                    </div>
                    <div className="bg-purple-500/20 border border-purple-500/30 rounded-lg p-4">
                      <p className="text-purple-400 text-sm">Días fértiles</p>
                      <p className="text-white font-bold">{infoCiclo.fertilInicio.toLocaleDateString("es-MX", { day: "numeric", month: "short" })} - {infoCiclo.fertilFin.toLocaleDateString("es-MX", { day: "numeric", month: "short" })}</p>
                    </div>
                    <div className="bg-indigo-500/20 border border-indigo-500/30 rounded-lg p-4">
                      <p className="text-indigo-400 text-sm">Ovulación</p>
                      <p className="text-white font-bold">{infoCiclo.ovulacion.toLocaleDateString("es-MX", { day: "numeric", month: "long" })}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========== COMIDA ========== */}
        {seccionActual === "comida" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">🥗 Comida Saludable</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recetasSaludables.map((r, i) => (
                <div key={i} className="bg-[#12121a] rounded-xl border border-white/5 p-5">
                  <p className="text-xl mb-2">{r.nombre}</p>
                  <div className="flex gap-4 text-sm text-gray-400 mb-3">
                    <span>🔥 {r.calorias} cal</span>
                    <span>⏱️ {r.tiempo}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {r.ingredientes.map((ing, j) => (
                      <span key={j} className="text-xs bg-white/10 px-2 py-1 rounded-full text-gray-300">{ing}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ==================== AGENTE VIRTUAL ==================== */}
      {mostrarAgente && (
        <div className="fixed bottom-4 right-4 w-96 bg-[#12121a] rounded-2xl border border-white/10 shadow-2xl flex flex-col max-h-[500px] z-50">
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">🤖</div>
              <div>
                <p className="font-medium text-white">Asistente VidaControl</p>
                <p className="text-xs text-green-400">En línea</p>
              </div>
            </div>
            <button onClick={() => setMostrarAgente(false)} className="text-gray-400 hover:text-white">✕</button>
          </div>

          <div ref={chatRef} className="flex-1 overflow-auto p-4 space-y-4">
            {mensajesAgente.map(msg => (
              <div key={msg.id} className={`flex ${msg.tipo === "usuario" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] ${msg.tipo === "usuario" ? "bg-indigo-500 rounded-2xl rounded-br-md" : "bg-white/10 rounded-2xl rounded-bl-md"} p-3`}>
                  <p className="text-white text-sm whitespace-pre-wrap">{msg.mensaje}</p>
                  {msg.opciones && (
                    <div className="mt-3 space-y-2">
                      {msg.opciones.map((op, i) => (
                        <button
                          key={i}
                          onClick={op.accion}
                          className="w-full text-left text-sm bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg transition-all"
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

          <div className="p-4 border-t border-white/10">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputAgente}
                onChange={(e) => setInputAgente(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && inputAgente.trim()) {
                    agregarMensajeUsuario(inputAgente);
                    setInputAgente("");
                    setTimeout(() => {
                      agregarMensajeAgente("Entendido. ¿En qué más puedo ayudarte? Puedo ayudarte a:\n\n• 💳 Vincular cuentas\n• 💵 Registrar ingresos/gastos\n• 💸 Pagar servicios\n• 🎯 Crear planes de ahorro");
                    }, 500);
                  }
                }}
                placeholder="Escribe un mensaje..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 text-sm"
              />
              <button className="bg-green-500 text-white px-4 rounded-xl hover:bg-green-600">→</button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODALES ==================== */}
      {/* Modal Vincular Cuenta */}
      {mostrarModal === "cuenta" && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-40 p-4">
          <div className="bg-[#12121a] rounded-2xl w-full max-w-md border border-white/10">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">💳 Vincular Cuenta</h3>
              <button onClick={() => setMostrarModal(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm text-gray-400">Banco</label>
                <select value={nuevaCuenta.banco} onChange={(e) => setNuevaCuenta({ ...nuevaCuenta, banco: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1">
                  <option value="">Seleccionar banco</option>
                  {bancosDisponibles.map(b => <option key={b.nombre} value={b.nombre}>{b.icono} {b.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400">Tipo de cuenta</label>
                <select value={nuevaCuenta.tipo} onChange={(e) => setNuevaCuenta({ ...nuevaCuenta, tipo: e.target.value as "debito" | "credito" | "ahorro" })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1">
                  <option value="debito">🏦 Débito</option>
                  <option value="credito">💳 Crédito</option>
                  <option value="ahorro">🐷 Ahorro</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400">Últimos 4 dígitos</label>
                  <input type="text" maxLength={4} value={nuevaCuenta.ultimos4} onChange={(e) => setNuevaCuenta({ ...nuevaCuenta, ultimos4: e.target.value.replace(/\D/g, "") })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" placeholder="1234" />
                </div>
                <div>
                  <label className="text-sm text-gray-400">Alias (opcional)</label>
                  <input type="text" value={nuevaCuenta.alias} onChange={(e) => setNuevaCuenta({ ...nuevaCuenta, alias: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" placeholder="Mi nómina" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400">{nuevaCuenta.tipo === "credito" ? "Saldo disponible" : "Saldo actual"}</label>
                  <input type="number" value={nuevaCuenta.saldo || ""} onChange={(e) => setNuevaCuenta({ ...nuevaCuenta, saldo: parseFloat(e.target.value) || 0 })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" placeholder="$0" />
                </div>
                {nuevaCuenta.tipo === "credito" && (
                  <div>
                    <label className="text-sm text-gray-400">Límite de crédito</label>
                    <input type="number" value={nuevaCuenta.limite || ""} onChange={(e) => setNuevaCuenta({ ...nuevaCuenta, limite: parseFloat(e.target.value) || 0 })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" placeholder="$0" />
                  </div>
                )}
              </div>
            </div>
            <div className="p-5 border-t border-white/10 flex gap-3">
              <button onClick={() => setMostrarModal(null)} className="flex-1 px-4 py-3 border border-white/10 rounded-lg hover:bg-white/5">Cancelar</button>
              <button onClick={agregarCuenta} className="flex-1 bg-indigo-500 text-white py-3 rounded-lg hover:bg-indigo-600">Vincular</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ingreso */}
      {mostrarModal === "ingreso" && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-40 p-4">
          <div className="bg-[#12121a] rounded-2xl w-full max-w-md border border-white/10">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">💵 Registrar Ingreso</h3>
              <button onClick={() => setMostrarModal(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm text-gray-400">Monto</label>
                <input type="number" value={nuevoIngreso.monto || ""} onChange={(e) => setNuevoIngreso({ ...nuevoIngreso, monto: parseFloat(e.target.value) || 0 })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1 text-xl" placeholder="$0.00" />
              </div>
              <div>
                <label className="text-sm text-gray-400">Cuenta destino</label>
                <select value={nuevoIngreso.cuenta} onChange={(e) => setNuevoIngreso({ ...nuevoIngreso, cuenta: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1">
                  <option value="">Seleccionar cuenta</option>
                  {cuentas.filter(c => c.tipo !== "credito").map(c => <option key={c.id} value={c.id}>{c.banco} •••• {c.ultimos4}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400">Descripción</label>
                <input type="text" value={nuevoIngreso.descripcion} onChange={(e) => setNuevoIngreso({ ...nuevoIngreso, descripcion: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" placeholder="Ej: Sueldo, Freelance, etc." />
              </div>
              <div>
                <label className="text-sm text-gray-400">Fecha</label>
                <input type="date" value={nuevoIngreso.fecha} onChange={(e) => setNuevoIngreso({ ...nuevoIngreso, fecha: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" />
              </div>
            </div>
            <div className="p-5 border-t border-white/10 flex gap-3">
              <button onClick={() => setMostrarModal(null)} className="flex-1 px-4 py-3 border border-white/10 rounded-lg hover:bg-white/5">Cancelar</button>
              <button onClick={() => { registrarIngreso(); }} className="flex-1 bg-green-500 text-white py-3 rounded-lg hover:bg-green-600">Registrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Gasto */}
      {mostrarModal === "gasto" && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-40 p-4">
          <div className="bg-[#12121a] rounded-2xl w-full max-w-md border border-white/10">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">💸 Registrar Gasto</h3>
              <button onClick={() => setMostrarModal(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm text-gray-400">Monto</label>
                <input type="number" value={nuevoGasto.monto || ""} onChange={(e) => setNuevoGasto({ ...nuevoGasto, monto: parseFloat(e.target.value) || 0 })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1 text-xl" placeholder="$0.00" />
              </div>
              <div>
                <label className="text-sm text-gray-400">Cuenta origen</label>
                <select value={nuevoGasto.cuenta} onChange={(e) => setNuevoGasto({ ...nuevoGasto, cuenta: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1">
                  <option value="">Seleccionar cuenta</option>
                  {cuentas.map(c => <option key={c.id} value={c.id}>{c.banco} •••• {c.ultimos4} (${c.saldo.toLocaleString()})</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400">Categoría</label>
                <select value={nuevoGasto.categoria} onChange={(e) => setNuevoGasto({ ...nuevoGasto, categoria: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1">
                  {Object.entries(iconosCategorias).map(([cat, icon]) => <option key={cat} value={cat}>{icon} {cat}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400">Descripción</label>
                <input type="text" value={nuevoGasto.descripcion} onChange={(e) => setNuevoGasto({ ...nuevoGasto, descripcion: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" placeholder="¿En qué gastaste?" />
              </div>
            </div>
            <div className="p-5 border-t border-white/10 flex gap-3">
              <button onClick={() => setMostrarModal(null)} className="flex-1 px-4 py-3 border border-white/10 rounded-lg hover:bg-white/5">Cancelar</button>
              <button onClick={registrarGasto} className="flex-1 bg-red-500 text-white py-3 rounded-lg hover:bg-red-600">Registrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pago */}
      {mostrarModal === "pago" && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-40 p-4">
          <div className="bg-[#12121a] rounded-2xl w-full max-w-md border border-white/10">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">{serviciosPago.find(s => s.id === nuevoPago.servicio)?.icono} Pagar {serviciosPago.find(s => s.id === nuevoPago.servicio)?.nombre}</h3>
              <button onClick={() => setMostrarModal(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm text-gray-400">Monto a pagar</label>
                <input type="number" value={nuevoPago.monto || ""} onChange={(e) => setNuevoPago({ ...nuevoPago, monto: parseFloat(e.target.value) || 0 })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1 text-xl" placeholder="$0.00" />
              </div>
              <div>
                <label className="text-sm text-gray-400">Pagar desde</label>
                <select value={nuevoPago.cuenta} onChange={(e) => setNuevoPago({ ...nuevoPago, cuenta: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1">
                  <option value="">Seleccionar cuenta</option>
                  {cuentas.map(c => <option key={c.id} value={c.id}>{c.banco} •••• {c.ultimos4} (${c.saldo.toLocaleString()})</option>)}
                </select>
              </div>
            </div>
            <div className="p-5 border-t border-white/10 flex gap-3">
              <button onClick={() => setMostrarModal(null)} className="flex-1 px-4 py-3 border border-white/10 rounded-lg hover:bg-white/5">Cancelar</button>
              <button onClick={realizarPago} className="flex-1 bg-indigo-500 text-white py-3 rounded-lg hover:bg-indigo-600">Pagar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Plan Ahorro */}
      {mostrarModal === "planAhorro" && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-40 p-4">
          <div className="bg-[#12121a] rounded-2xl w-full max-w-md border border-white/10 max-h-[90vh] overflow-auto">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">🎯 Plan de Ahorro Automático</h3>
              <button onClick={() => setMostrarModal(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm text-gray-400">Nombre del plan</label>
                <input type="text" value={nuevoPlanAhorro.nombre} onChange={(e) => setNuevoPlanAhorro({ ...nuevoPlanAhorro, nombre: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" placeholder="Ej: Vacaciones, Fondo emergencia" />
              </div>
              <div>
                <label className="text-sm text-gray-400">Meta de ahorro</label>
                <input type="number" value={nuevoPlanAhorro.meta || ""} onChange={(e) => setNuevoPlanAhorro({ ...nuevoPlanAhorro, meta: parseFloat(e.target.value) || 0 })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" placeholder="$10,000" />
              </div>
              <div>
                <label className="text-sm text-gray-400">Cuenta origen (de donde se toma)</label>
                <select value={nuevoPlanAhorro.cuentaOrigen} onChange={(e) => setNuevoPlanAhorro({ ...nuevoPlanAhorro, cuentaOrigen: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1">
                  <option value="">Seleccionar cuenta</option>
                  {cuentas.filter(c => c.tipo !== "credito").map(c => <option key={c.id} value={c.id}>{c.banco} •••• {c.ultimos4}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400">Cuenta destino (donde se ahorra)</label>
                <select value={nuevoPlanAhorro.cuentaDestino} onChange={(e) => setNuevoPlanAhorro({ ...nuevoPlanAhorro, cuentaDestino: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1">
                  <option value="">Seleccionar cuenta</option>
                  {cuentas.filter(c => c.tipo !== "credito").map(c => <option key={c.id} value={c.id}>{c.banco} •••• {c.ultimos4}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400">Frecuencia</label>
                  <select value={nuevoPlanAhorro.frecuencia} onChange={(e) => setNuevoPlanAhorro({ ...nuevoPlanAhorro, frecuencia: e.target.value as "diario" | "semanal" | "quincenal" | "mensual" })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1">
                    <option value="diario">Diario</option>
                    <option value="semanal">Semanal</option>
                    <option value="quincenal">Quincenal</option>
                    <option value="mensual">Mensual</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Monto automático</label>
                  <input type="number" value={nuevoPlanAhorro.montoAutomatico || ""} onChange={(e) => setNuevoPlanAhorro({ ...nuevoPlanAhorro, montoAutomatico: parseFloat(e.target.value) || 0 })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" placeholder="$500" />
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-400">Fecha objetivo</label>
                <input type="date" value={nuevoPlanAhorro.fechaMeta} onChange={(e) => setNuevoPlanAhorro({ ...nuevoPlanAhorro, fechaMeta: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" />
              </div>
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                <p className="text-green-400 text-sm">🤖 El asistente te preguntará antes de cada transferencia automática</p>
              </div>
            </div>
            <div className="p-5 border-t border-white/10 flex gap-3">
              <button onClick={() => setMostrarModal(null)} className="flex-1 px-4 py-3 border border-white/10 rounded-lg hover:bg-white/5">Cancelar</button>
              <button onClick={crearPlanAhorro} className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-lg">Crear plan</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Hijo */}
      {mostrarModal === "hijo" && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-40 p-4">
          <div className="bg-[#12121a] rounded-2xl w-full max-w-md border border-white/10">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">👶 Agregar Hijo</h3>
              <button onClick={() => setMostrarModal(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm text-gray-400">Nombre</label>
                <input type="text" value={nuevoHijo.nombre} onChange={(e) => setNuevoHijo({ ...nuevoHijo, nombre: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-400">Edad</label>
                <input type="number" value={nuevoHijo.edad || ""} onChange={(e) => setNuevoHijo({ ...nuevoHijo, edad: parseInt(e.target.value) || 0 })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-400">Escuela</label>
                <input type="text" value={nuevoHijo.escuela} onChange={(e) => setNuevoHijo({ ...nuevoHijo, escuela: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-400">Grado</label>
                <input type="text" value={nuevoHijo.grado} onChange={(e) => setNuevoHijo({ ...nuevoHijo, grado: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mt-1" placeholder="Ej: 3° Primaria" />
              </div>
            </div>
            <div className="p-5 border-t border-white/10 flex gap-3">
              <button onClick={() => setMostrarModal(null)} className="flex-1 px-4 py-3 border border-white/10 rounded-lg hover:bg-white/5">Cancelar</button>
              <button onClick={() => { if (nuevoHijo.nombre) { setHijos([...hijos, { ...nuevoHijo, id: Date.now().toString() }]); setNuevoHijo({ nombre: "", edad: 0, escuela: "", grado: "" }); setMostrarModal(null); }}} className="flex-1 bg-pink-500 text-white py-3 rounded-lg">Agregar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
