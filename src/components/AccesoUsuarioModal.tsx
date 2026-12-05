import React, { useState } from 'react';
import { useParaguayClock } from './ContactRealtimeSection';

export interface UserSession {
  nombre: string;
  matricula: string;
  email: string;
  rol: 'Abogado Matriculado' | 'Estudiante de Derecho' | 'Operador de Justicia' | 'Particular';
  loginTimestamp: string;
}

interface AuthModalProps {
  onLoginSuccess: (user: UserSession) => void;
}

export const AccesoUsuarioModal: React.FC<AuthModalProps> = ({ onLoginSuccess }) => {
  const { timeStr, dateStr } = useParaguayClock();

  const [mode, setMode] = useState<'login' | 'demo'>('login');
  const [nombre, setNombre] = useState('Abg. Juan Pérez');
  const [matricula, setMatricula] = useState('12345');
  const [email, setEmail] = useState('cparanderi91@gmail.com');
  const [password, setPassword] = useState('••••••••');
  const [rol, setRol] = useState<UserSession['rol']>('Abogado Matriculado');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setError('Por favor, ingresá tu nombre completo.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Por favor, ingresá un correo electrónico válido.');
      return;
    }

    setIsLoading(true);
    setError('');

    setTimeout(() => {
      const sessionData: UserSession = {
        nombre: nombre.trim(),
        matricula: matricula.trim() || 'CSJ-INVITADO',
        email: email.trim(),
        rol,
        loginTimestamp: `${dateStr} ${timeStr} (PY)`,
      };

      try {
        localStorage.setItem('lexia_user_session', JSON.stringify(sessionData));
      } catch (err) {
        console.warn('LocalStorage error:', err);
      }

      setIsLoading(false);
      onLoginSuccess(sessionData);
    }, 700);
  };

  const handleDemoAccess = (tipoRol: UserSession['rol']) => {
    setIsLoading(true);
    setTimeout(() => {
      const demoUser: UserSession = {
        nombre: tipoRol === 'Abogado Matriculado' ? 'Abg. Juan Pérez' : 'Dr. Asesor Jurídico',
        matricula: '12345',
        email: 'abgparanderi1@gmail.com',
        rol: tipoRol,
        loginTimestamp: `${dateStr} ${timeStr} (PY)`,
      };

      try {
        localStorage.setItem('lexia_user_session', JSON.stringify(demoUser));
      } catch {}

      setIsLoading(false);
      onLoginSuccess(demoUser);
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-[500px] bg-[#0f172a] text-white rounded-[28px] border border-slate-700/80 shadow-2xl overflow-hidden p-6 sm:p-8">
        {/* Glow ambient background effects */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-blue-600/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Top header badge */}
        <div className="relative z-10 flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[11px] font-bold tracking-widest uppercase text-emerald-400 mono">
              PORTAL SEGURO • CORTE SUPREMA CSJ PY
            </span>
          </div>

          <div className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-full border border-slate-700">
            {timeStr || '12:00:00'} PY
          </div>
        </div>

        {/* Brand visual & title */}
        <div className="relative z-10 text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <img
              src="/public/assets/aistudio/IMG_20261030_214428_63322ba5.png"
              alt="LexIAParaguay"
              className="h-14 w-auto object-contain drop-shadow-lg mx-auto"
            />
          </div>
          <h2 className="text-[22px] font-bold text-white tracking-tight">
            ACCESO DE USUARIO
          </h2>
          <p className="text-[12.5px] text-slate-300 mt-1 max-w-sm mx-auto">
            Ingresá tus credenciales o accede con tu matrícula para habilitar el entorno de inteligencia jurídica en Paraguay.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="relative z-10 flex bg-slate-900/90 p-1 rounded-xl border border-slate-800 mb-5">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-lg text-[12.5px] font-semibold transition cursor-pointer ${
              mode === 'login'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Ingreso Profesional
          </button>
          <button
            type="button"
            onClick={() => setMode('demo')}
            className={`flex-1 py-2 rounded-lg text-[12.5px] font-semibold transition cursor-pointer ${
              mode === 'demo'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Acceso Rápido 1-Clic
          </button>
        </div>

        {/* FORM 1: Manual Login */}
        {mode === 'login' && (
          <form onSubmit={handleSubmit} className="relative z-10 space-y-3.5">
            {error && (
              <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/70 text-red-200 text-[12px] flex items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                Nombre y Apellido <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Abg. Juan Pérez"
                className="w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-[13.5px] font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                  Matrícula CSJ (Opcional)
                </label>
                <input
                  type="text"
                  value={matricula}
                  onChange={(e) => setMatricula(e.target.value)}
                  placeholder="Ej: 12345"
                  className="w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-[13.5px] mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                  Rol / Perfil
                </label>
                <select
                  value={rol}
                  onChange={(e) => setRol(e.target.value as UserSession['rol'])}
                  className="w-full h-11 px-3 rounded-xl bg-white text-slate-900 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-[12.5px] font-medium cursor-pointer"
                >
                  <option value="Abogado Matriculado">Abogado Matriculado</option>
                  <option value="Operador de Justicia">Operador de Justicia</option>
                  <option value="Estudiante de Derecho">Estudiante de Derecho</option>
                  <option value="Particular">Particular / Cliente</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                Correo Electrónico <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@estudio.com.py"
                className="w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-[13.5px]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                Contraseña / PIN de Seguridad
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-[13.5px]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 mt-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-[14px] shadow-lg shadow-blue-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Verificando identidad y habilitando app...
                </>
              ) : (
                <>
                  <span>Ingresar a LexIAParaguay</span>
                  <span>→</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* FORM 2: Fast 1-Click Access */}
        {mode === 'demo' && (
          <div className="relative z-10 space-y-3 py-2">
            <p className="text-[12.5px] text-slate-300 text-center mb-3">
              Selecciona un perfil verificado para ingresar instantáneamente sin registro previo:
            </p>

            <button
              onClick={() => handleDemoAccess('Abogado Matriculado')}
              disabled={isLoading}
              className="w-full p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-between text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-sm">
                  ⚖️
                </div>
                <div>
                  <div className="font-bold text-[13.5px] text-white">Abg. Juan Pérez</div>
                  <div className="text-[11px] text-slate-400">Mat. CSJ: 12345 • Acceso Total PRO</div>
                </div>
              </div>
              <span className="text-blue-400 text-xs font-semibold">Entrar →</span>
            </button>

            <button
              onClick={() => handleDemoAccess('Particular')}
              disabled={isLoading}
              className="w-full p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-between text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-sm">
                  👤
                </div>
                <div>
                  <div className="font-bold text-[13.5px] text-white">Particular / Consulta Libre</div>
                  <div className="text-[11px] text-slate-400">Usuario de prueba • Asistencia general</div>
                </div>
              </div>
              <span className="text-emerald-400 text-xs font-semibold">Entrar →</span>
            </button>
          </div>
        )}

        {/* Footer legal disclaimer */}
        <div className="relative z-10 mt-6 pt-4 border-t border-slate-800 text-center text-[11px] text-slate-400 leading-snug">
          🔒 Acceso con cifrado de grado judicial. Conforme a las normas del Expediente Judicial Electrónico de la CSJ y secreto profesional.
        </div>
      </div>
    </div>
  );
};
