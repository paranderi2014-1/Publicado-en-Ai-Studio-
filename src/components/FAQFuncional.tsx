import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  categoria: string;
}

const DEFAULT_FAQS: FAQItem[] = [
  {
    id: 'faq-1',
    question: '¿Cómo agendar una consulta jurídica?',
    answer:
      'Podés agendarla directamente a través de nuestro formulario de "Contacto Tiempo Real" en esta plataforma o enviando un mensaje directo a nuestro WhatsApp oficial +595 983 649 896. Nuestro equipo de abogados y el sistema LexIAParaguay te asignan turno prioritario con confirmación en menos de 15 minutos.',
    categoria: 'Atención',
  },
  {
    id: 'faq-2',
    question: '¿Atienden urgencias penales y niñez?',
    answer:
      'Sí. Contamos con guardia profesional para medidas cautelares penales, audiencias de imposición de medidas (Art. 242 CPP), hábeas corpus, medidas de protección contra la violencia doméstica (Ley 1600/00) y medidas de urgencia en el fuero de la Niñez y la Adolescencia (Ley 1680/01) las 24 horas.',
    categoria: 'Urgencias',
  },
  {
    id: 'faq-3',
    question: '¿Qué incluye LexIAParaguay PRO?',
    answer:
      'LexIAParaguay PRO incluye acceso ilimitado al Chat Jurídico Inteligente entrenado con las leyes y jurisprudencia de la CSJ paraguaya, auditoría automática de contratos con detección de cláusulas nulas y abusivas, redactor forense con formato oficial del Poder Judicial y calculadora avanzada de liquidaciones en Guaraníes.',
    categoria: 'Servicios',
  },
  {
    id: 'faq-4',
    question: '¿Cómo funciona el cálculo de plazos?',
    answer:
      'Se basa estrictamente en los Artículos 148, 149 y 150 del Código Procesal Civil Paraguayo. El cómputo inicia el día siguiente hábil a la notificación, excluyendo fines de semana y la lista oficial de feriados y asuetos judiciales del año 2026 fijados por la Corte Suprema de Justicia, con hora límite de cargo digital a las 18:00 hs.',
    categoria: 'Técnico',
  },
  {
    id: 'faq-5',
    question: '¿Mis datos están protegidos?',
    answer:
      'Absolutamente. La información ingresada, los expedientes y los borradores generados se tratan bajo estricto secreto profesional del abogado (Art. 97 del Código de Ética Judicial y leyes concordantes). No compartimos datos con terceros y la comunicación está cifrada de extremo a extremo.',
    categoria: 'Seguridad',
  },
  {
    id: 'faq-6',
    question: '¿Puedo exportar mis expedientes?',
    answer:
      'Sí, podés descargar los escritos judiciales generados en formato editable, imprimir directamente en tamaño estándar A4 según las acordadas del Expediente Judicial Electrónico del Poder Judicial (SGT), o copiar el texto completo al portapapeles con un solo clic.',
    categoria: 'Herramientas',
  },
];

interface FAQFuncionalProps {
  onOpenChatWithQuery?: (query: string) => void;
}

