import React, { useState, useEffect, useMemo } from 'react';
import { useParaguayClock } from './ContactRealtimeSection';

// Feriados Oficiales y Asuetos de la Corte Suprema de Justicia en Paraguay (Año Judicial 2026)
// Formato: MM-DD
export const FERIADOS_PARAGUAY_2026 = [
  { fecha: '2026-01-01', nombre: 'Año Nuevo' },
  { fecha: '2026-03-01', nombre: 'Día de los Héroes (1 de Marzo)' },
  { fecha: '2026-04-02', nombre: 'Jueves Santo' },
  { fecha: '2026-04-03', nombre: 'Viernes Santo' },
  { fecha: '2026-04-30', nombre: 'Día del Maestro (Asueto Judicial tradicional)' },
  { fecha: '2026-05-01', nombre: 'Día del Trabajador' },
  { fecha: '2026-05-14', nombre: 'Independencia Nacional (Día 1)' },
  { fecha: '2026-05-15', nombre: 'Independencia Nacional (Día 2)' },
  { fecha: '2026-06-12', nombre: 'Paz del Chaco' },
  { fecha: '2026-08-15', nombre: 'Fundación de Asunción' },
  { fecha: '2026-09-29', nombre: 'Victoria de Boquerón' },
  { fecha: '2026-12-08', nombre: 'Virgen de Caacupé' },
  { fecha: '2026-12-25', nombre: 'Navidad' },
];

export const FERIADOS_SET = new Set(FERIADOS_PARAGUAY_2026.map((f) => f.fecha));

export type PlazoType =
  | 'habiles_3'
  | 'habiles_5'
  | 'habiles_6'
  | 'habiles_9'
  | 'habiles_15'
  | 'habiles_18'
  | 'habiles_30'
  | 'horas_24'
  | 'horas_48'
  | 'corridos_5'
  | 'corridos_10'
  | 'corridos_30';

interface PlazoConfig {
  label: string;
  tipo: 'habiles' | 'horas' | 'corridos';
  valor: number;
  articuloReferencia: string;
}

const PLAZOS_MAP: Record<PlazoType, PlazoConfig> = {
  habiles_3: { label: '3 días hábiles (Reposición / Aclaratoria)', tipo: 'habiles', valor: 3, articuloReferencia: 'Art. 390 CPC' },
  habiles_5: { label: '5 días hábiles (Apelación ordinaria)', tipo: 'habiles', valor: 5, articuloReferencia: 'Art. 396 CPC' },
  habiles_6: { label: '6 días hábiles (Contestación de incidentes / excepciones)', tipo: 'habiles', valor: 6, articuloReferencia: 'Art. 182 CPC' },
  habiles_9: { label: '9 días hábiles (Contestación demanda ordinaria)', tipo: 'habiles', valor: 9, articuloReferencia: 'Art. 215 CPC' },
  habiles_15: { label: '15 días hábiles (Expresión de agravios 2da Instancia)', tipo: 'habiles', valor: 15, articuloReferencia: 'Art. 418 CPC' },
  habiles_18: { label: '18 días hábiles (Plazo extraordinario)', tipo: 'habiles', valor: 18, articuloReferencia: 'Acordada CSJ' },
  habiles_30: { label: '30 días hábiles (Término ordinario de prueba)', tipo: 'habiles', valor: 30, articuloReferencia: 'Art. 253 CPC' },
  horas_24: { label: '24 horas (Medidas cautelares urgentes)', tipo: 'horas', valor: 24, articuloReferencia: 'Art. 693 CPC' },
  horas_48: { label: '48 horas (Amparo constitucional / Vistas)', tipo: 'horas', valor: 48, articuloReferencia: 'Art. 570 CPC / Ley 133 CN' },
  corridos_5: { label: '5 días corridos (Plazos perentorios especiales)', tipo: 'corridos', valor: 5, articuloReferencia: 'Art. 148 CPC' },
  corridos_10: { label: '10 días corridos (Términos fatales)', tipo: 'corridos', valor: 10, articuloReferencia: 'Art. 149 CPC' },
  corridos_30: { label: '30 días corridos (Plazo de caducidad)', tipo: 'corridos', valor: 30, articuloReferencia: 'Art. 172 CPC' },
};

