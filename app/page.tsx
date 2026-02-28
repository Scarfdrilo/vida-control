"use client";

import { useState, useEffect } from "react";

// Tipos
interface Recordatorio {
  id: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string;
  categoria: "pagos" | "familia" | "salud" | "finanzas" | "hogar" | "trabajo";
  recurrencia: "unico" | "diario" | "semanal" | "quincenal" | "mensual" | "anual";
  monto?: number;
  completado: boolean;
  alertaDiaAntes: boolean;
  prioridad: "baja" | "media" | "alta";
}

// Datos de ejemplo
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
  },
  {
    id: "3",
    titulo: "Medicamento - Juan",
    descripcion: "Dar vitaminas a Juan",
    fecha: "2026-02-28",
    hora: "08:00",
    categoria: "salud",
    recurrencia: "diario",
    completado: false,
    alertaDiaAntes: false,
    prioridad: "alta",
  },
  {
    id: "4",
    titulo: "Tarea - María",
    descripcion: "Revisar tarea de matemáticas",
    fecha: "2026-03-02",
    hora: "18:00",
    categoria: "familia",
    recurrencia: "unico",
    completado: false,
    alertaDiaAntes: true,
    prioridad: "media",
  },
  {
    id: "5",
    titulo: "Compra Bitcoin",
    descripcion: "Compra semanal DCA",
    fecha: "2026-03-03",
    hora: "12:00",
    categoria: "finanzas",
    recurrencia: "semanal",
    monto: 500,
    completado: false,
    alertaDiaAntes: true,
    prioridad: "media",
  },
  {
    id: "6",
    titulo: "Despensa",
    descripcion: "Compras del super",
    fecha: "2026-03-07",
    hora: "11:00",
    categoria: "hogar",
    recurrencia: "semanal",
    monto: 1500,
    completado: false,
    alertaDiaAntes: true,
    prioridad: "media",
  },
];

// Iconos por categoría
const iconosCategorias: Record<string, string> = {
  pagos: "💳",
  familia: "👨‍👩‍👧‍👦",
  salud: "💊",
  finanzas: "📈",
  hogar: "🏠",
  trabajo: "💼",
};

const coloresCategorias: Record<string, string> = {
  pagos: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  familia: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  salud: "bg-green-500/20 text-green-400 border-green-500/30",
  finanzas: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  hogar: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  trabajo: "bg-orange-500/20 text-orange-400 border-orange-500/30",
};

const coloresPrioridad: Record<string, string> = {
  baja: "bg-gray-500",
  media: "bg-yellow-500",
  alta: "bg-red-500",
};

