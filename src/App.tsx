import React, { useState, useMemo, useRef, useEffect } from 'react';
import { MATERIAS, CODIGOS_PARAGUAY, FALLBACK_CHAT_DATABASE, LawCode } from './data/legalData';
import { ContactRealtimeSection } from './components/ContactRealtimeSection';
import { CalculadoraPlazos2026 } from './components/CalculadoraPlazos2026';
import { FAQFuncional } from './components/FAQFuncional';
import { FooterContactoReloj } from './components/FooterContactoReloj';
import { AccesoUsuarioModal, UserSession } from './components/AccesoUsuarioModal';
import { PWAInstallModal } from './components/PWAInstallModal';

interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  citation?: {
    art: string;
    label: string;
    url: string;
    text?: string;
  };
  materia?: string;
}

export default function App() {
  // User Authentication State: Only when logged in can the app be used
  const [currentUser, setCurrentUser] = useState<UserSession | null>(() => {
    try {
      const stored = localStorage.getItem('lexia_user_session');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [tab, setTab] = useState<'home' | 'chat' | 'plazos' | 'visor' | 'redactor' | 'biblio'>('home');
  const [materia, setMateria] = useState<string>('Laboral');
  const [mode, setMode] = useState<'Fast' | 'Pro' | 'Research'>('Pro');
  const [navPulse, setNavPulse] = useState(0);

  // Chat state
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'user',
      text: '¿Cuántos días de preaviso le corresponden a un empleado con 3 años de antigüedad despedido sin causa?'
    },
    {
      id: '2',
      role: 'ai',
      text: FALLBACK_CHAT_DATABASE.Laboral[0].text,
      citation: FALLBACK_CHAT_DATABASE.Laboral[0],
      materia: 'Laboral'
    }
  ]);

  // Redactor case state
  const [caseData, setCaseData] = useState({
    actor: 'María González Benítez',
    demandado: 'Comercial San Cayetano S.A.',
    ingreso: '2021-03-15',
    egreso: '2024-11-10',
    salario: '3500000',
    motivo:
      'Despido sin causa justificada, sin preaviso ni pago de haberes. La empresa alegó reestructuración pero contrató nuevo personal para el mismo puesto.',
    domicilio: 'Azara 123 casi Independencia Nacional, Asunción',
    juzgado: 'Juzgado Laboral del 2do Turno de la Capital'
  });

  // Calculadora liquidación laboral state
  const [calcData, setCalcData] = useState({
    salario: 3500000,
    anos: 3,
    meses: 8,
    causa: 'sin' as 'sin' | 'con',
    preavisoPagado: false
  });

  // Visor state
  const [showUpload, setShowUpload] = useState(true);
  const [uploadedDocName, setUploadedDocName] = useState('Contrato de Trabajo Privado.pdf');
  const [analyzingDoc, setAnalyzingDoc] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);

  // Biblioteca state
  const [biblioTab, setBiblioTab] = useState<'codigos' | 'calc'>('codigos');
  const [searchTerms, setSearchTerms] = useState<Record<string, string>>({});
  const [selectedLawModal, setSelectedLawModal] = useState<LawCode | null>(null);

  // Expediente detail modal from dashboard
  const [selectedExpediente, setSelectedExpediente] = useState<{
    titulo: string;
    juzgado: string;
    dias: number;
    color: string;
    expediente: string;
    detalle?: string;
  } | null>(null);

  // Live calculation results for labor liquidation
  const calcResults = useMemo(() => {
    const s = calcData.salario;
    const totalMeses = calcData.anos * 12 + calcData.meses;

    // Art. 91 CT Preaviso: <1 año = 30 días, 1-5 años = 45 días, 5-10 años = 60 días, >10 años = 90 días
    const preavisoDias = totalMeses < 12 ? 30 : totalMeses < 60 ? 45 : totalMeses < 120 ? 60 : 90;
    const preavisoMonto = calcData.preavisoPagado ? 0 : (s / 30) * preavisoDias;

    // Art. 97 CT Indemnización por despido injustificado: 15 días de salario por cada año o fracción > 6 meses
    const anosComputables = calcData.anos + (calcData.meses > 6 ? 1 : 0);
    const indemnizacion = calcData.causa === 'sin' ? (s / 30) * 15 * Math.max(1, anosComputables) : 0;

    // Antigüedad general de referencia
    const antig = s * (calcData.anos + calcData.meses / 12) * 0.5;

    // Art. 234 CT Aguinaldo proporcional: 1/12 de lo devengado en el año
    const aguinaldo = (s * (calcData.meses + 1)) / 12;

    // Art. 221 CT Vacaciones proporcionales
    const diasVacaciones = calcData.anos < 5 ? 12 : calcData.anos < 10 ? 18 : 30;
    const vacaciones = (s / 30) * diasVacaciones * (calcData.meses / 12 + 0.2);

    const total = preavisoMonto + indemnizacion + aguinaldo + vacaciones;

    return {
      preavisoDias,
      preavisoMonto,
      indemn: indemnizacion,
      antig,
      aguinaldo,
      vacaciones,
      total
    };
  }, [calcData]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || chatInput).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: query,
      materia
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setChatInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          materia,
          mode
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          text: data.text,
          citation: data.citation,
          materia: data.materia || materia
        }
      ]);
    } catch (err) {
      console.warn('Using local legal fallback knowledge:', err);
      const list = FALLBACK_CHAT_DATABASE[materia] || FALLBACK_CHAT_DATABASE.Laboral;
      const pick = list[Math.floor(Math.random() * list.length)];
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          text: pick.text,
          citation: pick,
          materia
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const formatGs = (num: number) => {
    return new Intl.NumberFormat('es-PY').format(Math.round(num)) + ' Gs.';
  };

  const handleCopyDemand = () => {
    const text = `ABG. JUAN PEREZ - MAT. CSJ: 12345
Domicilio Procesal: ${caseData.domicilio}

SEÑOR JUEZ EN LO LABORAL:
${caseData.juzgado}

OBJETO: PROMOVER DEMANDA LABORAL POR COBRO DE GUARANÍES EN CONCEPTO DE INDEMNIZACIÓN POR DESPIDO INJUSTIFICADO, PREAVISO OMITIDO, AGUINALDO PROPORCIONAL Y OTROS RUBROS.-

ACTOR: ${caseData.actor}
DEMANDADO: ${caseData.demandado}

HECHOS:
Que en fecha ${caseData.ingreso} ingresé a prestar servicios bajo dependencia del demandado percibiendo como última remuneración la suma de ${formatGs(Number(caseData.salario || 0))}. Que en fecha ${caseData.egreso} fui despedido sin causa justificada. ${caseData.motivo}

DERECHO:
Fundo la presente en los Arts. 91, 96, 97, 234 del Código Laboral Ley 213/93 y modificatorias Ley 5804/17; Art. 276 C.P.C.; jurisprudencia de la CSJ Sala Laboral.

PETITORIO:
1) TENER por promovida demanda laboral; 2) LIBRAR oficio y correr traslado; 3) OPORTUNAMENTE dictar SD condenando al pago de ${formatGs(Number(caseData.salario || 0) * 4)}; 4) COSTAS al perdidoso; 5) TENER presente domicilio y personería invocada.`;

    navigator.clipboard?.writeText(text);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2500);
  };

  const handleApplyCalcToRedactor = () => {
    setCaseData((prev) => ({
      ...prev,
      salario: calcData.salario.toString(),
      motivo: `Despido ${calcData.causa === 'sin' ? 'injustificado sin causa' : 'con causal controvertida'}. Antigüedad computada de ${calcData.anos} años y ${calcData.meses} meses. Liquidación estimada en ${formatGs(calcResults.total)} conforme Art. 91 y 97 del Código Laboral.`
    }));
    setTab('redactor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedDocName(file.name);
      setAnalyzingDoc(true);
      setShowUpload(true);
      setTimeout(() => {
        setAnalyzingDoc(false);
      }, 900);
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('lexia_user_session');
    } catch {}
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen w-full bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between" style={{ paddingTop: 'var(--safe-area-inset-top)', boxSizing: 'border-box' }}>
      {/* MODAL DE ACCESO DE USUARIOS (Bloquea la app hasta que ingrese) */}
      {!currentUser && (
        <AccesoUsuarioModal
          onLoginSuccess={(user) => {
            setCurrentUser(user);
          }}
        />
      )}

      <div>
        {/* HEADER */}
        <header className="sticky top-[var(--safe-area-inset-top)] z-30 backdrop-blur-xl bg-white/90 border-b border-[var(--border)] shadow-xs">
          <div className="mx-auto max-w-[1360px] px-4 md:px-6 h-[72px] flex items-center justify-between">
            {/* Logo + Name */}
            <div className="flex items-center gap-3">
              <img
                src="/public/assets/aistudio/IMG_20261030_214428_63322ba5.png"
                alt="LexIAParaguay - Balanza de la Justicia"
                className="h-12 w-auto object-contain drop-shadow-md rounded-lg"
              />
              <div className="leading-none">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[18px] md:text-[20px] tracking-tight text-[#0f172a]">
                    LexIAParaguay
                  </span>
                </div>
                <div className="text-[11.5px] text-[var(--text-2)] mt-0.5 flex items-center gap-1.5 font-medium">
                  <span className="inline-flex gap-0.5 items-center">
                    <i className="w-3.5 h-2 bg-[#d52b1e] inline-block rounded-[1px]" />
                    <i className="w-3.5 h-2 bg-white border border-black/10 inline-block rounded-[1px]" />
                    <i className="w-3.5 h-2 bg-[#0038a8] inline-block rounded-[1px]" />
                  </span>
                  Asistente Jurídico Paraguayo
                </div>
              </div>
            </div>

            {/* User Session Bar + PWA Install + Balanza de la justicia en plata cromada */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Botón Descargar APK / Instalar App */}
              <PWAInstallModal />

              {currentUser ? (
                <div className="flex items-center gap-2 text-[12px] bg-[var(--surface-2)] px-3 py-1.5 rounded-full border border-[var(--border)] shadow-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="mono font-medium text-slate-700 hidden sm:inline">
                    Mat: {currentUser.matricula}
                  </span>
                  <span className="hidden sm:inline w-px h-3 bg-[var(--border)] mx-1" />
                  <span className="text-[var(--text)] font-semibold uppercase truncate max-w-[140px] sm:max-w-none">
                    {currentUser.nombre}
                  </span>
                  <button
                    onClick={handleLogout}
                    title="Cerrar Sesión"
                    className="ml-1 text-[11px] px-2 py-0.5 rounded-full bg-slate-200 hover:bg-red-100 hover:text-red-700 font-semibold transition cursor-pointer"
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[12px] bg-amber-50 text-amber-800 px-3 py-1.5 rounded-full border border-amber-200">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span className="font-semibold">ACCESO REQUERIDO</span>
                </div>
              )}

              {/* Balanza de la justicia color plata cromada */}
              <div
                title="Justicia - Balanza Plata Cromada"
                className="w-10 h-10 rounded-full flex items-center justify-center shadow-md border border-slate-300 transition-all hover:scale-105"
                style={{
                  background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 40%, #94a3b8 70%, #cbd5e1 100%)',
                  boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.8), 0 2px 6px rgba(15,23,42,0.15)',
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-6 h-6"
                  fill="none"
                  stroke="url(#chromeSilver)"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <defs>
                    <linearGradient id="chromeSilver" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#334155" />
                      <stop offset="45%" stopColor="#0f172a" />
                      <stop offset="70%" stopColor="#475569" />
                      <stop offset="100%" stopColor="#1e293b" />
                    </linearGradient>
                  </defs>
                  {/* Central pillar */}
                  <line x1="12" y1="3" x2="12" y2="21" />
                  {/* Base */}
                  <path d="M8 21h8" />
                  {/* Top Beam */}
                  <path d="M4 7h16" />
                  {/* Top Finial */}
                  <circle cx="12" cy="3" r="1.5" />
                  {/* Left Pan and Strings */}
                  <line x1="4" y1="7" x2="1" y2="13" />
                  <line x1="4" y1="7" x2="7" y2="13" />
                  <path d="M1 13a3 3 0 0 0 6 0Z" />
                  {/* Right Pan and Strings */}
                  <line x1="20" y1="7" x2="17" y2="13" />
                  <line x1="20" y1="7" x2="23" y2="13" />
                  <path d="M17 13a3 3 0 0 0 6 0Z" />
                </svg>
              </div>
            </div>
          </div>

          {/* TOP NAVIGATION BAR */}
          <div className="mx-auto max-w-[1360px] px-2 md:px-6">
            <nav className="flex gap-1 overflow-auto py-2">
              {[
                { id: 'home', label: 'Dashboard', icon: '◧' },
                { id: 'chat', label: 'Chat Ley Py', icon: '◫' },
                { id: 'plazos', label: 'Calculadora Plazos 2026', icon: '⏱' },
                { id: 'visor', label: 'Visor Docs', icon: '◩' },
                { id: 'redactor', label: 'Redactor', icon: '✎' },
                { id: 'biblio', label: 'Biblioteca & Liquidación', icon: '☰' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={(e) => {
                    setTab(item.id as any);
                    setNavPulse((p) => p + 1);
                    e.currentTarget.setAttribute('data-clicked', Date.now().toString());
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`whitespace-nowrap px-3.5 py-2 rounded-full text-[13px] font-medium transition-all border flex items-center gap-1.5 cursor-pointer ${
                    tab === item.id
                      ? 'bg-[var(--navy)] text-white border-[var(--navy)] shadow'
                      : 'bg-white text-[var(--text-2)] border-[var(--border)] hover:border-[var(--border-2)] hover:text-[var(--text)]'
                  }`}
                >
                  <span className="text-[12px] opacity-70">{item.icon}</span>
                  {item.label}
                  {item.id === 'chat' && (
                    <span className="ml-1 bg-[var(--gold)] text-[var(--navy)] text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                      PRO
                    </span>
                  )}
                  {item.id === 'plazos' && (
                    <span className="ml-1 bg-emerald-100 text-emerald-800 text-[9.5px] px-1.5 py-0.5 rounded-full font-bold border border-emerald-300">
                      EN VIVO
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </header>

        {/* MAIN CONTAINER */}
        <main data-nav-pulse={navPulse} className="mx-auto max-w-[1360px] px-4 md:px-6 py-5 md:py-7 space-y-8">
          {/* ===================== TAB 1: HOME DASHBOARD ===================== */}
          {tab === 'home' && (
            <div className="space-y-8">
              {/* Saludo actualizado a: "Estimado," */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div>
                  <h1 className="text-[26px] md:text-[32px] font-bold tracking-tight leading-none text-[#0f172a]">
                    Estimado,
                  </h1>
                  <p className="text-[14px] text-[var(--text-2)] mt-2">
                    Tenés 3 plazos críticos hoy. LexIAParaguay ya analizó 12 documentos de tu carpeta{' '}
                    <span className="font-semibold text-[var(--text)]">Laboral / Contencioso 2024</span>.
                  </p>
                </div>
                <div className="flex gap-2">
                  <div className="text-[11px] px-3 py-1 rounded-full border bg-white flex items-center gap-2 shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Jurisprudencia actualizada al 30/10/2026 • CSJ Sala Constitucional
                  </div>
                </div>
              </div>

              {/* 3 HERO ACTION CARDS */}
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  {
                    title: 'Preguntar a la Ley Py',
                    desc: 'Cita exacta de Códigos paraguayos con fuente oficial pj.gov.py',
                    cta: 'Abrir Chat',
                    color: 'navy',
                    targetTab: 'chat'
                  },
                  {
                    title: 'Calculadora Plazos 2026',
                    desc: 'Vencimientos según Art. 148 CPC con exclusión de feriados oficiales CSJ',
                    cta: 'Calcular Plazo',
                    color: 'gold',
                    targetTab: 'plazos'
                  },
                  {
                    title: 'Analizar Expediente',
                    desc: 'Subí PDF y detectamos cláusulas riesgosas, fechas y vacíos',
                    cta: 'Analizar PDF',
                    color: 'white',
                    targetTab: 'visor'
                  }
                ].map((card) => (
                  <button
                    key={card.title}
                    onClick={() => {
                      setTab(card.targetTab as any);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`text-left rounded-[20px] p-5 border shadow-[var(--shadow)] hover:shadow-[var(--shadow-lg)] transition-all group cursor-pointer ${
                      card.color === 'navy'
                        ? 'bg-[var(--navy)] text-white border-[var(--navy)]'
                        : card.color === 'gold'
                        ? 'bg-[#fffbeb] border-amber-200'
                        : 'bg-white border-[var(--border)]'
                    }`}
                  >
                    <div className="flex justify-between">
                      <div
                        className={`w-10 h-10 rounded-xl grid place-items-center ${
                          card.color === 'navy' ? 'bg-white/10 text-white' : 'bg-[var(--surface-2)]'
                        }`}
                      >
                        ↗
                      </div>
                      <span
                        className={`text-[11px] px-2 py-1 rounded-full font-semibold ${
                          card.color === 'navy' ? 'bg-white/10' : 'bg-[var(--navy)] text-white'
                        }`}
                      >
                        {card.cta} →
                      </span>
                    </div>
                    <h3
                      className={`mt-4 font-bold text-[18px] leading-tight tracking-tight ${
                        card.color === 'navy' ? 'text-white' : 'text-[var(--navy)]'
                      }`}
                    >
                      {card.title}
                    </h3>
                    <p
                      className={`text-[13px] mt-1.5 leading-snug ${
                        card.color === 'navy' ? 'text-slate-300' : 'text-[var(--text-2)]'
                      }`}
                    >
                      {card.desc}
                    </p>
                    <div className="mt-4 flex gap-1.5">
                      <span
                        className={`text-[10px] px-2 py-1 rounded-full border ${
                          card.color === 'navy'
                            ? 'border-white/15 text-white/70'
                            : 'border-[var(--border)] text-[var(--text-3)]'
                        }`}
                      >
                        Art. 91, 148, 234
                      </span>
                      <span
                        className={`text-[10px] px-2 py-1 rounded-full border ${
                          card.color === 'navy'
                            ? 'border-white/15 text-white/70'
                            : 'border-[var(--border)] text-[var(--text-3)]'
                        }`}
                      >
                        pj.gov.py
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* SEMAFORO PROCESAL & RECENT ACTIVITY */}
              <div className="grid lg:grid-cols-[1.4fr_0.9fr] gap-4">
                <div className="bg-white rounded-[20px] border border-[var(--border)] shadow-[var(--shadow)] overflow-hidden">
                  <div className="p-5 flex items-center justify-between border-b border-[var(--border)]">
                    <h3 className="font-semibold text-[14px]">Plazos próximos • Semáforo procesal</h3>
                    <span className="text-[11px] text-[var(--text-2)]">Sincronizado con SGT - PJ</span>
                  </div>
                  <div className="divide-y divide-[var(--border)]">
                    {[
                      {
                        titulo: 'Vence contestación demanda',
                        juzgado: 'Juzgado Civil 1er Turno - Asunción',
                        dias: 2,
                        color: 'danger',
                        expediente: 'EXP-2024-1184',
                        detalle: 'Notificado el 27/10. Plazo de 9 días hábiles según Art. 215 C.P.C. paraguayo.'
                      },
                      {
                        titulo: 'Audiencia conciliación laboral',
                        juzgado: 'Juzgado Laboral 2do Turno - Sala 3',
                        dias: 5,
                        color: 'warn',
                        expediente: 'EXP-2024-1291',
                        detalle: 'Comparecencia personal del trabajador y apoderado. Art. 83 Código Procesal Laboral.'
                      },
                      {
                        titulo: 'Presentar liquidación actualizada',
                        juzgado: 'Juzgado Niñez - Luque',
                        dias: 9,
                        color: 'ok',
                        expediente: 'EXP-2023-882',
                        detalle: 'Actualizar planilla de alimentos devengados e intereses conforme Acordada CSJ.'
                      }
                    ].map((item) => (
                      <div
                        key={item.expediente}
                        className="p-4 flex gap-3 items-center hover:bg-[var(--surface-2)]/70 transition"
                      >
                        <div
                          className={`w-2 h-10 rounded-full ${
                            item.color === 'danger'
                              ? 'bg-[#ef4444]'
                              : item.color === 'warn'
                              ? 'bg-[#f59e0b]'
                              : 'bg-[#10b981]'
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-[13px]">{item.titulo}</span>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                item.color === 'danger'
                                  ? 'bg-red-50 text-red-600 border border-red-200'
                                  : item.color === 'warn'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {item.dias} DÍAS
                            </span>
                            <span className="mono text-[10px] text-[var(--text-3)]">{item.expediente}</span>
                          </div>
                          <div className="text-[12px] text-[var(--text-2)] truncate">{item.juzgado}</div>
                        </div>
                        <button
                          onClick={() => setSelectedExpediente(item)}
                          className="text-[12px] px-3 py-1.5 rounded-full bg-[var(--navy)] text-white font-medium hover:bg-black transition cursor-pointer"
                        >
                          Ver
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RECENT ACTIVITY */}
                <div className="bg-[var(--navy)] rounded-[20px] p-5 text-white relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
                  <div>
                    <h3 className="font-semibold text-[14px]">Actividad reciente</h3>
                    <div className="mt-4 space-y-3">
                      {[
                        { t: 'Analizaste Contrato Inquilino.pdf', h: 'hace 12 min', risk: 2 },
                        { t: 'Generaste demanda laboral María G.', h: 'hace 1 h', risk: 0 },
                        { t: 'Calculaste plazo Art. 148 CPC EXP-1184', h: 'hace 3 h', risk: 1 },
                        { t: 'Preguntaste sobre Art. 234 Aguinaldo', h: 'ayer 18:40', risk: 0 }
                      ].map((item, idx) => (
                        <div
                          key={idx}
                          className="flex gap-2.5 bg-white/5 border border-white/10 rounded-xl p-3 items-center"
                        >
                          <div className="w-7 h-7 rounded-lg bg-white/10 grid place-items-center text-[11px]">
                            ◧
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[12px] font-medium leading-tight truncate">{item.t}</div>
                            <div className="text-[11px] text-white/50">
                              {item.h} {item.risk > 0 && `• ${item.risk} riesgos`}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 p-3 rounded-xl bg-[var(--gold)] text-[var(--navy)] text-[12px] font-medium">
                    💡 Tip: Activá modo Research en el Chat para jurisprudencia CSJ 2023-2026 con sumarios oficiales.
                  </div>
                </div>
              </div>

              {/* ACTION 1: CONTACTO TIEMPO REAL CON RELOJ VIVO */}
              <ContactRealtimeSection />

              {/* ACTION 2: CALCULADORA PLAZOS 2026 IN DASHBOARD */}
              <CalculadoraPlazos2026 />

              {/* ACTION 3: FAQ FUNCIONAL */}
              <FAQFuncional
                onOpenChatWithQuery={(query) => {
                  setTab('chat');
                  handleSendMessage(query);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          )}

          {/* ===================== TAB 2: CHAT LEY PY ===================== */}
          {tab === 'chat' && (
            <div className="bg-white rounded-[20px] border border-[var(--border)] shadow-[var(--shadow)] overflow-hidden flex flex-col md:flex-row min-h-[640px]">
              {/* LEFT MATERIAS SIDEBAR */}
              <div className="w-full md:w-[260px] border-b md:border-b-0 md:border-r border-[var(--border)] bg-[var(--surface-2)]/60 p-3 flex md:flex-col gap-2 overflow-auto">
                {MATERIAS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setMateria(item.id)}
                    className={`text-left px-3 py-2.5 rounded-xl border transition text-[13px] flex-1 md:flex-none min-w-[140px] cursor-pointer ${
                      materia === item.id
                        ? 'bg-[var(--navy)] text-white border-[var(--navy)] shadow'
                        : 'bg-white border-[var(--border)] hover:border-[var(--border-2)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{item.id}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                          materia === item.id ? 'bg-white/15' : 'bg-[var(--surface-2)]'
                        }`}
                      >
                        {item.count}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] mt-1 ${
                        materia === item.id ? 'text-white/60' : 'text-[var(--text-2)]'
                      }`}
                    >
                      {item.desc}
                    </div>
                  </button>
                ))}

                <div className="hidden md:block mt-auto pt-3">
                  <div className="p-3 rounded-xl bg-white border border-[var(--border)]">
                    <div className="text-[11px] font-semibold text-slate-800">Fuentes oficiales</div>
                    <div className="text-[11px] text-[var(--text-2)] mt-1 leading-snug">
                      pj.gov.py • Anales Legislación • Gaceta Oficial • SET / DNIT
                    </div>
                  </div>
                </div>
              </div>

              {/* CHAT MESSAGES & INPUT */}
              <div className="flex-1 flex flex-col min-w-0">
                {/* CHAT HEADER */}
                <div className="p-3 border-b border-[var(--border)] flex items-center justify-between gap-2 bg-white">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[var(--navy)] text-white grid place-items-center text-[11px] font-bold">
                      Py
                    </div>
                    <div className="leading-tight">
                      <div className="font-semibold text-[13px]">LexIAParaguay • {materia}</div>
                      <div className="text-[11px] text-[var(--text-2)]">
                        Cita con artículo exacto y chip verificable
                      </div>
                    </div>
                  </div>

                  <div className="flex bg-[var(--surface-2)] p-1 rounded-full border border-[var(--border)]">
                    {(['Fast', 'Pro', 'Research'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                          mode === m
                            ? 'bg-[var(--navy)] text-white shadow'
                            : 'text-[var(--text-2)] hover:text-[var(--text)]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* CHAT THREAD */}
                <div className="flex-1 overflow-auto p-4 space-y-4 bg-[#fcfcfd]">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[86%] md:max-w-[72%] rounded-[18px] px-4 py-3 text-[13.5px] leading-[1.5] ${
                          msg.role === 'user'
                            ? 'bg-[var(--navy)] text-white rounded-br-[6px]'
                            : 'bg-white border border-[var(--border)] shadow-[var(--shadow)] rounded-bl-[6px]'
                        }`}
                      >
                        {msg.role === 'ai' && msg.materia && (
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--gold-2)] text-amber-800 border border-amber-200 font-bold">
                              {msg.materia}
                            </span>
                            {msg.citation?.art && (
                              <span className="text-[10px] text-[var(--text-3)] mono">
                                {msg.citation.art}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="whitespace-pre-line">{msg.text}</div>
                        {msg.citation && (
                          <div className="mt-3 flex flex-wrap gap-2 items-center">
                            <a
                              href={msg.citation.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--navy)] hover:bg-white transition font-medium text-[var(--text)]"
                            >
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                              Ver fuente {msg.citation.label} ↗
                            </a>
                            <span className="inline-flex text-[10px] px-2 py-1 rounded-full bg-[var(--navy)] text-white font-semibold mono">
                              {msg.citation.art}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="rounded-[18px] px-4 py-3 bg-white border border-[var(--border)] shadow-xs rounded-bl-[6px] flex items-center gap-2 text-[12px] text-[var(--text-2)]">
                        <span className="w-2 h-2 rounded-full bg-[var(--navy)] animate-ping" />
                        LexIAParaguay consultando bases jurídicas vigentes...
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* INPUT AREA */}
                <div className="p-3 border-t border-[var(--border)] bg-white">
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <input
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder={`Pregunta sobre ${materia} - ej: ¿Cómo se computa el plazo del Art. 148 CPC?`}
                        className="w-full h-11 pl-4 pr-16 rounded-full border border-[var(--border)] bg-[var(--surface-2)] focus:bg-white focus:border-[var(--navy)] outline-none text-[13px]"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[var(--text-3)] font-medium">
                        {mode}
                      </span>
                    </div>
                    <button
                      onClick={() => handleSendMessage()}
                      disabled={isTyping || !chatInput.trim()}
                      className="h-11 px-5 rounded-full bg-[var(--navy)] text-white text-[13px] font-semibold hover:bg-black transition cursor-pointer disabled:opacity-50"
                    >
                      Enviar
                    </button>
                  </div>

                  {/* QUICK PROMPT CHIPS */}
                  <div className="flex gap-2 mt-2 overflow-auto">
                    {[
                      `Art. 91 preaviso en ${materia}`,
                      'Cómputo días hábiles Art. 148 CPC',
                      'Cálculo aguinaldo proporcional 2026',
                      'Modelo contestación excepciones'
                    ].map((chip) => (
                      <button
                        key={chip}
                        onClick={() => handleSendMessage(chip)}
                        className="whitespace-nowrap text-[11px] px-2.5 py-1 rounded-full bg-white border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--navy)] transition cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== TAB 3: CALCULADORA PLAZOS 2026 DEDICADA ===================== */}
          {tab === 'plazos' && (
            <div className="space-y-6">
              <CalculadoraPlazos2026 />
              <div className="bg-white rounded-[20px] border border-slate-200 p-6 shadow-sm">
                <h4 className="font-bold text-[15px] text-slate-800 mb-2">
                  Reglas Procesales del Cómputo de Plazos en Paraguay (Ley 1183/85 y CPC)
                </h4>
                <div className="grid md:grid-cols-3 gap-4 text-[12.5px] text-slate-600 leading-relaxed">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="font-bold text-slate-900 block mb-1">Art. 148 CPC - Inicio</span>
                    Los plazos empiezan a correr para cada parte a partir del día siguiente hábil al de la notificación de la resolución respectiva.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="font-bold text-slate-900 block mb-1">Art. 149 CPC - Vencimiento</span>
                    Si el día en que debiere vencer un plazo fuere inhábil, el plazo se prorroga automáticamente hasta el primer día hábil siguiente.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="font-bold text-slate-900 block mb-1">Art. 150 CPC - Días Hábiles</span>
                    En los plazos fijados en días se computarán únicamente los días hábiles judiciales, salvo expresa disposición legal en contrario.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== TAB 4: VISOR DOCS ===================== */}
          {tab === 'visor' && (
            <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-4">
              <div className="bg-white rounded-[20px] border border-[var(--border)] shadow-[var(--shadow)] overflow-hidden">
                <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
                  <h3 className="font-semibold text-[14px]">Visor • {uploadedDocName}</h3>
                  <div className="flex gap-2 items-center">
                    <button
                      onClick={() => setShowUpload(!showUpload)}
                      className="text-[11px] px-2.5 py-1 rounded-full border bg-[var(--surface-2)] hover:bg-white transition cursor-pointer"
                    >
                      {showUpload ? 'Ocultar upload' : 'Subir nuevo'}
                    </button>
                    <span className="text-[11px] px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                      3 riesgos • IA Pro
                    </span>
                  </div>
                </div>

                {!showUpload && (
                  <div className="m-4 border-2 border-dashed border-[var(--border)] rounded-[16px] p-8 text-center bg-[var(--surface-2)]/50">
                    <div className="w-12 h-12 mx-auto rounded-xl bg-white border grid place-items-center text-lg">
                      ↑
                    </div>
                    <div className="mt-3 font-semibold text-[14px]">Arrastrá PDF, foto o Word</div>
                    <div className="text-[12px] text-[var(--text-2)] mt-1">
                      Contratos, demandas, resoluciones del Juzgado. Máx 20MB.
                    </div>
                    <label className="inline-block mt-4 px-4 py-2 rounded-full bg-[var(--navy)] text-white text-[13px] font-medium cursor-pointer hover:bg-black transition">
                      Seleccionar archivo
                      <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleFileUpload} className="hidden" />
                    </label>
                  </div>
                )}

                {showUpload && (
                  <div className="p-4 bg-[#f8f7f3]">
                    {analyzingDoc && (
                      <div className="mb-3 p-3 bg-white rounded-xl border border-amber-200 text-amber-800 text-[12px] flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                        LexIAParaguay analizando cláusulas del documento...
                      </div>
                    )}

                    <div className="bg-white rounded-[12px] border border-[#e7e5d8] p-6 shadow-sm max-w-[600px] mx-auto leading-[1.7] text-[13px] text-[#1f1f1f]">
                      <div className="mono text-[10px] text-[var(--text-3)] tracking-widest uppercase">
                        CONTRATO INDIVIDUAL • FOJA 1/3 • PJ-SGT
                      </div>
                      <h4 className="font-bold text-[15px] mt-2">
                        CONTRATO DE TRABAJO A PLAZO INDETERMINADO
                      </h4>
                      <p className="mt-4">
                        Entre <b>Comercial San Cayetano S.A.</b> RUC 80012345-1 y <b>María González</b> CI 4.123.456 se acuerda:
                      </p>
                      <p className="mt-3">
                        <b>PRIMERA - OBJETO:</b> Prestación de servicios como cajera en local de Villa Morra.
                      </p>
                      <p className="mt-3">
                        <span className="bg-[#fef08a] px-1 rounded border border-amber-200">
                          SEGUNDA - SALARIO: Gs. 2.800.000 mensuales, por debajo del mínimo legal vigente (Gs. 2.798.309 - pero con descuentos ilegales).
                        </span>{' '}
                        <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 font-bold">
                          RIESGO ALTO
                        </span>
                      </p>
                      <p className="mt-3">
                        TERCERA - JORNADA: 48 horas semanales.
                      </p>
                      <p className="mt-3">
                        <span className="bg-[#fef08a] px-1 rounded border border-amber-200">
                          CUARTA: El trabajador renuncia anticipadamente a preaviso e indemnización en caso de renuncia voluntaria y acepta pagar Gs. 5.000.000 en concepto de capacitación.
                        </span>{' '}
                        <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-red-100 text-red-700 border border-red-200 font-bold">
                          CLÁUSULA ABUSIVA • NULA Art. 47 CT
                        </span>
                      </p>
                      <p className="mt-3">
                        QUINTA - Confidencialidad por 5 años post contrato.
                      </p>
                      <p className="mt-3">
                        <span className="bg-[#fde68a] px-1 rounded">
                          SEXTA - Vencimiento: Indefinido. Fecha de firma 15/03/2021. Revisión 05/11/2026.
                        </span>
                      </p>
                      <div className="mt-6 pt-4 border-t border-dashed text-[11px] mono text-[var(--text-3)]">
                        FIRMAS • Huellas • Escribano: Abg. L. Giménez Reg. 412 - Asunción
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* SIDE PANEL */}
              <div className="space-y-4">
                <div className="bg-white rounded-[20px] border border-[var(--border)] shadow-[var(--shadow)] p-4">
                  <h4 className="font-semibold text-[13px]">Riesgos detectados • IA Pro</h4>
                  <div className="mt-3 space-y-2.5">
                    {[
                      {
                        lvl: 'alto',
                        t: 'Cláusula de renuncia anticipada',
                        d: 'Art. 47 CT declara irrenunciables derechos laborales. Cláusula nula de pleno derecho.',
                        art: 'Art. 47 Ley 213/93'
                      },
                      {
                        lvl: 'medio',
                        t: 'Salario con descuentos no autorizados',
                        d: 'Descuentos deben autorizarse por escrito y no exceder 30% Art. 236',
                        art: 'Art. 236 CT'
                      },
                      {
                        lvl: 'medio',
                        t: 'Penalidad por capacitación desproporcionada',
                        d: 'Art. 62 inc. j exige proporcionalidad y prueba de gasto real.',
                        art: 'Art. 62 Ley 213/93'
                      }
                    ].map((risk) => (
                      <div
                        key={risk.t}
                        className="p-3 rounded-xl border bg-[var(--surface-2)]/70 border-[var(--border)]"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              risk.lvl === 'alto' ? 'bg-red-500' : 'bg-amber-500'
                            }`}
                          />
                          <span className="font-semibold text-[12px]">{risk.t}</span>
                          <span
                            className={`ml-auto text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase border ${
                              risk.lvl === 'alto'
                                ? 'bg-red-50 text-red-600 border-red-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {risk.lvl}
                          </span>
                        </div>
                        <div className="text-[11.5px] text-[var(--text-2)] mt-1 leading-snug">
                          {risk.d}
                        </div>
                        <div className="mt-2 flex gap-2 items-center">
                          <span className="text-[10px] mono px-1.5 py-0.5 rounded bg-[var(--navy)] text-white">
                            {risk.art}
                          </span>
                          <a
                            href="https://www.pj.gov.py"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] px-1.5 py-0.5 rounded-full bg-white border hover:border-[var(--navy)] transition text-[var(--text-2)]"
                          >
                            Ver fuente pj.gov.py ↗
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-[20px] border border-[var(--border)] shadow-[var(--shadow)] p-4">
                  <h4 className="font-semibold text-[13px]">Extraído automático</h4>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
                      <div className="text-[10px] text-[var(--text-3)] uppercase tracking-widest">
                        Fecha clave
                      </div>
                      <div className="font-bold text-[13px] mt-1">05/11/2026</div>
                      <div className="text-[11px] text-[var(--text-2)]">Revisión contrato</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
                      <div className="text-[10px] text-[var(--text-3)] uppercase tracking-widest">
                        Vigencia
                      </div>
                      <div className="font-bold text-[13px] mt-1">Indeterminado</div>
                      <div className="text-[11px] text-[var(--text-2)]">Desde 15/03/2021</div>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="text-[11px] font-semibold">Preguntas sugeridas</div>
                    <div className="mt-2 space-y-1.5">
                      {[
                        '¿Esta cláusula de capacitación es ejecutable ante Juzgado Laboral 1er Turno?',
                        'Calcula liquidación si renuncia hoy con 3 años 8 meses',
                        'Redacta carta de objeción a cláusula abusiva'
                      ].map((promptText) => (
                        <button
                          key={promptText}
                          onClick={() => {
                            setTab('chat');
                            setMateria('Laboral');
                            handleSendMessage(promptText);
                          }}
                          className="w-full text-left text-[11.5px] px-3 py-2 rounded-xl bg-white border border-[var(--border)] hover:border-[var(--navy)] transition cursor-pointer"
                        >
                          ↳ {promptText}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== TAB 5: REDACTOR ===================== */}
          {tab === 'redactor' && (
            <div className="grid lg:grid-cols-[0.95fr_1.15fr] gap-4">
              {/* FORM */}
              <div className="bg-white rounded-[20px] border border-[var(--border)] shadow-[var(--shadow)] p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[15px] tracking-tight">Redactor • Demanda Laboral</h3>
                  <span className="text-[10px] px-2 py-1 rounded-full bg-[var(--gold-2)] border border-amber-200 text-amber-800 font-semibold">
                    Formato Poder Judicial PY
                  </span>
                </div>

                <div className="mt-4 grid gap-3.5">
                  {[
                    { k: 'actor', label: 'Actor / Trabajador', ph: 'Nombre completo' },
                    { k: 'demandado', label: 'Demandado / Empleador', ph: 'Razón social' },
                    { k: 'domicilio', label: 'Domicilio procesal', ph: 'Calle, ciudad' },
                    { k: 'juzgado', label: 'Juzgado competente', ph: 'Ej: Juzgado Laboral 2do Turno' }
                  ].map((field) => (
                    <label key={field.k} className="block">
                      <span className="text-[11px] font-semibold text-[var(--text-2)] uppercase tracking-wide">
                        {field.label}
                      </span>
                      <input
                        value={(caseData as any)[field.k]}
                        onChange={(e) => setCaseData({ ...caseData, [field.k]: e.target.value })}
                        placeholder={field.ph}
                        className="mt-1 w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] focus:bg-white focus:border-[var(--navy)] outline-none text-[13px]"
                      />
                    </label>
                  ))}

                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="text-[11px] font-semibold text-[var(--text-2)] uppercase tracking-wide">
                        Ingreso
                      </span>
                      <input
                        type="date"
                        value={caseData.ingreso}
                        onChange={(e) => setCaseData({ ...caseData, ingreso: e.target.value })}
                        className="mt-1 w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[13px]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-semibold text-[var(--text-2)] uppercase tracking-wide">
                        Egreso
                      </span>
                      <input
                        type="date"
                        value={caseData.egreso}
                        onChange={(e) => setCaseData({ ...caseData, egreso: e.target.value })}
                        className="mt-1 w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[13px]"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-[11px] font-semibold text-[var(--text-2)] uppercase tracking-wide">
                      Último salario (Gs.)
                    </span>
                    <input
                      inputMode="numeric"
                      value={caseData.salario}
                      onChange={(e) =>
                        setCaseData({ ...caseData, salario: e.target.value.replace(/\D/g, '') })
                      }
                      className="mt-1 w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[13px] mono"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[11px] font-semibold text-[var(--text-2)] uppercase tracking-wide">
                      Hechos / Motivo despido
                    </span>
                    <textarea
                      value={caseData.motivo}
                      onChange={(e) => setCaseData({ ...caseData, motivo: e.target.value })}
                      rows={4}
                      className="mt-1 w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] focus:bg-white focus:border-[var(--navy)] outline-none text-[13px] leading-snug resize-none"
                    />
                  </label>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      onClick={handleCopyDemand}
                      className="flex-1 h-11 rounded-full bg-[var(--navy)] text-white text-[13px] font-semibold hover:bg-black transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {copyFeedback ? '✓ Copiado al portapapeles' : 'Generar Escrito →'}
                    </button>
                    <button
                      onClick={() => {
                        setTab('chat');
                        setMateria('Laboral');
                        handleSendMessage(
                          `Caso de demanda laboral para ${caseData.actor} contra ${caseData.demandado}. Salario ${formatGs(
                            Number(caseData.salario || 0)
                          )}. Hechos: ${caseData.motivo}. ¿Cuáles son los rubros indemnizatorios y jurisprudencia CSJ aplicable?`
                        );
                      }}
                      className="h-11 px-4 rounded-full border border-[var(--border)] bg-white text-[13px] font-medium hover:border-[var(--navy)] transition cursor-pointer"
                    >
                      Chat con este caso
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="h-11 px-4 rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[13px] font-medium hover:bg-white transition cursor-pointer"
                    >
                      🖨 Imprimir
                    </button>
                  </div>
                </div>
              </div>

              {/* PREVIEW */}
              <div className="bg-[#fcfbf7] rounded-[20px] border border-[#e7e0c8] shadow-[var(--shadow)] overflow-hidden">
                <div className="p-4 border-b border-[#e7e0c8] bg-white/70 flex items-center justify-between">
                  <span className="mono text-[11px]">PREVIEW • PODER JUDICIAL • EXPEDIENTE DIGITAL</span>
                  <span className="text-[11px] px-2 py-1 rounded-full bg-[var(--navy)] text-white">
                    A4 • 1 copia
                  </span>
                </div>

                <div className="p-6 md:p-8 overflow-auto max-h-[720px]">
                  <div className="bg-white rounded-[8px] border border-[#e7e0c8] p-7 md:p-8 shadow-sm text-[12.5px] leading-[1.65] text-[#111827]">
                    <div className="text-center border-b pb-4 mb-4">
                      <div className="font-bold text-[13px]">ABG. JUAN PEREZ - MAT. CSJ: 12345</div>
                      <div className="text-[11px] text-[var(--text-2)]">
                        Domicilio Procesal: {caseData.domicilio || 'Azara 123, Asunción'} - Tel: 0981-xxx-xxx - Email: jperez@lexiaparaguay.com.py
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <b>SEÑOR JUEZ EN LO LABORAL:</b>
                        <br />
                        {caseData.juzgado || 'JUZGADO LABORAL DE TURNO DE LA CAPITAL'}
                      </div>

                      <div>
                        <b>OBJETO:</b> PROMOVER DEMANDA LABORAL POR COBRO DE GUARANÍES EN CONCEPTO DE INDEMNIZACIÓN POR DESPIDO INJUSTIFICADO, PREAVISO OMITIDO, AGUINALDO PROPORCIONAL Y OTROS RUBROS.-
                      </div>

                      <div>
                        <b>ACTOR:</b> {caseData.actor || '...'} CI Nº ... con domicilio real en ...
                        <br />
                        <b>DEMANDADO:</b> {caseData.demandado || '...'} RUC ... con domicilio en ...
                      </div>

                      <div>
                        <b>HECHOS:</b>
                        <br />
                        Que en fecha {caseData.ingreso} ingresé a prestar servicios bajo dependencia del demandado en carácter de dependiente percibiendo como última remuneración la suma de {formatGs(Number(caseData.salario || 0))}. Que en fecha {caseData.egreso} fui despedido sin causa justificada. {caseData.motivo}
                        <br />
                        <br />
                        La relación laboral se encuentra acreditada con contrato de fecha {caseData.ingreso}, recibos y testigos que se ofrecerán oportunamente.
                      </div>

                      <div>
                        <b>DERECHO:</b> Fundo la presente en los Arts. 91, 96, 97, 234 del Código Laboral Ley 213/93 y modificatorias Ley 5804/17; Art. 276 C.P.C.; jurisprudencia de la Excma. CSJ Sala Laboral Ac. y Sent. 345/2023.-
                        <br />
                        <span className="mono text-[10px] bg-[#fef3c7] px-1.5 py-0.5 rounded border border-amber-200 inline-block mt-1">
                          Según Art. 91 Código Laboral Ley 213/93 • Ver fuente pj.gov.py
                        </span>
                      </div>

                      <div>
                        <b>PETITORIO:</b>
                        <br />
                        1) TENER por promovida demanda laboral;
                        <br />
                        2) LIBRAR oficio y correr traslado en debida forma;
                        <br />
                        3) OPORTUNAMENTE dictar SD condenando al pago de Gs.{' '}
                        {(Number(caseData.salario || 0) * 4).toLocaleString('es-PY')} aprox. en concepto de indemnización, preaviso, aguinaldo, vacaciones causadas y devengadas;
                        <br />
                        4) IMPONER costas al perdidoso;
                        <br />
                        5) TENER presente domicilio y personería invocada.
                      </div>

                      <div className="pt-8 text-right">
                        <div className="inline-block text-center">
                          <div className="w-40 h-px bg-black/70 mx-auto mb-2" />
                          <div className="font-bold">ABG. JUAN PEREZ</div>
                          <div className="text-[10px]">MAT. 12345 CSJ</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 text-[11px] text-[var(--text-3)] text-center">
                    Formato ajustado a Acordada 1503/2021 - Presentación digital SGT. No incluye firma digital.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== TAB 6: BIBLIOTECA & CALCULADORA ===================== */}
          {tab === 'biblio' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                {[
                  { id: 'codigos', label: 'Códigos Offline' },
                  { id: 'calc', label: 'Calculadora Liquidación Gs.' }
                ].map((subTab) => (
                  <button
                    key={subTab.id}
                    onClick={() => setBiblioTab(subTab.id as any)}
                    className={`px-4 py-2 rounded-full text-[13px] font-medium border cursor-pointer ${
                      biblioTab === subTab.id
                        ? 'bg-[var(--navy)] text-white border-[var(--navy)]'
                        : 'bg-white text-[var(--text-2)] border-[var(--border)]'
                    }`}
                  >
                    {subTab.label}
                  </button>
                ))}
              </div>

              {/* SUBTAB 1: CODIGOS OFFLINE */}
              {biblioTab === 'codigos' && (
                <div className="grid md:grid-cols-3 gap-4">
                  {CODIGOS_PARAGUAY.map((code) => {
                    const searchTerm = searchTerms[code.id] || '';
                    const matchingArts = searchTerm
                      ? code.articulosClave.filter(
                          (a) =>
                            a.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            a.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            a.contenido.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                      : code.articulosClave;

                    return (
                      <div
                        key={code.ley}
                        className="bg-white rounded-[18px] border border-[var(--border)] p-4 shadow-[var(--shadow)] hover:shadow-[var(--shadow-lg)] transition flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-start justify-between">
                            <span className="mono text-[11px] px-2 py-1 rounded-full bg-[var(--navy)] text-white">
                              {code.ley}
                            </span>
                            <span className="text-[10px] px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Offline • {code.actualizado}
                            </span>
                          </div>
                          <h4 className="font-semibold text-[14px] mt-3 leading-tight">{code.nombre}</h4>
                          <div className="text-[12px] text-[var(--text-2)] mt-1">
                            {code.arts} artículos • Búsqueda por artículo
                          </div>
                        </div>

                        <div className="mt-3 flex gap-2">
                          <input
                            value={searchTerm}
                            onChange={(e) =>
                              setSearchTerms({ ...searchTerms, [code.id]: e.target.value })
                            }
                            placeholder={`Buscar Art. en ${code.ley}...`}
                            className="flex-1 h-8 px-3 rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[12px] outline-none focus:bg-white"
                          />
                          <button
                            onClick={() => setSelectedLawModal(code)}
                            className="h-8 px-3 rounded-full bg-[var(--surface-2)] border text-[12px] font-medium hover:bg-white transition cursor-pointer"
                          >
                            Abrir
                          </button>
                        </div>

                        {searchTerm && matchingArts.length > 0 && (
                          <div className="mt-2.5 p-2 bg-[var(--surface-2)] rounded-lg text-[11px] border border-[var(--border)]">
                            <span className="font-bold">{matchingArts[0].numero}: </span>
                            <span className="line-clamp-2">{matchingArts[0].contenido}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SUBTAB 2: CALCULADORA LABORAL */}
              {biblioTab === 'calc' && (
                <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-4">
                  <div className="bg-white rounded-[20px] border border-[var(--border)] p-5 shadow-[var(--shadow)]">
                    <h3 className="font-bold text-[15px]">Calculadora Liquidación Laboral • PY</h3>
                    <p className="text-[12px] text-[var(--text-2)] mt-1">
                      Base legal: Art. 91, 97, 234 CT. Montos en Guaraníes. Informativo.
                    </p>

                    <div className="mt-5 grid gap-4">
                      <label className="block">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-2)]">
                          Último salario (Gs.)
                        </span>
                        <input
                          type="number"
                          value={calcData.salario}
                          onChange={(e) => setCalcData({ ...calcData, salario: Number(e.target.value) })}
                          className="mt-1 w-full h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] focus:bg-white outline-none mono text-[14px] font-medium"
                        />
                      </label>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="block">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-2)]">
                            Años
                          </span>
                          <input
                            type="number"
                            value={calcData.anos}
                            onChange={(e) => setCalcData({ ...calcData, anos: Number(e.target.value) })}
                            className="mt-1 w-full h-11 px-3 rounded-xl border bg-[var(--surface-2)] px-3 text-[14px]"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-2)]">
                            Meses restantes
                          </span>
                          <input
                            type="number"
                            value={calcData.meses}
                            onChange={(e) => setCalcData({ ...calcData, meses: Number(e.target.value) })}
                            className="mt-1 w-full h-11 px-3 rounded-xl border bg-[var(--surface-2)] px-3 text-[14px]"
                          />
                        </label>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => setCalcData({ ...calcData, causa: 'sin' })}
                          className={`flex-1 h-10 rounded-full border text-[13px] font-medium cursor-pointer ${
                            calcData.causa === 'sin'
                              ? 'bg-[var(--navy)] text-white border-[var(--navy)]'
                              : 'bg-white'
                          }`}
                        >
                          Sin causa
                        </button>
                        <button
                          onClick={() => setCalcData({ ...calcData, causa: 'con' })}
                          className={`flex-1 h-10 rounded-full border text-[13px] font-medium cursor-pointer ${
                            calcData.causa === 'con'
                              ? 'bg-[var(--navy)] text-white border-[var(--navy)]'
                              : 'bg-white'
                          }`}
                        >
                          Con causa
                        </button>
                      </div>

                      <label className="flex items-center gap-2 text-[13px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={calcData.preavisoPagado}
                          onChange={(e) =>
                            setCalcData({ ...calcData, preavisoPagado: e.target.checked })
                          }
                          className="w-4 h-4 rounded"
                        />
                        Preaviso ya pagado / otorgado
                      </label>

                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] leading-snug text-amber-800">
                        ⚠️ Esta calculadora es referencial. Verificá con Art. 91, 97, 234 Ley 213/93 y jurisprudencia CSJ. No incluye horas extras ni multas.
                      </div>
                    </div>
                  </div>

                  {/* RESULT PREVIEW */}
                  <div className="bg-[var(--navy)] rounded-[20px] p-5 text-white relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute w-64 h-64 bg-white/5 rounded-full -right-20 -top-20 blur-2xl pointer-events-none" />
                    <div>
                      <h4 className="font-semibold text-[14px]">Resultado estimado</h4>
                      <div className="mt-4 grid gap-2.5">
                        {[
                          {
                            label: `Preaviso ${calcResults.preavisoDias} días`,
                            value: calcResults.preavisoMonto,
                            note: calcData.preavisoPagado ? 'Pagado' : 'Art. 91 CT'
                          },
                          {
                            label: 'Indemnización antigüedad',
                            value: calcResults.indemn,
                            note: `${calcData.anos}a ${calcData.meses}m • Art. 97`
                          },
                          {
                            label: 'Aguinaldo proporcional',
                            value: calcResults.aguinaldo,
                            note: 'Art. 234 CT'
                          },
                          {
                            label: 'Vacaciones proporcionales',
                            value: calcResults.vacaciones,
                            note: 'Art. 221 CT'
                          }
                        ].map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10"
                          >
                            <div>
                              <div className="text-[12px] font-medium">{item.label}</div>
                              <div className="text-[10px] text-white/50">{item.note}</div>
                            </div>
                            <div className="mono font-bold text-[13px]">{formatGs(item.value)}</div>
                          </div>
                        ))}

                        <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--gold)] text-[var(--navy)]">
                          <div className="font-bold text-[13px]">Total estimado a cobrar</div>
                          <div className="mono font-black text-[16px]">{formatGs(calcResults.total)}</div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleApplyCalcToRedactor}
                      className="mt-4 w-full h-11 rounded-full bg-white text-[var(--navy)] font-semibold text-[13px] hover:bg-slate-100 transition cursor-pointer"
                    >
                      Generar liquidación para expediente →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* MODAL: EXPEDIENTE DETAILS */}
      {selectedExpediente && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] max-w-md w-full p-6 shadow-xl border border-[var(--border)]">
            <div className="flex justify-between items-start">
              <div>
                <span className="mono text-[11px] px-2 py-0.5 rounded-full bg-[var(--navy)] text-white">
                  {selectedExpediente.expediente}
                </span>
                <h3 className="font-bold text-[16px] mt-2">{selectedExpediente.titulo}</h3>
                <p className="text-[12px] text-[var(--text-2)]">{selectedExpediente.juzgado}</p>
              </div>
              <button
                onClick={() => setSelectedExpediente(null)}
                className="w-7 h-7 rounded-full bg-[var(--surface-2)] grid place-items-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-[var(--surface-2)] text-[12.5px] leading-relaxed">
              <div className="font-semibold text-[12px] text-[var(--navy)] mb-1">Detalle del plazo:</div>
              {selectedExpediente.detalle}
            </div>

            <div className="mt-5 flex gap-2 justify-end">
              <button
                onClick={() => {
                  setSelectedExpediente(null);
                  setTab('redactor');
                  setCaseData((prev) => ({
                    ...prev,
                    juzgado: selectedExpediente.juzgado,
                    motivo: `Relacionado al expediente ${selectedExpediente.expediente}. ${selectedExpediente.titulo}.`
                  }));
                }}
                className="px-4 py-2 rounded-full bg-[var(--navy)] text-white text-[12px] font-semibold cursor-pointer"
              >
                Redactar escrito para este caso
              </button>
              <button
                onClick={() => setSelectedExpediente(null)}
                className="px-4 py-2 rounded-full border border-[var(--border)] text-[12px] font-medium cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: LEYES Y ARTICULOS OFFLINE */}
      {selectedLawModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] max-w-2xl w-full p-6 shadow-xl border border-[var(--border)] max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-start border-b border-[var(--border)] pb-3">
              <div>
                <span className="mono text-[11px] px-2 py-0.5 rounded-full bg-[var(--navy)] text-white">
                  {selectedLawModal.ley}
                </span>
                <h3 className="font-bold text-[17px] mt-1">{selectedLawModal.nombre}</h3>
                <p className="text-[12px] text-[var(--text-2)]">{selectedLawModal.descripcion}</p>
              </div>
              <button
                onClick={() => setSelectedLawModal(null)}
                className="w-7 h-7 rounded-full bg-[var(--surface-2)] grid place-items-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-auto py-4 space-y-3">
              <div className="text-[12px] font-semibold text-[var(--text-2)] uppercase tracking-wide">
                Artículos clave indexados para consulta offline
              </div>
              {selectedLawModal.articulosClave.map((art) => (
                <div
                  key={art.numero}
                  className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/60"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-[13px] text-[var(--navy)]">{art.numero}</span>
                    <span className="text-[11px] font-medium text-[var(--text-2)]">{art.titulo}</span>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[#1f1f1f]">{art.contenido}</p>
                  <div className="mt-2 flex justify-end">
                    <button
                      onClick={() => {
                        setSelectedLawModal(null);
                        setTab('chat');
                        setMateria(selectedLawModal.categoria);
                        handleSendMessage(
                          `¿Cómo se interpreta el ${art.numero} (${art.titulo}) de la ${selectedLawModal.ley} en la jurisprudencia de los tribunales paraguayos?`
                        );
                      }}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-[var(--border)] hover:border-[var(--navy)] text-[var(--navy)] font-semibold transition cursor-pointer"
                    >
                      Consultar en Chat Ley Py →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[var(--border)] pt-3 flex justify-between items-center text-[11px] text-[var(--text-3)]">
              <span>Fuente: Poder Judicial de la República del Paraguay (pj.gov.py)</span>
              <button
                onClick={() => setSelectedLawModal(null)}
                className="px-4 py-1.5 rounded-full bg-[var(--navy)] text-white text-[12px] font-semibold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACTION 4: FOOTER CON DATOS DE CONTACTO + RELOJ OFICIAL PARAGUAY + WHATSAPP */}
      <FooterContactoReloj />
    </div>
  );
}