export const FAQFuncional: React.FC<FAQFuncionalProps> = ({ onOpenChatWithQuery }) => {
  const [faqs, setFaqs] = useState<FAQItem[]>(() => {
    // Check localStorage for admin custom FAQs
    try {
      const stored = localStorage.getItem('lexia_custom_faqs');
      if (stored) {
        return [...DEFAULT_FAQS, ...JSON.parse(stored)];
      }
    } catch {
      // fallback
    }
    return DEFAULT_FAQS;
  });

  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>('faq-1');

  // Track views count in localStorage
  const [views, setViews] = useState<Record<string, number>>(() => {
    try {
      const v = localStorage.getItem('lexia_faq_views');
      return v ? JSON.parse(v) : {};
    } catch {
      return {};
    }
  });

  // Admin modal state for adding new FAQs from JSON
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminJsonInput, setAdminJsonInput] = useState('');
  const [adminError, setAdminError] = useState('');

  const handleToggle = (id: string) => {
    if (openId === id) {
      setOpenId(null);
    } else {
      setOpenId(id);
      // increment view count
      const updatedViews = { ...views, [id]: (views[id] || 0) + 1 };
      setViews(updatedViews);
      try {
        localStorage.setItem('lexia_faq_views', JSON.stringify(updatedViews));
      } catch {}
    }
  };

  const filteredFaqs = faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase()) ||
      f.categoria.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddFaqFromJson = () => {
    try {
      const parsed = JSON.parse(adminJsonInput);
      const itemsToAdd: FAQItem[] = Array.isArray(parsed) ? parsed : [parsed];

      // Validate structure
      for (const item of itemsToAdd) {
        if (!item.question || !item.answer) {
          throw new Error('Cada item debe contener al menos "question" y "answer"');
        }
        item.id = item.id || `custom-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
        item.categoria = item.categoria || 'General';
      }

      const updated = [...faqs, ...itemsToAdd];
      setFaqs(updated);
      localStorage.setItem('lexia_custom_faqs', JSON.stringify(itemsToAdd));
      setShowAdminModal(false);
      setAdminJsonInput('');
      setAdminError('');
    } catch (err: any) {
      setAdminError(`Error en el formato JSON: ${err.message}`);
    }
  };

  return (
    <section className="bg-white rounded-[24px] border border-slate-200 p-6 md:p-8 shadow-[var(--shadow)] transition-all">
      {/* Title & Real-time live search bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
              RESPUESTAS FRECUENTES
            </span>
          </div>
          <h2 className="text-[22px] md:text-[26px] font-bold tracking-tight text-slate-900 mt-1">
            FAQ FUNCIONAL
          </h2>
          <p className="text-[13px] text-slate-500">
            Dudas recurrentes sobre atención, plazos procesales, fueros y confidencialidad.
          </p>
        </div>

        {/* Real-time search filter */}
        <div className="w-full md:w-80 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar pregunta o tema en tiempo real..."
            className="w-full h-11 pl-10 pr-4 rounded-full border border-slate-300 bg-slate-50 text-[13px] text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition"
          />
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
            🔍
          </span>
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Accordion List with Motion */}
      <div className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-[13.5px]">
            No se encontraron preguntas que coincidan con "<span className="text-slate-700 font-semibold">{search}</span>".
          </div>
        ) : (
          filteredFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            const viewCount = views[faq.id] || 0;

            return (
              <div
                key={faq.id}
                className="border border-slate-200 hover:border-blue-500/80 rounded-2xl transition overflow-hidden bg-white shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => handleToggle(faq.id)}
                  className="w-full text-left p-4 md:px-5 flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[14px] md:text-[15px] text-slate-800">
                      {faq.question}
                    </span>
                    {viewCount > 2 && (
                      <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                        🔥 {viewCount} vistas
                      </span>
                    )}
                  </div>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-transform duration-200 ${
                      isOpen ? 'bg-blue-600 text-white rotate-180' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isOpen ? '−' : '+'}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-1 text-[13.5px] leading-relaxed text-slate-600 border-t border-slate-100 bg-slate-50/50">
                        {faq.answer}
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                          <span>Categoría: {faq.categoria}</span>
                          <button
                            onClick={() => onOpenChatWithQuery && onOpenChatWithQuery(faq.question)}
                            className="text-blue-600 hover:underline font-semibold cursor-pointer"
                          >
                            Profundizar en Chat Ley Py →
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>

      {/* Footer bar with direct chat CTA and Admin FAQ addition */}
      <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          onClick={() => {
            if (onOpenChatWithQuery) {
              onOpenChatWithQuery('Hola LexIAParaguay, tengo una duda legal que no encontré en las preguntas frecuentes.');
            }
          }}
          className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[13px] transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
        >
          <span>¿No encontraste tu duda? Chatea con LexIA</span>
          <span>→</span>
        </button>

        <button
          onClick={() => setShowAdminModal(true)}
          className="text-[12px] text-slate-400 hover:text-slate-700 underline cursor-pointer"
        >
          ⚙ Administrar / Agregar FAQs (JSON)
        </button>
      </div>

      {/* Admin JSON Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-300">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-slate-900 text-[16px]">Agregar FAQs desde JSON</h3>
              <button
                onClick={() => setShowAdminModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 grid place-items-center font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-[12px] text-slate-500 mb-2">
              Ingresá un objeto JSON o array de FAQs con <code>question</code> y <code>answer</code>:
            </p>
            <textarea
              rows={6}
              value={adminJsonInput}
              onChange={(e) => setAdminJsonInput(e.target.value)}
              placeholder={`[
  {
    "question": "¿Tienen sede en Ciudad del Este?",
    "answer": "Sí, atendemos casos en Alto Paraná y coordinamos por medios telemáticos.",
    "categoria": "Sedes"
  }
]`}
              className="w-full p-3 font-mono text-[12px] rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {adminError && (
              <div className="text-red-500 text-[11px] mt-1 font-semibold">{adminError}</div>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setShowAdminModal(false)}
                className="px-4 py-2 rounded-full border border-slate-300 text-slate-600 text-[12px] font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddFaqFromJson}
                className="px-5 py-2 rounded-full bg-blue-600 text-white text-[12px] font-semibold"
              >
                Guardar FAQs
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