export default function Home() {
  const [recordatorios, setRecordatorios] = useState<Recordatorio[]>(recordatoriosIniciales);
  const [vistaActual, setVistaActual] = useState<"dashboard" | "calendario" | "agregar">("dashboard");
  const [filtroCategoria, setFiltroCategoria] = useState<string>("todos");
  const [vistaCalendario, setVistaCalendario] = useState<"dia" | "semana" | "mes" | "año">("semana");
  const [mostrarModal, setMostrarModal] = useState(false);
  const [fechaActual, setFechaActual] = useState(new Date());
  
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
  });

  // Cargar del localStorage
  useEffect(() => {
    const guardados = localStorage.getItem("vidacontrol-recordatorios");
    if (guardados) {
      setRecordatorios(JSON.parse(guardados));
    }
  }, []);

  // Guardar en localStorage
  useEffect(() => {
    localStorage.setItem("vidacontrol-recordatorios", JSON.stringify(recordatorios));
  }, [recordatorios]);

  // Filtrar recordatorios
  const recordatoriosFiltrados = recordatorios.filter(
    (r) => filtroCategoria === "todos" || r.categoria === filtroCategoria
  );

  // Ordenar por fecha
  const recordatoriosOrdenados = [...recordatoriosFiltrados].sort(
    (a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime()
  );

  // Pendientes de hoy
  const hoy = new Date().toISOString().split("T")[0];
  const pendientesHoy = recordatorios.filter((r) => r.fecha === hoy && !r.completado);
  
  // Próximos 7 días
  const enSieteDias = new Date();
  enSieteDias.setDate(enSieteDias.getDate() + 7);
  const proximosSiete = recordatorios.filter((r) => {
    const fecha = new Date(r.fecha);
    return fecha >= new Date() && fecha <= enSieteDias && !r.completado;
  });

  // Total gastos del mes
  const gastosMes = recordatorios
    .filter((r) => r.monto && r.fecha.startsWith(new Date().toISOString().slice(0, 7)))
    .reduce((sum, r) => sum + (r.monto || 0), 0);

  // Marcar como completado
  const toggleCompletado = (id: string) => {
    setRecordatorios(
      recordatorios.map((r) =>
        r.id === id ? { ...r, completado: !r.completado } : r
      )
    );
  };

  // Eliminar recordatorio
  const eliminarRecordatorio = (id: string) => {
    setRecordatorios(recordatorios.filter((r) => r.id !== id));
  };

  // Agregar nuevo recordatorio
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
    };
    
    setRecordatorios([...recordatorios, nuevo]);
    setMostrarModal(false);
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
    });
  };

  // Generar días del mes para calendario
  const generarDiasMes = () => {
    const año = fechaActual.getFullYear();
    const mes = fechaActual.getMonth();
    const primerDia = new Date(año, mes, 1);
    const ultimoDia = new Date(año, mes + 1, 0);
    const dias = [];
    
    // Días vacíos al inicio
    for (let i = 0; i < primerDia.getDay(); i++) {
      dias.push(null);
    }
    
    // Días del mes
    for (let i = 1; i <= ultimoDia.getDate(); i++) {
      dias.push(new Date(año, mes, i));
    }
    
    return dias;
  };

  const obtenerRecordatoriosPorDia = (fecha: Date) => {
    const fechaStr = fecha.toISOString().split("T")[0];
    return recordatorios.filter((r) => r.fecha === fechaStr);
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1a1a2e] border-r border-white/10 p-6 flex flex-col">
        <div className="mb-8">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            VidaControl
          </h1>
          <p className="text-sm text-gray-400 mt-1">Tu asistente personal</p>
        </div>

        <nav className="space-y-2 flex-1">
          <button
            onClick={() => setVistaActual("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              vistaActual === "dashboard"
                ? "bg-indigo-500/20 text-indigo-400"
                : "text-gray-400 hover:bg-white/5"
            }`}
          >
            <span>📊</span> Dashboard
          </button>
          <button
            onClick={() => setVistaActual("calendario")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              vistaActual === "calendario"
                ? "bg-indigo-500/20 text-indigo-400"
                : "text-gray-400 hover:bg-white/5"
            }`}
          >
            <span>📅</span> Calendario
          </button>
          
          <div className="pt-4 border-t border-white/10 mt-4">
            <p className="text-xs text-gray-500 uppercase mb-3">Categorías</p>
            <button
              onClick={() => setFiltroCategoria("todos")}
              className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all text-sm ${
                filtroCategoria === "todos"
                  ? "bg-white/10 text-white"
                  : "text-gray-400 hover:bg-white/5"
              }`}
            >
              <span>🎯</span> Todos
            </button>
            {Object.entries(iconosCategorias).map(([cat, icono]) => (
              <button
                key={cat}
                onClick={() => setFiltroCategoria(cat)}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all text-sm capitalize ${
                  filtroCategoria === cat
                    ? "bg-white/10 text-white"
                    : "text-gray-400 hover:bg-white/5"
                }`}
              >
                <span>{icono}</span> {cat}
              </button>
            ))}
          </div>
        </nav>

        <button
          onClick={() => setMostrarModal(true)}
          className="mt-4 w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-lg font-medium hover:opacity-90 transition-all flex items-center justify-center gap-2"
        >
          <span className="text-xl">+</span> Nuevo Recordatorio
        </button>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 p-8 overflow-auto">
        {vistaActual === "dashboard" && (
          <div className="animate-fade-in">
            {/* Header */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold">Buenos días 👋</h2>
              <p className="text-gray-400 mt-1">
                {new Date().toLocaleDateString("es-MX", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-[#1a1a2e] rounded-xl p-5 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Pendientes hoy</p>
                    <p className="text-3xl font-bold mt-1">{pendientesHoy.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center text-2xl">
                    📌
                  </div>
                </div>
              </div>

              <div className="bg-[#1a1a2e] rounded-xl p-5 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Próximos 7 días</p>
                    <p className="text-3xl font-bold mt-1">{proximosSiete.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center text-2xl">
                    📅
                  </div>
                </div>
              </div>

              <div className="bg-[#1a1a2e] rounded-xl p-5 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Gastos del mes</p>
                    <p className="text-3xl font-bold mt-1">${gastosMes.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center text-2xl">
                    💰
                  </div>
                </div>
              </div>

              <div className="bg-[#1a1a2e] rounded-xl p-5 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Completados</p>
                    <p className="text-3xl font-bold mt-1">
                      {recordatorios.filter((r) => r.completado).length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center text-2xl">
                    ✅
                  </div>
                </div>
              </div>
            </div>

            {/* Alertas urgentes */}
            {pendientesHoy.length > 0 && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-8">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🔔</span>
                  <div>
                    <p className="font-medium text-red-400">¡Tienes {pendientesHoy.length} pendiente(s) para hoy!</p>
                    <p className="text-sm text-gray-400">
                      {pendientesHoy.map((p) => p.titulo).join(", ")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Lista de recordatorios */}
            <div className="bg-[#1a1a2e] rounded-xl border border-white/10">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-semibold text-lg">Próximos Recordatorios</h3>
                <select
                  value={filtroCategoria}
                  onChange={(e) => setFiltroCategoria(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="todos">Todas las categorías</option>
                  {Object.keys(iconosCategorias).map((cat) => (
                    <option key={cat} value={cat} className="capitalize">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="divide-y divide-white/5">
                {recordatoriosOrdenados.length === 0 ? (
                  <div className="p-8 text-center text-gray-400">
                    <p className="text-4xl mb-2">🎉</p>
                    <p>No hay recordatorios pendientes</p>
                  </div>
                ) : (
                  recordatoriosOrdenados.map((recordatorio) => (
                    <div
                      key={recordatorio.id}
                      className={`p-4 flex items-center gap-4 hover:bg-white/5 transition-all ${
                        recordatorio.completado ? "opacity-50" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <button
                        onClick={() => toggleCompletado(recordatorio.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                          recordatorio.completado
                            ? "bg-green-500 border-green-500"
                            : "border-gray-500 hover:border-indigo-400"
                        }`}
                      >
                        {recordatorio.completado && <span className="text-xs">✓</span>}
                      </button>

                      {/* Prioridad */}
                      <div
                        className={`w-2 h-8 rounded-full ${coloresPrioridad[recordatorio.prioridad]}`}
                      />

                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs px-2 py-1 rounded-full border ${
                              coloresCategorias[recordatorio.categoria]
                            }`}
                          >
                            {iconosCategorias[recordatorio.categoria]} {recordatorio.categoria}
                          </span>
                          {recordatorio.recurrencia !== "unico" && (
                            <span className="text-xs text-gray-500">
                              🔄 {recordatorio.recurrencia}
                            </span>
                          )}
                        </div>
                        <p
                          className={`font-medium mt-1 ${
                            recordatorio.completado ? "line-through" : ""
                          }`}
                        >
                          {recordatorio.titulo}
                        </p>
                        <p className="text-sm text-gray-400">{recordatorio.descripcion}</p>
                      </div>

                      {/* Fecha y monto */}
                      <div className="text-right">
                        <p className="text-sm">
                          📅 {new Date(recordatorio.fecha + "T12:00:00").toLocaleDateString("es-MX", {
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                        <p className="text-xs text-gray-400">⏰ {recordatorio.hora}</p>
                        {recordatorio.monto && (
                          <p className="text-sm font-medium text-green-400 mt-1">
                            ${recordatorio.monto.toLocaleString()}
                          </p>
                        )}
                      </div>

                      {/* Eliminar */}
                      <button
                        onClick={() => eliminarRecordatorio(recordatorio.id)}
                        className="text-gray-500 hover:text-red-400 transition-colors p-2"
                      >
                        🗑️
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {vistaActual === "calendario" && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold">Calendario</h2>
              <div className="flex items-center gap-2">
                {(["dia", "semana", "mes", "año"] as const).map((vista) => (
                  <button
                    key={vista}
                    onClick={() => setVistaCalendario(vista)}
                    className={`px-4 py-2 rounded-lg capitalize transition-all ${
                      vistaCalendario === vista
                        ? "bg-indigo-500 text-white"
                        : "bg-white/5 text-gray-400 hover:bg-white/10"
                    }`}
                  >
                    {vista}
                  </button>
                ))}
              </div>
            </div>

            {/* Navegación del mes */}
            <div className="flex items-center justify-center gap-4 mb-6">
              <button
                onClick={() => {
                  const nueva = new Date(fechaActual);
                  nueva.setMonth(nueva.getMonth() - 1);
                  setFechaActual(nueva);
                }}
                className="p-2 hover:bg-white/10 rounded-lg"
              >
                ◀️
              </button>
              <h3 className="text-xl font-semibold min-w-[200px] text-center">
                {fechaActual.toLocaleDateString("es-MX", {
                  month: "long",
                  year: "numeric",
                })}
              </h3>
              <button
                onClick={() => {
                  const nueva = new Date(fechaActual);
                  nueva.setMonth(nueva.getMonth() + 1);
                  setFechaActual(nueva);
                }}
                className="p-2 hover:bg-white/10 rounded-lg"
              >
                ▶️
              </button>
            </div>

            {/* Calendario Mes */}
            {vistaCalendario === "mes" && (
              <div className="bg-[#1a1a2e] rounded-xl border border-white/10 p-4">
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((dia) => (
                    <div key={dia} className="text-center text-gray-500 text-sm py-2">
                      {dia}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {generarDiasMes().map((dia, index) => {
                    if (!dia) {
                      return <div key={`empty-${index}`} className="h-24" />;
                    }
                    const recordatoriosDia = obtenerRecordatoriosPorDia(dia);
                    const esHoy = dia.toISOString().split("T")[0] === hoy;

                    return (
                      <div
                        key={dia.toISOString()}
                        className={`h-24 border border-white/5 rounded-lg p-2 hover:bg-white/5 transition-all ${
                          esHoy ? "bg-indigo-500/20 border-indigo-500/30" : ""
                        }`}
                      >
                        <p className={`text-sm ${esHoy ? "text-indigo-400 font-bold" : "text-gray-400"}`}>
                          {dia.getDate()}
                        </p>
                        <div className="mt-1 space-y-1">
                          {recordatoriosDia.slice(0, 2).map((r) => (
                            <div
                              key={r.id}
                              className={`text-xs px-1 py-0.5 rounded truncate ${coloresCategorias[r.categoria]}`}
                            >
                              {iconosCategorias[r.categoria]} {r.titulo}
                            </div>
                          ))}
                          {recordatoriosDia.length > 2 && (
                            <p className="text-xs text-gray-500">
                              +{recordatoriosDia.length - 2} más
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Vista Semana */}
            {vistaCalendario === "semana" && (
              <div className="bg-[#1a1a2e] rounded-xl border border-white/10 p-4">
                <div className="grid grid-cols-7 gap-4">
                  {Array.from({ length: 7 }).map((_, i) => {
                    const fecha = new Date();
                    fecha.setDate(fecha.getDate() - fecha.getDay() + i);
                    const recordatoriosDia = obtenerRecordatoriosPorDia(fecha);
                    const esHoy = fecha.toISOString().split("T")[0] === hoy;

                    return (
                      <div key={i} className="text-center">
                        <p className="text-sm text-gray-500 mb-1">
                          {fecha.toLocaleDateString("es-MX", { weekday: "short" })}
                        </p>
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 ${
                            esHoy ? "bg-indigo-500" : "bg-white/5"
                          }`}
                        >
                          {fecha.getDate()}
                        </div>
                        <div className="space-y-2">
                          {recordatoriosDia.map((r) => (
                            <div
                              key={r.id}
                              className={`text-xs p-2 rounded-lg ${coloresCategorias[r.categoria]}`}
                            >
                              <p className="font-medium">{r.titulo}</p>
                              <p className="opacity-75">{r.hora}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Vista Día */}
            {vistaCalendario === "dia" && (
              <div className="bg-[#1a1a2e] rounded-xl border border-white/10 p-6">
                <h3 className="text-lg font-semibold mb-4">
                  Hoy - {new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })}
                </h3>
                <div className="space-y-3">
                  {pendientesHoy.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No hay pendientes para hoy 🎉</p>
                  ) : (
                    pendientesHoy.map((r) => (
                      <div
                        key={r.id}
                        className={`p-4 rounded-lg border ${coloresCategorias[r.categoria]}`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{iconosCategorias[r.categoria]} {r.titulo}</p>
                            <p className="text-sm opacity-75">{r.descripcion}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{r.hora}</p>
                            {r.monto && <p className="text-sm">${r.monto}</p>}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Vista Año */}
            {vistaCalendario === "año" && (
              <div className="grid grid-cols-4 gap-4">
                {Array.from({ length: 12 }).map((_, i) => {
                  const mes = new Date(fechaActual.getFullYear(), i, 1);
                  const recordatoriosMes = recordatorios.filter(
                    (r) => r.fecha.startsWith(`${fechaActual.getFullYear()}-${String(i + 1).padStart(2, "0")}`)
                  );

                  return (
                    <div
                      key={i}
                      className="bg-[#1a1a2e] rounded-xl border border-white/10 p-4 hover:bg-white/5 cursor-pointer transition-all"
                      onClick={() => {
                        setFechaActual(mes);
                        setVistaCalendario("mes");
                      }}
                    >
                      <p className="font-medium text-center capitalize">
                        {mes.toLocaleDateString("es-MX", { month: "long" })}
                      </p>
                      {recordatoriosMes.length > 0 && (
                        <p className="text-center text-sm text-indigo-400 mt-2">
                          {recordatoriosMes.length} eventos
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal Nuevo Recordatorio */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a2e] rounded-2xl w-full max-w-md border border-white/10 animate-fade-in">
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xl font-bold">Nuevo Recordatorio</h3>
              <button
                onClick={() => setMostrarModal(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Título *</label>
                <input
                  type="text"
                  value={nuevoRecordatorio.titulo}
                  onChange={(e) =>
                    setNuevoRecordatorio({ ...nuevoRecordatorio, titulo: e.target.value })
                  }
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500"
                  placeholder="Ej: Pago Netflix"
                />
              </div>

              <div>
                <label className="text-sm text-gray-400 block mb-1">Descripción</label>
                <input
                  type="text"
                  value={nuevoRecordatorio.descripcion}
                  onChange={(e) =>
                    setNuevoRecordatorio({ ...nuevoRecordatorio, descripcion: e.target.value })
                  }
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500"
                  placeholder="Detalles adicionales"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Fecha *</label>
                  <input
                    type="date"
                    value={nuevoRecordatorio.fecha}
                    onChange={(e) =>
                      setNuevoRecordatorio({ ...nuevoRecordatorio, fecha: e.target.value })
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Hora</label>
                  <input
                    type="time"
                    value={nuevoRecordatorio.hora}
                    onChange={(e) =>
                      setNuevoRecordatorio({ ...nuevoRecordatorio, hora: e.target.value })
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Categoría</label>
                  <select
                    value={nuevoRecordatorio.categoria}
                    onChange={(e) =>
                      setNuevoRecordatorio({ ...nuevoRecordatorio, categoria: e.target.value as Recordatorio["categoria"] })
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500"
                  >
                    {Object.entries(iconosCategorias).map(([cat, icono]) => (
                      <option key={cat} value={cat}>
                        {icono} {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Recurrencia</label>
                  <select
                    value={nuevoRecordatorio.recurrencia}
                    onChange={(e) =>
                      setNuevoRecordatorio({ ...nuevoRecordatorio, recurrencia: e.target.value as Recordatorio["recurrencia"] })
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="unico">Único</option>
                    <option value="diario">Diario</option>
                    <option value="semanal">Semanal</option>
                    <option value="quincenal">Quincenal</option>
                    <option value="mensual">Mensual</option>
                    <option value="anual">Anual</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Monto (opcional)</label>
                  <input
                    type="number"
                    value={nuevoRecordatorio.monto || ""}
                    onChange={(e) =>
                      setNuevoRecordatorio({
                        ...nuevoRecordatorio,
                        monto: e.target.value ? parseFloat(e.target.value) : undefined,
                      })
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500"
                    placeholder="$0.00"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Prioridad</label>
                  <select
                    value={nuevoRecordatorio.prioridad}
                    onChange={(e) =>
                      setNuevoRecordatorio({ ...nuevoRecordatorio, prioridad: e.target.value as Recordatorio["prioridad"] })
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="baja">🟢 Baja</option>
                    <option value="media">🟡 Media</option>
                    <option value="alta">🔴 Alta</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="alertaDia"
                  checked={nuevoRecordatorio.alertaDiaAntes}
                  onChange={(e) =>
                    setNuevoRecordatorio({ ...nuevoRecordatorio, alertaDiaAntes: e.target.checked })
                  }
                  className="w-5 h-5 rounded"
                />
                <label htmlFor="alertaDia" className="text-sm">
                  🔔 Recordarme un día antes
                </label>
              </div>
            </div>

            <div className="p-6 border-t border-white/10 flex gap-3">
              <button
                onClick={() => setMostrarModal(false)}
                className="flex-1 px-4 py-3 border border-white/10 rounded-lg hover:bg-white/5 transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={agregarRecordatorio}
                className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-lg font-medium hover:opacity-90 transition-all"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
