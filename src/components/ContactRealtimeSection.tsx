import React, { useState, useEffect } from 'react';

// Format Paraguay time in HH:MM:SS and long date
export function useParaguayClock() {
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [rawDate, setRawDate] = useState<Date>(new Date());

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setRawDate(now);

      const timeFormatter = new Intl.DateTimeFormat('es-PY', {
        timeZone: 'America/Asuncion',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });

      const dateFormatter = new Intl.DateTimeFormat('es-PY', {
        timeZone: 'America/Asuncion',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      setTimeStr(timeFormatter.format(now));
      setDateStr(dateFormatter.format(now));
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return { timeStr, dateStr, rawDate };
}

interface ContactModalProps {
  onSuccess?: () => void;
}

export const ContactRealtimeSection: React.FC<ContactModalProps> = () => {
  const { timeStr, dateStr } = useParaguayClock();

  const [form, setForm] = useState({
    nombre: '',
    tipo: 'Particular',
    whatsapp: '',
    area: 'Civil y Comercial',
  });

  const [whatsappValid, setWhatsappValid] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; msg: string; timestamp: string } | null>(null);

  // Paraguay WhatsApp format validator:
  // e.g., +595 983 649 896 or +595983649896 or 0983 649 896 or 0983649896
  const validateParaguayPhone = (val: string): boolean => {
    const clean = val.replace(/[\s\-\(\)]/g, '');
    // +5959XXXXXXXX (12 digits) or 5959XXXXXXXX or 09XXXXXXXX (10 digits) or 9XXXXXXXX (9 digits)
    const regex = /^(\+?595\s?9[6-9]\d{7}|09[6-9]\d{7}|9[6-9]\d{7})$/;
    return regex.test(clean);
  };

  const handlePhoneChange = (val: string) => {
    setForm((prev) => ({ ...prev, whatsapp: val }));
    if (!val.trim()) {
      setWhatsappValid(null);
    } else {
      setWhatsappValid(validateParaguayPhone(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()) return;

    if (!validateParaguayPhone(form.whatsapp)) {
      setWhatsappValid(false);
      return;
    }

    setLoading(true);

    const leadPayload = {
      ...form,
      timestampOficialPy: `${dateStr} ${timeStr} (America/Asuncion)`,
      isoTimestamp: new Date().toISOString(),
      origen: 'Web LexIAParaguay - Contacto Tiempo Real',
    };

    try {
      // Send to webhook / API endpoint
      await fetch('/api/lead-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadPayload),
      });
    } catch (err) {
      console.warn('Webhook dispatch caught:', err);
    } finally {
      setLoading(false);
      setToast({
        show: true,
        msg: `¡Consulta enviada con éxito! Nos comunicaremos al WhatsApp ${form.whatsapp} en menos de 15 minutos.`,
        timestamp: `${timeStr} - ${dateStr}`,
      });

      // Reset form
      setForm({
        nombre: '',
        tipo: 'Particular',
        whatsapp: '',
        area: 'Civil y Comercial',
      });
      setWhatsappValid(null);

      setTimeout(() => {
        setToast(null);
      }, 7000);
    }
  };

  return (
    <section id="contacto-tiempo-real" className="w-full bg-[#0f172a] text-white rounded-[24px] p-6 md:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header with live clock */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-400">
              SISTEMA ACTIVO • EN VIVO
            </span>
          </div>
          <h2 className="text-[20px] md:text-[24px] font-bold tracking-tight text-white flex items-center gap-2 mt-1">
            <span className="inline-block animate-pulse">⏱</span>
            CONTACTO TIEMPO REAL CON RELOJ VIVO
          </h2>
          <p className="text-[13px] text-slate-400 mt-0.5">
            Atención prioritaria y despacho legal para todo el territorio paraguayo.
          </p>
        </div>

        {/* Live Clock Card */}
        <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-3.5 px-5 flex items-center gap-4 shadow-inner">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-lg">
            🕒
          </div>
          <div className="leading-tight">
            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <span>HORA OFICIAL PARAGUAY</span>
              <span className="bg-blue-900/60 text-blue-300 px-1.5 py-0.2 rounded text-[9px] mono">America/Asuncion</span>
            </div>
            <div className="text-[22px] font-mono font-bold text-white tracking-wider text-emerald-300">
              {timeStr || '12:00:00'}
            </div>
            <div className="text-[11px] text-slate-300 capitalize">
              {dateStr}
            </div>
          </div>
        </div>
      </div>

      {/* Real-time validated contact form */}
      <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 1. Nombre completo */}
          <div>
            <label className="block text-[12px] font-semibold text-slate-300 uppercase tracking-wide mb-1">
              Nombre completo <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej: Lic. Carlos Aranda"
              className="w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-[13.5px] transition"
            />
          </div>

          {/* 2. Empresa / Particular */}
          <div>
            <label className="block text-[12px] font-semibold text-slate-300 uppercase tracking-wide mb-1">
              Tipo de solicitante
            </label>
            <select
              value={form.tipo}
              onChange={(e) => setForm({ ...form, tipo: e.target.value })}
              className="w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-[13.5px] transition cursor-pointer"
            >
              <option value="Particular">Particular / Persona Física</option>
              <option value="Empresa">Empresa / Razón Social (S.A. / S.R.L.)</option>
              <option value="Estudio Jurídico">Estudio Jurídico / Colega Abogado</option>
              <option value="Gremio o Asociación">Gremio o Asociación</option>
            </select>
          </div>

          {/* 3. WhatsApp con validación en tiempo real */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[12px] font-semibold text-slate-300 uppercase tracking-wide">
                WhatsApp <span className="text-red-400">*</span>
              </label>
              {whatsappValid === true && (
                <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  ✓ Número válido (PY)
                </span>
              )}
              {whatsappValid === false && (
                <span className="text-[11px] text-red-400 font-semibold flex items-center gap-1">
                  ⚠ Ingrese +595 o 098...
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type="tel"
                required
                value={form.whatsapp}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder="+595 983 649 896"
                className={`w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 border text-[13.5px] mono transition focus:outline-none focus:ring-2 ${
                  whatsappValid === false
                    ? 'border-red-500 focus:ring-red-400'
                    : whatsappValid === true
                    ? 'border-emerald-500 focus:ring-emerald-400'
                    : 'border-slate-300 focus:ring-blue-500 focus:border-blue-500'
                }`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                🇵🇾
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Formato nacional: +595 983 649 896 ó 0983 649 896.
            </p>
          </div>

          {/* 4. Área (8 fueros paraguayos) */}
          <div>
            <label className="block text-[12px] font-semibold text-slate-300 uppercase tracking-wide mb-1">
              Área jurídica de consulta (8 fueros)
            </label>
            <select
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
              className="w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-[13.5px] transition cursor-pointer"
            >
              <option value="Civil y Comercial">Civil y Comercial (Contratos, Daños, Usucapión)</option>
              <option value="Penal">Penal (Defensas, Querellas, Medidas Cautelares)</option>
              <option value="Laboral">Laboral (Despidos, Preaviso, Liquidaciones)</option>
              <option value="Niñez">Niñez y Adolescencia (Alimentos, Relacionamiento)</option>
              <option value="Familia">Familia (Divorcios, Sucesiones, Homologaciones)</option>
              <option value="Administrativo">Administrativo y Contencioso</option>
              <option value="Constitucional">Constitucional (Amparos, Inconstitucionalidad)</option>
              <option value="Tributario">Tributario (DNIT / SET, IRE, IVA, Auditoría)</option>
            </select>
          </div>
        </div>

        {/* CTA Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto flex-1 h-12 px-6 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-[14px] shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Registrando consulta en tiempo real...
              </>
            ) : (
              <>
                <span>Agendar Consulta - Respuesta en 15 min</span>
                <span>→</span>
              </>
            )}
          </button>

          <a
            href={`https://wa.me/595983649896?text=${encodeURIComponent(
              `Hola LexIAParaguay, deseo agendar una consulta jurídica urgente. Hora: ${timeStr}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto h-12 px-5 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold text-[13.5px] transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <span>💬 Escribir directo por WhatsApp</span>
          </a>
        </div>
      </form>

      {/* Real-time Toast with live timestamp */}
      {toast?.show && (
        <div className="mt-4 p-4 rounded-xl bg-emerald-950/90 border border-emerald-500/70 text-emerald-200 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="w-7 h-7 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-sm flex-shrink-0">
            ✓
          </div>
          <div className="flex-1 text-[13px]">
            <div className="font-bold text-white mb-0.5">Consulta Ingresada al Sistema</div>
            <div>{toast.msg}</div>
            <div className="text-[11px] text-emerald-300/80 mt-1.5 mono">
              Registro oficial: {toast.timestamp} (Hora Oficial Paraguay)
            </div>
          </div>
          <button
            onClick={() => setToast(null)}
            className="text-emerald-400 hover:text-white text-sm font-bold ml-2"
          >
            ✕
          </button>
        </div>
      )}
    </section>
  );
};
