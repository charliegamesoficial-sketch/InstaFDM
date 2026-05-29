import React from "react";
import { Sparkles, ArrowRight, UserPlus, FileText, AtSign, Lock, Eye, EyeOff, User, CheckCircle2 } from "lucide-react";
import { createNewProfile, getRandomAvatar, loginToProfile, getProfiles } from "../utils/mockDb";
import { audio } from "../utils/audioHelper";

interface OnboardingProps {
  onProfileCreated: () => void;
  onEnterAsGuest?: () => void;
}

export default function Onboarding({ onProfileCreated, onEnterAsGuest }: OnboardingProps) {
  const [activeTab, setActiveTab] = React.useState<"login" | "register">("login");
  
  // Registration States
  const [username, setUsername] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [bio, setBio] = React.useState("");
  
  // Login States
  const [loginUsername, setLoginUsername] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");

  // Common States
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  // Switch tab sound
  const handleTabChange = (tab: "login" | "register") => {
    setActiveTab(tab);
    setError("");
    setSuccess("");
    audio.playClick();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!fullName.trim()) {
      setError("Por favor, preencha o Nome de Exibição.");
      audio.playClick();
      return;
    }

    const cleanUsername = username.replace("@", "").trim().toLowerCase();
    if (cleanUsername.length < 3) {
      setError("Seu @username deve ter pelo menos 3 caracteres.");
      audio.playClick();
      return;
    }

    if (!password.trim()) {
      setError("Por favor, digite uma senha para proteger sua conta.");
      audio.playClick();
      return;
    }

    if (password.length < 4) {
      setError("A senha deve ter pelo menos 4 caracteres.");
      audio.playClick();
      return;
    }

    setLoading(true);
    audio.playClick();

    setTimeout(() => {
      // Check if username is already taken in the synced database
      const existingProfiles = getProfiles();
      const isTaken = existingProfiles.some(p => p.username === cleanUsername);

      if (isTaken) {
        setError("Este nome de usuário (@username) já está em uso.");
        setLoading(false);
        return;
      }

      try {
        createNewProfile(
          cleanUsername,
          fullName.trim(),
          bio.trim() || `Olá, sou @${cleanUsername}! ✨📽️`,
          undefined, // random avatar generated inside
          password,
          fullName.trim()
        );

        setSuccess("Conta criada com sucesso! Entrando...");
        audio.playFollowerSurge();

        setTimeout(() => {
          onProfileCreated();
          setLoading(false);
        }, 1200);

      } catch (err: any) {
        setError(err.message || "Erro ao criar perfil.");
        setLoading(false);
      }
    }, 800);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanUsername = loginUsername.replace("@", "").trim().toLowerCase();
    if (!cleanUsername) {
      setError("Por favor, informe seu Nome de Usuário.");
      audio.playClick();
      return;
    }

    if (!loginPassword) {
      setError("Por favor, informe sua Senha.");
      audio.playClick();
      return;
    }

    setLoading(true);
    audio.playClick();

    setTimeout(() => {
      const result = loginToProfile(cleanUsername, loginPassword);
      if (result.success) {
        setSuccess("Login realizado! Conectando ao painel...");
        audio.playMilestoneUnlocked();

        setTimeout(() => {
          onProfileCreated();
          setLoading(false);
        }, 1200);
      } else {
        setError(result.message);
        setLoading(false);
      }
    }, 800);
  };

  const previewAvatar = username.trim() 
    ? getRandomAvatar(username.replace("@", "").trim().toLowerCase()) 
    : getRandomAvatar("p");

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative z-15 select-none text-white overflow-y-auto">
      <div className="aurora-bg" />
      
      <div className="w-full max-w-md glass-panel-heavy rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden flex flex-col items-center gap-6 border border-white/10 my-8">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-500/10 blur-3xl rounded-full" />

        {/* Heading */}
        <div className="text-center flex flex-col items-center gap-2 relative z-10 w-full">
          <div className="bg-gradient-to-tr from-purple-500 via-pink-500 to-yellow-500 p-3 rounded-2xl shadow-lg ring-1 ring-white/10">
            <Sparkles className="w-7 h-7 text-white animate-pulse" />
          </div>
          <h1 className="text-xl font-black uppercase tracking-wider font-display mt-3 bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            Conectar ao Instafdm
          </h1>
          <p className="text-[11px] text-zinc-400 max-w-xs mt-0.5 leading-relaxed">
            Agora suas contas estão seguras por senha! Crie ou entre de qualquer dispositivo.
          </p>
        </div>

        {/* Tabs Switcher */}
        <div className="flex bg-white/5 border border-white/10 p-1 rounded-xl w-full relative z-10">
          <button
            onClick={() => handleTabChange("login")}
            className={`flex-1 text-center py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition duration-200 cursor-pointer ${
              activeTab === "login" 
                ? "bg-white/10 text-white shadow-md border border-white/10" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Entrar na Conta
          </button>
          <button
            onClick={() => handleTabChange("register")}
            className={`flex-1 text-center py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition duration-200 cursor-pointer ${
              activeTab === "register" 
                ? "bg-white/10 text-white shadow-md border border-white/10" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Criar Conta
          </button>
        </div>

        {/* Form Container */}
        {activeTab === "register" ? (
          <form onSubmit={handleRegister} className="w-full flex flex-col gap-3.5 relative z-10">
            
            {/* Avatar Live Preview */}
            <div className="flex flex-col items-center gap-1 relative group mt-1">
              <div className="relative">
                <img
                  src={previewAvatar}
                  alt="Preview"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full bg-white/5 border-2 border-purple-500/50 p-0.5 object-cover transition-transform group-hover:scale-105 duration-300 shadow-md"
                />
                <div className="absolute -bottom-1 -right-1 bg-gradient-to-tr from-purple-600 to-pink-500 p-1 rounded-full border border-black/80">
                  <UserPlus className="w-3 h-3 text-white" />
                </div>
              </div>
              <span className="text-[9px] text-zinc-500 font-mono font-medium">
                Avatar de Fã Ilustrativo
              </span>
            </div>

            {/* Full Name (Display Name) */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                <FileText className="w-3 h-3 text-pink-400" /> Nome de Exibição
              </label>
              <input
                type="text"
                placeholder="Canal / Marca (Ex: Amanda Influencer)"
                value={fullName}
                onChange={(e) => { setFullName(e.target.value); setError(""); }}
                className="glass-input px-3.5 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full"
                maxLength={45}
              />
            </div>

            {/* Username */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1 flex-wrap justify-between">
                <span className="flex items-center gap-1"><AtSign className="w-3 h-3 text-yellow-400" /> Nome de Usuário</span>
                <span className="text-[8px] font-mono lowercase text-zinc-500 font-normal">Sem espaços, máx 15 carac, apenas _ e @</span>
              </label>
              <input
                type="text"
                placeholder="Ex: @amanda_silva"
                value={username}
                onChange={(e) => {
                  let val = e.target.value;
                  // Allow letters, numbers, @, and _ only, remove everything else (including spaces)
                  val = val.replace(/[^a-zA-Z0-9@_]/g, "");
                  setUsername(val.slice(0, 15));
                  setError("");
                }}
                className="glass-input px-3.5 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono"
                maxLength={15}
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                <Lock className="w-3 h-3 text-emerald-400" /> Senha da Conta
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 4 caracteres"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  className="glass-input pl-3.5 pr-10 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono"
                  maxLength={24}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-450 hover:text-white transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Bio (Optional) */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-zinc-400" /> Biografia (Opcional)
              </label>
              <input
                type="text"
                placeholder="Ex: Criadora de conteúdo de viagem 🌍✨"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="glass-input px-3.5 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full"
                maxLength={120}
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-xs p-2.5 rounded-xl text-center leading-relaxed font-semibold">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs p-2.5 rounded-xl text-center flex items-center justify-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-tr from-purple-600 to-pink-500 hover:brightness-110 active:scale-95 text-white py-3 rounded-xl font-bold font-display text-xs mt-2 transition shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 duration-150 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Criar Conta & Entrar <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            {onEnterAsGuest && (
              <button
                type="button"
                onClick={onEnterAsGuest}
                className="w-full bg-zinc-800/80 hover:bg-zinc-850 hover:text-white border border-white/5 text-zinc-400 rounded-xl py-2.5 font-bold font-display text-[11px] transition mt-1 flex items-center justify-center gap-2 cursor-pointer"
              >
                👀 Entrar como Visitante / Guest
              </button>
            )}
          </form>
        ) : (
          <form onSubmit={handleLogin} className="w-full flex flex-col gap-4 relative z-10 py-2">
            
            {/* Username Login */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                <AtSign className="w-3 h-3 text-purple-400" /> Nome de Usuário
              </label>
              <input
                type="text"
                placeholder="Digite seu nome de usuário (Ex: @amanda_silva)"
                value={loginUsername}
                onChange={(e) => {
                  let val = e.target.value;
                  val = val.replace(/[^a-zA-Z0-9@_]/g, "");
                  setLoginUsername(val.slice(0, 15));
                  setError("");
                }}
                className="glass-input px-3.5 py-3 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono font-medium"
                maxLength={15}
              />
            </div>

            {/* Password Login */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                <Lock className="w-3 h-3 text-pink-400" /> Sua Senha
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Sua senha da conta"
                  value={loginPassword}
                  onChange={(e) => { setLoginPassword(e.target.value); setError(""); }}
                  className="glass-input pl-3.5 pr-10 py-3 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-450 hover:text-white transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-xs p-2.5 rounded-xl text-center leading-relaxed font-semibold">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs p-2.5 rounded-xl text-center flex items-center justify-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-tr from-purple-600 via-pink-500 to-rose-500 hover:brightness-110 active:scale-95 text-white py-3 rounded-xl font-bold font-display text-xs mt-2 transition shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 duration-150 disabled:opacity-50 cursor-pointer border border-white/5"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Entrar na Conta <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            {onEnterAsGuest && (
              <button
                type="button"
                onClick={onEnterAsGuest}
                className="w-full bg-zinc-800/80 hover:bg-zinc-850 hover:text-white border border-white/5 text-zinc-400 rounded-xl py-2.5 font-bold font-display text-[11px] transition mt-1 flex items-center justify-center gap-2 cursor-pointer"
              >
                👀 Entrar como Visitante / Guest
              </button>
            )}

            {/* Quick Profile Chooser / Recuperar Conta */}
            {getProfiles().length > 0 && (
              <div className="flex flex-col gap-1.5 mt-2 pt-2 border-t border-white/5">
                <span className="text-[9px] text-zinc-450 uppercase tracking-widest font-mono font-bold">
                  Contas Criadas Encontradas
                </span>
                <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {getProfiles().map((prov) => (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => {
                        setLoginUsername(prov.username);
                        setLoginPassword(prov.password || "Charlie1503");
                        setError("");
                        audio.playClick();
                      }}
                      className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5 hover:border-purple-500/30 hover:bg-purple-500/5 transition text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={prov.avatar || getRandomAvatar(prov.username)}
                          alt={prov.username}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <div className="flex flex-col">
                          <span className="text-[11px] font-bold text-white group-hover:text-purple-300">
                            @{prov.username}
                          </span>
                          <span className="text-[8px] text-zinc-400">
                            {prov.fullName}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end">
                        <span className="text-[9px] font-mono font-bold text-pink-400">
                          {prov.followers >= 1000000 
                            ? `${(prov.followers / 1000000).toFixed(1)}M` 
                            : prov.followers >= 1000 
                              ? `${(prov.followers / 1000).toFixed(0)}k` 
                              : prov.followers} seguidores
                        </span>
                        <span className="text-[7px] text-zinc-500 font-mono">Selecionar 🔑</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