export const CalculadoraPlazos2026: React.FC = () => {
  const { timeStr, dateStr } = useParaguayClock();

  // Initial date: today (formatted YYYY-MM-DD)
  const [fechaInicio, setFechaInicio] = useState(() => {
    const now = new Date();
    return now.toISOString().split('T')[0];
  });

  const [tipoPlazo, setTipoPlazo] = useState<PlazoType>('habiles_9');
  const [horaNotificacion, setHoraNotificacion] = useState('12:00');
  const [nowMinute, setNowMinute] = useState(Date.now());

  // Minute ticker for real-time recalculation
  useEffect(() => {
    const timer = setInterval(() => {
      setNowMinute(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute deadline according to Paraguayan CPC (Art. 148, 149, 150 CPC)
  // Art. 148: Los plazos empiezan a correr desde el día siguiente a la notificación
  // Art. 150: En los plazos en días se computarán únicamente los días hábiles judiciales (salvo expresa disposición)
  // Hora de cierre de secretaría / cargo judicial electrónico: 18:00 hs (con 2 primeras horas hábiles del día siguiente según fuero)
  const calculo = useMemo(() => {
    if (!fechaInicio) return null;

    const config = PLAZOS_MAP[tipoPlazo];
    const [y, m, d] = fechaInicio.split('-').map(Number);
    const start = new Date(y, m - 1, d, 8, 0, 0);

    const isHabil = (date: Date) => {
      const day = date.getDay();
      if (day === 0 || day === 6) return false; // Sábado o Domingo
      const dateKey = date.toISOString().split('T')[0];
      if (FERIADOS_SET.has(dateKey)) return false; // Feriado oficial
      return true;
    };

    let deadlineDate = new Date(start);
    const feriadosIntermedios: { fecha: string; nombre: string }[] = [];

    if (config.tipo === 'horas') {
      // Plazo de horas (ej: 24h, 48h)
      // Empieza a correr de hora a hora
      const [nh, nm] = horaNotificacion.split(':').map(Number);
      deadlineDate = new Date(y, m - 1, d, nh, nm, 0);
      deadlineDate.setHours(deadlineDate.getHours() + config.valor);
    } else if (config.tipo === 'corridos') {
      // Plazo en días corridos: Art. 148 corre a partir del día siguiente
      deadlineDate.setDate(deadlineDate.getDate() + 1);
      deadlineDate.setDate(deadlineDate.getDate() + (config.valor - 1));
      deadlineDate.setHours(18, 0, 0, 0);
      // Si el último día es inhábil, se prorroga al primer día hábil siguiente (Art. 149 CPC)
      while (!isHabil(deadlineDate)) {
        deadlineDate.setDate(deadlineDate.getDate() + 1);
      }
    } else {
      // Días hábiles judiciales:
      // Empieza a contar al día siguiente de la notificación
      let diasContados = 0;
      let curr = new Date(start);
      curr.setDate(curr.getDate() + 1);

      while (diasContados < config.valor) {
        const dateKey = curr.toISOString().split('T')[0];
        if (isHabil(curr)) {
          diasContados++;
        } else {
          // Guardar feriado excluido si coincide
          const feriadoMatch = FERIADOS_PARAGUAY_2026.find((f) => f.fecha === dateKey);
          if (feriadoMatch && !feriadosIntermedios.some((f) => f.fecha === dateKey)) {
            feriadosIntermedios.push(feriadoMatch);
          }
        }

        if (diasContados < config.valor) {
          curr.setDate(curr.getDate() + 1);
        }
      }

      deadlineDate = new Date(curr);
      deadlineDate.setHours(18, 0, 0, 0); // 18:00 hs hora de cierre judicial
    }

    // Time difference vs current moment (nowMinute triggers update)
    const diffMs = deadlineDate.getTime() - nowMinute;
    const isVencido = diffMs <= 0;
    const totalHoursLeft = diffMs / (1000 * 60 * 60);

    // Semaphore color:
    // red: vencido (<=0)
    // yellow: < 48 horas
    // green: > 48 horas
    const semaforo: 'verde' | 'amarillo' | 'rojo' = isVencido
      ? 'rojo'
      : totalHoursLeft < 48
      ? 'amarillo'
      : 'verde';

    // Countdown formatting
    const absDiff = Math.abs(diffMs);
    const cdDays = Math.floor(absDiff / (1000 * 60 * 60 * 24));
    const cdHours = Math.floor((absDiff / (1000 * 60 * 60)) % 24);
    const cdMinutes = Math.floor((absDiff / (1000 * 60)) % 60);
    const cdSeconds = Math.floor((absDiff / 1000) % 60);

    const deadlineFormatted = new Intl.DateTimeFormat('es-PY', {
      timeZone: 'America/Asuncion',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(deadlineDate);

    const deadlineTimeFormatted = new Intl.DateTimeFormat('es-PY', {
      timeZone: 'America/Asuncion',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(deadlineDate);

    return {
      deadlineDate,
      deadlineFormatted,
      deadlineTimeFormatted,
      isVencido,
      totalHoursLeft,
      semaforo,
      cdDays,
      cdHours,
      cdMinutes,
      cdSeconds,
      config,
      feriadosIntermedios,
    };
  }, [fechaInicio, tipoPlazo, horaNotificacion, nowMinute]);

  // Calendar Export helper (.ics generation)
  const handleAddToCalendar = () => {
    if (!calculo) return;
    const { deadlineDate, config } = calculo;
    const title = `Vencimiento Judicial: ${config.label}`;
    const desc = `Vencimiento calculado según Art. 148 del Código Procesal Civil Paraguayo por LexIAParaguay. Hora límite: 18:00 hs. Ref: ${config.articuloReferencia}`;

    const pad = (n: number) => (n < 10 ? '0' + n : n);
    const icsDate =
      deadlineDate.getFullYear().toString() +
      pad(deadlineDate.getMonth() + 1) +
      pad(deadlineDate.getDate()) +
      'T180000Z';

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//LexIAParaguay//Calculadora Plazos//ES',
      'BEGIN:VEVENT',
      `SUMMARY:${title}`,
      `DESCRIPTION:${desc}`,
      `DTSTART:${icsDate}`,
      `DTEND:${icsDate}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Vencimiento_Judicial_${fechaInicio}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNotifyWhatsApp = () => {
    if (!calculo) return;
    const msg = `🏛️ *Alerta de Plazo Judicial - LexIAParaguay*\nPlazo: ${calculo.config.label}\nFecha Notificación: ${fechaInicio}\nFecha de Vencimiento: *${calculo.deadlineFormatted} a las ${calculo.deadlineTimeFormatted} hs*\nEstado: ${calculo.isVencido ? 'VENCIDO' : `${calculo.cdDays}d ${calculo.cdHours}h ${calculo.cdMinutes}m restantes`}\nFundamento: Art. 148 CPC Paraguayo.\nHora oficial PY: ${timeStr}`;
    const url = `https://wa.me/595983649896?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="bg-[#0f172a] text-white rounded-[24px] p-6 md:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
      {/* Background aura */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header with CPC legal reference */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-6">
        <div>
          <span className="text-[11px] font-bold tracking-wider uppercase text-blue-400 mono">
            CÓDIGO PROCESAL CIVIL PARAGUAYO
          </span>
          <h3 className="text-[20px] md:text-[23px] font-bold text-white flex items-center gap-2 mt-1">
            <span>⚖️</span>
            CALCULADORA PLAZOS 2026 - RELOJ OFICIAL PARAGUAY
          </h3>
          <p className="text-[12.5px] text-slate-400 mt-1">
            Calcula vencimientos según art. 148 CPC - Feriados oficiales CSJ y exclusión automática de fines de semana.
          </p>
        </div>

        {/* Official Live Paraguay Clock */}
        <div className="bg-slate-900/90 border border-slate-700 rounded-2xl p-3 px-4 flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <div className="leading-tight">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">HORA OFICIAL PY</div>
            <div className="text-[18px] font-mono font-bold text-emerald-300">{timeStr || '15:23:02'}</div>
            <div className="text-[10.5px] text-slate-300">{dateStr}</div>
          </div>
        </div>
      </div>

      {/* Input controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wide mb-1.5">
            Fecha de notificación por cédula / nota
          </label>
          <input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-[13.5px] font-medium"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wide mb-1.5">
            Tipo de plazo procesal
          </label>
          <select
            value={tipoPlazo}
            onChange={(e) => setTipoPlazo(e.target.value as PlazoType)}
            className="w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-[13.5px] font-medium cursor-pointer"
          >
            {Object.entries(PLAZOS_MAP).map(([key, item]) => (
              <option key={key} value={key}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wide mb-1.5">
            Hora de notificación (si aplica horas)
          </label>
          <input
            type="time"
            value={horaNotificacion}
            onChange={(e) => setHoraNotificacion(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-[13.5px] font-medium"
          />
        </div>
      </div>

      {/* Main Results Board with Semaphore */}
      {calculo && (
        <div className="space-y-4">
          <div
            className={`p-6 rounded-[20px] border transition-all ${
              calculo.semaforo === 'verde'
                ? 'bg-emerald-950/40 border-emerald-500/50 shadow-lg shadow-emerald-950/50'
                : calculo.semaforo === 'amarillo'
                ? 'bg-amber-950/40 border-amber-500/50 shadow-lg shadow-amber-950/50'
                : 'bg-red-950/40 border-red-500/50 shadow-lg shadow-red-950/50'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block w-3 h-3 rounded-full ${
                      calculo.semaforo === 'verde'
                        ? 'bg-emerald-400 animate-pulse'
                        : calculo.semaforo === 'amarillo'
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-red-500'
                    }`}
                  />
                  <span
                    className={`text-[12px] font-bold uppercase tracking-wider ${
                      calculo.semaforo === 'verde'
                        ? 'text-emerald-400'
                        : calculo.semaforo === 'amarillo'
                        ? 'text-amber-400'
                        : 'text-red-400'
                    }`}
                  >
                    {calculo.isVencido
                      ? 'PLAZO VENCIDO'
                      : calculo.semaforo === 'amarillo'
                      ? 'PLAZO CRÍTICO (< 48 HORAS)'
                      : 'PLAZO EN TÉRMINO (> 48 HORAS)'}
                  </span>
                  <span className="mono text-[11px] text-slate-400 ml-1">
                    • Ref: {calculo.config.articuloReferencia}
                  </span>
                </div>

                <div className="text-[22px] md:text-[28px] font-bold text-white mt-1 capitalize">
                  {calculo.deadlineFormatted}
                </div>
                <div className="text-[13px] text-slate-300">
                  Hora límite de presentación (Secretaría / Cargo digital):{' '}
                  <span className="font-mono font-bold text-white text-[15px] bg-slate-800 px-2 py-0.5 rounded ml-1">
                    {calculo.deadlineTimeFormatted} hs
                  </span>
                </div>
              </div>

              {/* Countdown badge */}
              <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 text-center min-w-[210px]">
                <div className="text-[10.5px] uppercase font-bold text-slate-400 tracking-wider">
                  {calculo.isVencido ? 'Expiró hace' : 'Cuenta regresiva en vivo'}
                </div>
                <div className="text-[22px] font-mono font-black tracking-tight text-white mt-0.5">
                  {calculo.cdDays}d {calculo.cdHours}h {calculo.cdMinutes}m {calculo.cdSeconds}s
                </div>
                <div className="text-[10px] text-emerald-400 font-medium">
                  Actualizándose segundo a segundo
                </div>
              </div>
            </div>

            {/* Feriados intermedios excluidos */}
            {calculo.feriadosIntermedios.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-800 text-[11.5px] text-slate-300 flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-amber-300">Feriados oficiales CSJ descontados:</span>
                {calculo.feriadosIntermedios.map((f) => (
                  <span key={f.fecha} className="bg-amber-900/40 text-amber-200 border border-amber-700/60 px-2 py-0.5 rounded-full text-[11px]">
                    {f.nombre} ({f.fecha})
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleAddToCalendar}
              className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[13px] transition flex items-center gap-2 cursor-pointer shadow-md"
            >
              <span>📅 Agregar a mi calendario (.ics)</span>
            </button>

            <button
              onClick={handleNotifyWhatsApp}
              className="px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold text-[13px] transition flex items-center gap-2 cursor-pointer shadow-md"
            >
              <span>📲 Notificar por WhatsApp</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
