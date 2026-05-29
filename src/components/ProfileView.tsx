import React from "react";
import { 
  User, Verified, Grid, TrendingUp, Heart, Eye, 
  Trash2, UserPlus, Info, Compass, Shield, Award, Edit, Image,
  AtSign, Lock, EyeOff, FileText, Sparkles
} from "lucide-react";
import { Profile, Post, Comment } from "../types";
import { 
  getProfiles, 
  getPosts, 
  createNewProfile, 
  deleteProfile, 
  saveProfiles, 
  getActiveProfile, 
  setActiveProfileId,
  updateProfileDetails,
  deletePost,
  loginToProfile,
  deleteAllAccounts,
  getOwnedProfileIds,
  formatCompactNumber
} from "../utils/mockDb";
import { compressImage } from "../utils/imageCompressor";
import { audio } from "../utils/audioHelper";

interface ProfileViewProps {
  activeProfile: Profile | null;
  onProfileChanged: () => void;
}

export default function ProfileView({ activeProfile, onProfileChanged }: ProfileViewProps) {
  const [profiles, setProfiles] = React.useState<Profile[]>([]);
  const [posts, setPosts] = React.useState<Post[]>([]);
  
  // Custom modals/forms state
  const [showCreateForm, setShowCreateForm] = React.useState(false);
  const [showEditForm, setShowEditForm] = React.useState(false);
  
  // Create profile inputs
  const [newUsername, setNewUsername] = React.useState("");
  const [newFullName, setNewFullName] = React.useState("");
  const [newBio, setNewBio] = React.useState("");
  const [selectedAvatarFile, setSelectedAvatarFile] = React.useState<string | null>(null);
  
  // Edit profile inputs
  const [editFullName, setEditFullName] = React.useState("");
  const [editBio, setEditBio] = React.useState("");
  const [editAvatar, setEditAvatar] = React.useState("");
  const [editBanner, setEditBanner] = React.useState("");
  
  // Analytics highlight
  const [selectedPostAnalytics, setSelectedPostAnalytics] = React.useState<Post | null>(null);
  const [formError, setFormError] = React.useState("");

  // Switch Account/Login tab states
  const [modalTab, setModalTab] = React.useState<"login" | "create">("login");
  const [guestTab, setGuestTab] = React.useState<"register" | "login">("register");
  const [loginUsername, setLoginUsername] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  const loadData = () => {
    setProfiles(getProfiles());
    if (activeProfile) {
      const allPosts = getPosts();
      setPosts(allPosts.filter(p => p.profileId === activeProfile.id));
    } else {
      setPosts([]);
    }
  };

  React.useEffect(() => {
    loadData();
    
    // Watch for backend multiplayer databases updates!
    const handleSync = () => {
      setProfiles(getProfiles());
      if (activeProfile) {
        const allPosts = getPosts();
        setPosts(allPosts.filter(p => p.profileId === activeProfile.id));
      }
    };
    window.addEventListener("fame_sim_db_sync", handleSync);
    return () => window.removeEventListener("fame_sim_db_sync", handleSync);
  }, [activeProfile]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const originalBase64 = reader.result as string;
        try {
          const compressed = await compressImage(originalBase64, 400, 400, 0.7);
          setSelectedAvatarFile(compressed);
        } catch (err) {
          setSelectedAvatarFile(originalBase64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const originalBase64 = reader.result as string;
        try {
          const compressed = await compressImage(originalBase64, 400, 400, 0.7);
          setEditAvatar(compressed);
        } catch (err) {
          setEditAvatar(originalBase64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const originalBase64 = reader.result as string;
        try {
          const compressed = await compressImage(originalBase64, 1024, 600, 0.7);
          setEditBanner(compressed);
        } catch (err) {
          setEditBanner(originalBase64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!newFullName.trim()) {
      setFormError("Por favor, preencha o Nome de Exibição.");
      return;
    }

    if (!newUsername.trim()) {
      setFormError("O nome de usuário é obrigatório.");
      return;
    }

    const cleanedUsername = newUsername.replaceAll("@", "").toLowerCase().trim();
    if (cleanedUsername.length < 3) {
      setFormError("O nome de usuário deve ter pelo menos 3 caracteres.");
      return;
    }

    if (!newPassword.trim()) {
      setFormError("Por favor, digite uma senha para proteger sua conta.");
      return;
    }

    if (newPassword.length < 4) {
      setFormError("A senha deve ter pelo menos 4 caracteres.");
      return;
    }

    if (profiles.some(p => p.username === cleanedUsername)) {
      setFormError("Este @usuário já existe no simulador.");
      return;
    }

    createNewProfile(
      cleanedUsername,
      newFullName.trim(),
      newBio.trim() || `Olá, sou @${cleanedUsername}! ✨📽️`,
      selectedAvatarFile || undefined,
      newPassword,
      newFullName.trim()
    );

    // Reset fields
    setNewUsername("");
    setNewFullName("");
    setNewPassword("");
    setNewBio("");
    setSelectedAvatarFile(null);
    setShowCreateForm(false);
    audio.playFollowerSurge();
    onProfileChanged();
    loadData();
  };

  const handleLoginProfileInView = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const cleanUser = loginUsername.replace("@", "").trim().toLowerCase();
    if (!cleanUser) {
      setFormError("Por favor, informe seu Nome de Usuário.");
      return;
    }

    if (!loginPassword) {
      setFormError("Por favor, informe sua Senha.");
      return;
    }

    const result = loginToProfile(cleanUser, loginPassword);
    if (result.success) {
      setLoginUsername("");
      setLoginPassword("");
      setShowCreateForm(false);
      audio.playMilestoneUnlocked();
      onProfileChanged();
      loadData();
    } else {
      setFormError(result.message);
    }
  };

  const openEditModal = () => {
    if (!activeProfile) return;
    setEditFullName(activeProfile.fullName);
    setEditBio(activeProfile.bio);
    setEditAvatar(activeProfile.avatar);
    setEditBanner(activeProfile.banner || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800");
    setShowEditForm(true);
    audio.playClick();
  };

  const handleSaveProfileUpdates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile) return;
    
    await updateProfileDetails(
      activeProfile.id,
      editFullName.trim() || activeProfile.fullName,
      editBio.trim(),
      editAvatar,
      editBanner
    );

    setShowEditForm(false);
    audio.playFollowerSurge();
    onProfileChanged();
    loadData();
  };

  const handleDeleteProfile = (id: string, name: string) => {
    if (confirm(`Tem certeza que deseja apagar o perfil @${name}? Esta ação é irreversível e apagará todas as simulações deste perfil.`)) {
      deleteProfile(id);
      audio.playClick();
      onProfileChanged();
      loadData();
    }
  };

  // Helper to draw SVG line chart nodes based on history
  const renderSVGChart = () => {
    const history = activeProfile?.growthHistory || [];
    if (history.length < 2) {
      return (
        <div className="flex h-32 items-center justify-center text-zinc-500 font-mono text-xs">
          Simulação sem histórico suficiente. Crie publicações para traçar a curva de fama!
        </div>
      );
    }

    const width = 500;
    const height = 150;
    const padding = 20;

    const maxVal = Math.max(...history.map(h => h.followers));
    const minVal = Math.min(...history.map(h => h.followers));
    const diff = maxVal - minVal || 1;

    // Build coordinates
    const points = history.map((item, index) => {
      const x = padding + (index / (history.length - 1)) * (width - padding * 2);
      const y = height - padding - ((item.followers - minVal) / diff) * (height - padding * 2);
      return { x, y, ...item };
    });

    const pathData = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const areaData = `${pathData} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

    return (
      <div className="relative w-full bg-zinc-900/40 p-4 rounded-2xl border border-zinc-800">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-zinc-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Curva de Crescimento de Seguidores (Criação de Conteúdo)
          </p>
          <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-bold">
            +{((maxVal - minVal) / Math.max(1, minVal) * 100).toFixed(0)}% de ganho de audiência
          </span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid rules */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#3f3f46" strokeWidth={0.5} strokeDasharray="3 3" />
          <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#3f3f46" strokeWidth={0.5} strokeDasharray="3 3" />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#27272a" strokeWidth={1} />

          {/* Area under curve */}
          <path d={areaData} fill="url(#chartGrad)" />

          {/* Core line */}
          <path d={pathData} fill="none" stroke="#10b981" strokeWidth={2.5} strokeLinecap="round" />

          {/* Points */}
          {points.map((p, i) => (
            <g key={i} className="group/dot cursor-pointer">
              <circle cx={p.x} cy={p.y} r={4} fill="#10b981" stroke="#09090b" strokeWidth={1.5} className="transition hover:r-6" />
              <text x={p.x} y={p.y - 10} textAnchor="middle" fill="#a1a1aa" fontSize="8" className="opacity-0 group-hover/dot:opacity-100 transition duration-150 font-mono font-bold bg-zinc-950 px-1 py-0.5">
                {(p.followers / 1000).toFixed(0)}K
              </text>
              <text x={p.x} y={height - 4} textAnchor="middle" fill="#71717a" fontSize="8" className="font-mono font-medium">
                {p.date}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div className="w-full min-h-screen text-white p-6 pb-24 md:pl-72 md:pt-14 relative z-10">
      {!activeProfile ? (
        <div className="max-w-md mx-auto flex items-center justify-center pt-8 select-none text-zinc-100">
          <div className="w-full glass-panel-heavy rounded-3xl p-8 shadow-2xl relative overflow-hidden flex flex-col items-center gap-5 border border-white/10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 blur-3xl rounded-full" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-rose-500/10 blur-3xl rounded-full" />

            <div className="text-center flex flex-col items-center gap-2 relative z-10">
              <div className="bg-gradient-to-tr from-yellow-500 via-amber-500 to-rose-500 p-3.5 rounded-2xl shadow-lg ring-1 ring-white/10">
                <User className="w-8 h-8 text-white animate-pulse" />
              </div>
              <h2 className="text-xl font-black uppercase tracking-wider font-display mt-2 bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                {guestTab === "register" ? "Criar Novo Perfil" : "Entrar em Conta"}
              </h2>
              <p className="text-[11px] text-zinc-350 max-w-xs mt-0.5">
                {guestTab === "register" 
                  ? "Crie seu canal virtual para acumular seguidores, postar reels e simular o crescimento de sua presença digital do zero!" 
                  : "Entre em seu perfil usando seu nome de usuário (@) e sua senha de segurança configurada anteriormente."}
              </p>
            </div>

            {/* Tab Selector */}
            <div className="flex bg-white/5 border border-white/10 p-1 rounded-xl w-full relative z-10 mb-1">
              <button
                type="button"
                onClick={() => { setGuestTab("register"); setFormError(""); audio.playClick(); }}
                className={`flex-1 text-center py-2.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition duration-200 cursor-pointer ${
                  guestTab === "register" 
                    ? "bg-white/10 text-white shadow-md border border-white/10" 
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Criar Conta
              </button>
              <button
                type="button"
                onClick={() => { setGuestTab("login"); setFormError(""); audio.playClick(); }}
                className={`flex-1 text-center py-2.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition duration-200 cursor-pointer ${
                  guestTab === "login" 
                    ? "bg-white/10 text-white shadow-md border border-white/10" 
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Entrar em Outra Conta
              </button>
            </div>

            {guestTab === "register" ? (
              <form onSubmit={handleCreateProfile} className="w-full flex flex-col gap-3.5 relative z-10 text-left">
                <div className="flex flex-col items-center gap-1.5 text-center mb-1">
                  <label className="text-[10px] text-zinc-450 uppercase tracking-wider font-extrabold">
                    Foto de Perfil
                  </label>
                  <div className="relative group cursor-pointer w-20 h-20 rounded-full border border-white/10 p-0.5 bg-zinc-950/40">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    />
                    <div className="w-full h-full rounded-full bg-zinc-900/60 flex flex-col items-center justify-center overflow-hidden relative group-hover:border-yellow-500/50 group-hover:bg-zinc-800/80 transition duration-150">
                      {selectedAvatarFile ? (
                        <img 
                          src={selectedAvatarFile} 
                          alt="Avatar Preview" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center text-center p-1.5 text-zinc-450">
                          <User className="w-5 h-5 text-zinc-400 group-hover:text-yellow-400 transition" />
                          <span className="text-[8px] font-mono mt-0.5 font-bold group-hover:text-yellow-300">Carregar</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-left">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                    <User className="w-3 h-3 text-yellow-400" /> Nome Completo
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: José Gamer"
                    value={newFullName}
                    onChange={(e) => { setNewFullName(e.target.value); setFormError(""); }}
                    className="glass-input px-3.5 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full border border-white/5 bg-zinc-900/40 text-white font-medium"
                    maxLength={40}
                  />
                </div>

                <div className="flex flex-col gap-1 text-left">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                    <AtSign className="w-3 h-3 text-amber-400" /> Seu @usuario
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: jose_gamer"
                    value={newUsername}
                    onChange={(e) => { setNewUsername(e.target.value); setFormError(""); }}
                    className="glass-input px-3.5 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono border border-white/5 bg-zinc-900/40 text-white font-medium"
                    maxLength={20}
                  />
                </div>

                {/* Set Password Field */}
                <div className="flex flex-col gap-1 text-left">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                    <Lock className="w-3 h-3 text-rose-450" /> Definir Senha de Acesso
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Crie uma senha de acesso"
                      value={newPassword}
                      onChange={(e) => { setNewPassword(e.target.value); setFormError(""); }}
                      className="glass-input pl-3.5 pr-10 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono border border-white/5 bg-zinc-900/40 text-white font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-450 hover:text-white transition cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-left">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                    <FileText className="w-3 h-3 text-purple-400" /> Biografia do Canal
                  </label>
                  <textarea
                    placeholder="Ex: Pro player e postando vídeos virais todos os dias! 🎮📽️"
                    value={newBio}
                    onChange={(e) => setNewBio(e.target.value)}
                    className="glass-input px-3.5 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full min-h-[60px] resize-none border border-white/5 bg-zinc-900/40 text-white font-medium"
                    maxLength={120}
                  />
                </div>

                {formError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-[11px] p-2.5 rounded-xl text-center leading-relaxed">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-gradient-to-tr from-yellow-500 to-rose-500 hover:brightness-110 hover:scale-102 active:scale-95 text-white py-3 rounded-2xl font-bold font-display text-xs mt-1 transition shadow-lg shadow-yellow-500/20 flex items-center justify-center gap-2 duration-150 cursor-pointer"
                >
                  Criar Perfil & Começar Fama 🚀
                </button>
              </form>
            ) : (
              // Login Form on Guest View
              <form onSubmit={handleLoginProfileInView} className="w-full flex flex-col gap-4 relative z-10 text-left">
                <div className="flex flex-col gap-1 text-left">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                    <AtSign className="w-3 h-3 text-purple-400" /> Nome de Usuário (@)
                  </label>
                  <input
                    type="text"
                    placeholder="Seu nome de usuário (Ex: jose_gamer)"
                    value={loginUsername}
                    onChange={(e) => { setLoginUsername(e.target.value); setFormError(""); }}
                    className="glass-input px-3.5 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono border border-white/5 bg-zinc-900/40 text-white font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1 text-left">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                    <Lock className="w-3 h-3 text-pink-400" /> Sua Senha
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Sua senha gravada"
                      value={loginPassword}
                      onChange={(e) => { setLoginPassword(e.target.value); setFormError(""); }}
                      className="glass-input pl-3.5 pr-10 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono border border-white/5 bg-zinc-900/40 text-white font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-450 hover:text-white transition cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {formError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-[11px] p-2.5 rounded-xl text-center leading-relaxed">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-gradient-to-tr from-purple-500 via-pink-500 to-rose-500 hover:brightness-110 hover:scale-102 active:scale-95 text-white py-3 rounded-2xl font-bold font-display text-xs mt-1 transition shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 duration-150 cursor-pointer"
                >
                  Entrar na Conta 🔑
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto flex flex-col gap-6">

        {/* Profile Details segment */}
        <div className="glass-panel border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center text-center md:text-left shadow-2xl relative overflow-hidden backdrop-blur-xl">
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-purple-600/10 blur-3xl rounded-full" />
          <div className="absolute -right-24 -bottom-24 w-48 h-48 bg-pink-600/10 blur-3xl rounded-full" />

          {/* Connected Avatar frame */}
          <div className="relative">
            <img
              src={activeProfile.avatar}
              alt={activeProfile.username}
              referrerPolicy="no-referrer"
              className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-zinc-950 object-cover ring-4 ring-pink-500/50 shadow-2xl"
            />
            {activeProfile.verified && (
              <span className="absolute bottom-1 right-1 bg-gradient-to-tr from-pink-500 to-purple-600 text-white rounded-full p-1.5 shadow-md flex items-center justify-center border-2 border-zinc-950" title="Verificado Oficial">
                <Verified className="w-4 h-4 fill-current text-white" />
              </span>
            )}
          </div>

          <div className="flex-1 flex flex-col gap-2 min-w-0">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-1.5 truncate font-display">
                {activeProfile.fullName}
              </h1>
              {activeProfile.verified && (
                <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full select-none flex items-center gap-0.5 uppercase tracking-wide">
                  🔵 Verificado
                </span>
              )}
            </div>

            <p className="text-sm text-pink-400 font-mono font-semibold">@{activeProfile.username}</p>
            <p className="text-xs text-zinc-350 leading-relaxed max-w-lg whitespace-pre-line">{activeProfile.bio || "Nenhuma biografia adicionada ainda."}</p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-2">
              <button
                onClick={openEditModal}
                className="bg-white/10 hover:bg-white/15 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition border border-white/10 active:scale-95 shadow-md font-sans"
              >
                <Edit className="w-3.5 h-3.5" /> Editar Detalhes
              </button>

              <button
                onClick={() => { setShowCreateForm(true); audio.playClick(); }}
                className="bg-white/5 hover:bg-white/8 text-zinc-300 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition duration-200 border border-white/10 font-sans"
              >
                <UserPlus className="w-3.5 h-3.5 text-white" /> Novo Perfil
              </button>
              
              <button
                onClick={() => handleDeleteProfile(activeProfile.id, activeProfile.username)}
                className="bg-white/5 hover:bg-red-950/30 text-zinc-300 hover:text-red-400 border border-white/10 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all font-sans"
                title="Excluir o perfil atual selecionado"
              >
                <Trash2 className="w-3.5 h-3.5" /> Excluir Canal
              </button>

              {getOwnedProfileIds().length > 1 && (
                <button
                  onClick={() => {
                    if (confirm("Deseja mesmo excluir TODAS as suas contas e publicações? Isso apagará todos os seus perfis e te conectará como visitante/guest.")) {
                      deleteAllAccounts();
                      audio.playClick();
                      onProfileChanged();
                      loadData();
                    }
                  }}
                  className="bg-red-500/10 hover:bg-red-500/25 text-red-300 hover:text-red-200 border border-red-500/20 text-xs font-black px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all font-sans"
                  title="Apaga todas as suas contas criadas de uma vez"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Excluir Todas as Contas
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center bg-white/5 border border-white/8 backdrop-blur-md p-4 rounded-2xl w-full md:w-48 text-center shadow-lg">
            {activeProfile.verified ? (
              <>
                <Award className="w-8 h-8 text-yellow-400 animate-bounce mb-1" />
                <p className="text-xs font-bold text-zinc-200">Criador Verificado</p>
                <p className="text-[10px] text-zinc-450 mt-1 max-w-[140px]">Sua fama no simulador superou todas as metas oficiais!</p>
              </>
            ) : (
              <>
                <Shield className="w-8 h-8 text-zinc-400 mb-1" />
                <p className="text-xs font-bold text-zinc-300">Rumo ao Selo Azul</p>
                <p className="text-[11px] text-zinc-400 mt-1 max-w-[140px]">Alcance 10M de seguidores para o selo azul automático!</p>
              </>
            )}
          </div>
        </div>

        {/* Numeric stats block */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-4 text-center border border-white/5 shadow-md">
            <p className="text-2xl font-black text-white font-mono font-display">
              {formatCompactNumber(activeProfile.followers)}
            </p>
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mt-1">Seguidores</p>
          </div>

          <div className="glass-card rounded-2xl p-4 text-center border border-white/5 shadow-md">
            <p className="text-2xl font-black text-white font-mono font-display">
              {formatCompactNumber(activeProfile.totalViews)}
            </p>
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mt-1">Views Totais</p>
          </div>

          <div className="glass-card rounded-2xl p-4 text-center border border-white/5 shadow-md">
            <p className="text-2xl font-black text-white font-mono font-display">
              {formatCompactNumber(activeProfile.totalLikes)}
            </p>
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mt-1">Likes Recebidos</p>
          </div>

          <div className="glass-card rounded-2xl p-4 text-center border border-white/5 shadow-md">
            <p className="text-2xl font-black text-white font-mono font-display">
              {activeProfile.postsCount}
            </p>
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mt-1">Postagens</p>
          </div>
        </div>

        {/* Growth line graph */}
        {renderSVGChart()}

        {/* My Posts grid */}
        <div className="flex flex-col gap-4 mt-2">
          <h2 className="text-lg font-black text-white flex items-center gap-2 border-b border-white/10 pb-2 font-display">
            <Grid className="w-5 h-5 text-purple-400" /> Publicações Realizadas ({posts.length})
          </h2>

          {posts.length === 0 ? (
            <div className="glass-card p-12 text-center rounded-3xl text-zinc-400 flex flex-col items-center justify-center gap-2 border border-white/5">
              <Compass className="w-8 h-8 text-zinc-600 mb-2 animate-spin" />
              <p className="text-sm font-semibold text-white">Tudo pronto para sua próxima publicação!</p>
              <p className="text-xs text-zinc-400">Escreva uma legenda envolvente, selecione sua hashtag e crie um post.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 font-sans">
              {posts.map((post) => (
                <div 
                  key={post.id}
                  onClick={() => { setSelectedPostAnalytics(post); audio.playClick(); }}
                  className="bg-zinc-950 aspect-square md:rounded-2xl overflow-hidden relative cursor-pointer border border-white/5 group hover:border-pink-500 transition duration-300 shadow-sm"
                >
                  {post.isTextOnly ? (
                    <div className="w-full h-full p-4 flex flex-col justify-between bg-zinc-900 border border-white/5 select-none text-left">
                      <div className="flex items-center gap-1.5 border-b border-white/5 pb-1 w-full">
                        <span className="text-[9px] uppercase font-bold tracking-widest text-sky-400 font-mono">STATUS 🐦</span>
                      </div>
                      <p className="text-[10px] text-zinc-300 line-clamp-3 leading-relaxed tracking-wide font-sans mt-1 overflow-hidden">
                        {post.caption}
                      </p>
                      <span className="text-[8px] text-zinc-550 font-mono block mt-auto pt-1 w-full text-right">
                        {new Date(post.createdAt).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={post.imageUrl}
                      alt={post.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  )}
                  {post.music && (
                    <div className="absolute bottom-2 left-2 z-10 bg-black/60 backdrop-blur-md px-1.5 py-0.5 rounded-md border border-white/10 flex items-center gap-1 max-w-[120px]" title={post.music}>
                      <span className="text-[9px]">🎵</span>
                      <span className="text-[8px] text-purple-300 font-bold truncate">{post.music}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition duration-200 flex flex-col justify-center items-center gap-3 p-2">
                    <div className="flex items-center gap-1.5 text-xs font-black text-white">
                      <Heart className="w-4 h-4 text-pink-500 fill-current" />
                      <span>
                        {formatCompactNumber(post.likes)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-black text-white">
                      <Eye className="w-4 h-4 text-emerald-400" />
                      <span>
                        {formatCompactNumber(post.views)}
                      </span>
                    </div>
                    <span className="text-[10px] bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold px-2 py-0.5 rounded uppercase tracking-wider scale-90">Ver Métricas</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )}

      {/* CREATE NEW PROFILE MODAL (LOGIN & SIGN UP TABS) */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-panel-heavy border border-white/15 rounded-3xl p-6 w-full max-w-md select-none relative shadow-2xl text-left my-8">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 blur-2xl rounded-full" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-pink-500/10 blur-2xl rounded-full" />

            {/* Modal Heading */}
            <div className="text-center flex flex-col items-center gap-2 relative z-10 w-full mb-4">
              <div className="bg-gradient-to-tr from-purple-500 to-pink-500 p-2.5 rounded-xl shadow-lg">
                <Sparkles className="w-5 h-5 text-white animate-pulse" />
              </div>
              <h2 className="text-base font-black uppercase tracking-wider font-display mt-2 bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                Gerenciar Contas
              </h2>
              <p className="text-[10px] text-zinc-400 mt-0.5 max-w-xs">
                Selecione se deseja entrar em uma conta existente ou registrar um perfil novo.
              </p>
            </div>

            {/* Tab Selector */}
            <div className="flex bg-white/5 border border-white/10 p-1 rounded-xl w-full relative z-10 mb-4">
              <button
                type="button"
                onClick={() => { setModalTab("login"); setFormError(""); audio.playClick(); }}
                className={`flex-1 text-center py-2 text-[11px] font-bold uppercase tracking-wider rounded-lg transition duration-200 cursor-pointer ${
                  modalTab === "login" 
                    ? "bg-white/10 text-white shadow-md border border-white/10" 
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => { setModalTab("create"); setFormError(""); audio.playClick(); }}
                className={`flex-1 text-center py-2 text-[11px] font-bold uppercase tracking-wider rounded-lg transition duration-200 cursor-pointer ${
                  modalTab === "create" 
                    ? "bg-white/10 text-white shadow-md border border-white/10" 
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Criar Perfil
              </button>
            </div>

            {modalTab === "login" ? (
              // Login Form
              <form onSubmit={handleLoginProfileInView} className="flex flex-col gap-3.5 relative z-10">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                    <AtSign className="w-3 h-3 text-purple-400" /> Nome de Usuário
                  </label>
                  <input
                    type="text"
                    placeholder="Digite seu de usuário (Ex: amanda.silva)"
                    value={loginUsername}
                    onChange={(e) => { setLoginUsername(e.target.value); setFormError(""); }}
                    className="glass-input px-3.5 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono text-white bg-zinc-900/40"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                    <Lock className="w-3 h-3 text-pink-400" /> Sua Senha
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Sua senha da conta"
                      value={loginPassword}
                      onChange={(e) => { setLoginPassword(e.target.value); setFormError(""); }}
                      className="glass-input pl-3.5 pr-10 py-2.5 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono text-white bg-zinc-900/40"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-450 hover:text-white transition"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {formError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-[11px] p-2.5 rounded-xl text-center font-medium leading-relaxed">
                    {formError}
                  </div>
                )}

                <div className="flex items-center gap-2 justify-end mt-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="bg-white/5 text-zinc-300 font-bold text-[11px] px-4 py-2.5 rounded-xl border border-white/10 hover:text-white transition uppercase tracking-wider"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-tr from-purple-600 via-pink-500 to-rose-500 hover:brightness-110 text-white font-bold text-[11px] px-5 py-2.5 rounded-xl transition shadow-md uppercase tracking-wider"
                  >
                    Entrar na Conta
                  </button>
                </div>
              </form>
            ) : (
              // Sign Up Form
              <form onSubmit={handleCreateProfile} className="flex flex-col gap-3 text-left relative z-10 max-h-[60vh] overflow-y-auto pr-1">
                
                {/* Image Upload Input */}
                <div className="flex flex-col items-center gap-1 text-center justify-center">
                  <label className="text-[10px] text-zinc-450 uppercase tracking-wider font-extrabold">
                    Foto de Perfil
                  </label>
                  <div className="relative group cursor-pointer w-20 h-20 rounded-full border border-white/10 p-0.5 bg-zinc-950/40">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    />
                    <div className="w-full h-full rounded-full bg-zinc-900/60 flex flex-col items-center justify-center overflow-hidden relative group-hover:border-purple-500/50 group-hover:bg-zinc-800/80 transition duration-150">
                      {selectedAvatarFile ? (
                        <img 
                          src={selectedAvatarFile} 
                          alt="Preview" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center text-center p-1 text-zinc-450">
                          <User className="w-5 h-5 text-zinc-400 group-hover:text-purple-400 transition" />
                          <span className="text-[8px] font-mono mt-0.5 font-bold group-hover:text-purple-300">Upload</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Full Name / Display name */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1">
                    <FileText className="w-3 h-3 text-pink-400" /> Nome de Exibição
                  </label>
                  <input
                    type="text"
                    placeholder="Marca / Canal (Ex: Amanda Influencer)"
                    value={newFullName}
                    onChange={(e) => { setNewFullName(e.target.value); setFormError(""); }}
                    className="glass-input px-3.5 py-2 rounded-xl text-xs placeholder-zinc-500 outline-none w-full text-white bg-zinc-900/40"
                    maxLength={45}
                  />
                </div>

                {/* Username */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold flex items-center gap-1 justify-between">
                    <span className="flex items-center gap-1"><AtSign className="w-3 h-3 text-yellow-400" /> Nome de Usuário</span>
                    <span className="text-[8px] font-mono lowercase text-zinc-500 font-normal">Sem acentos</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: amanda.silva"
                    value={newUsername}
                    onChange={(e) => { setNewUsername(e.target.value); setFormError(""); }}
                    className="glass-input px-3.5 py-2 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono text-white bg-zinc-900/40"
                    maxLength={20}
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
                      value={newPassword}
                      onChange={(e) => { setNewPassword(e.target.value); setFormError(""); }}
                      className="glass-input pl-3.5 pr-10 py-2 rounded-xl text-xs placeholder-zinc-500 outline-none w-full font-mono text-white bg-zinc-900/40"
                      maxLength={24}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-450 hover:text-white transition"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Bio */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-zinc-350 uppercase tracking-wider font-bold">
                    Biografia do Canal (Opcional)
                  </label>
                  <textarea
                    placeholder="Ex: Criadora de conteúdo de viagem 🌍✨"
                    value={newBio}
                    onChange={(e) => setNewBio(e.target.value)}
                    rows={2}
                    className="glass-input px-3.5 py-2 rounded-xl text-xs placeholder-zinc-500 outline-none w-full resize-none text-white bg-zinc-900/40"
                    maxLength={120}
                  />
                </div>

                {formError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-[11px] p-2.5 rounded-xl text-center font-medium leading-relaxed">
                    {formError}
                  </div>
                )}

                <div className="flex items-center gap-2 justify-end mt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="bg-white/5 text-zinc-300 font-bold text-[11px] px-4 py-2.5 rounded-xl border border-white/10 hover:text-white transition uppercase tracking-wider"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-tr from-purple-600 to-pink-500 hover:brightness-110 text-white font-bold text-[11px] px-5 py-2.5 rounded-xl transition shadow-md uppercase tracking-wider"
                  >
                    Confirmar Criação
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* EDIT CURRENT ACTIVE PROFILE DESIGN/BIO CAPA MODAL */}
      {showEditForm && activeProfile && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel-heavy border border-white/15 rounded-3xl p-6 w-full max-w-lg select-none relative shadow-2xl text-left">
            <h2 className="text-lg font-black text-white flex items-center gap-2 mb-1 font-display">
              <Edit className="w-5 h-5 text-pink-500" /> Editar Design & Personalidade do Canal
            </h2>
            <p className="text-[11px] text-zinc-300 leading-relaxed mb-4">
              Defina sua própria foto de perfil, biografia e nome de exibição. Tudo será atualizado em tempo real para os outros jogadores se engajarem.
            </p>

            <form onSubmit={handleSaveProfileUpdates} className="flex flex-col gap-4">
              
              {/* Profile Avatar selector */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] text-zinc-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-pink-400" /> Imagem de Perfil
                </label>
                <div className="relative border border-white/10 bg-zinc-950/30 w-full h-24 rounded-2xl overflow-hidden flex items-center justify-center p-2 cursor-pointer hover:border-pink-500/50 transition">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditAvatarChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <img 
                    src={editAvatar} 
                    alt="Avatar Preview" 
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-full object-cover shrink-0 mr-2 bg-zinc-900 border border-zinc-800"
                  />
                  <div className="text-[10px] font-mono text-zinc-400 font-bold">Enviar Foto</div>
                </div>
              </div>

              {/* Full Name input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-200 font-semibold">Nome de Exibição</label>
                <input
                  type="text"
                  placeholder="Nome do Canal"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="glass-input rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-pink-500/25 w-full font-medium"
                />
              </div>

              {/* Bio description input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-200 font-semibold">Biografia do Canal</label>
                <textarea
                  placeholder="Sua biografia do influenciador..."
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={3}
                  className="glass-input rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-pink-500/25 resize-none w-full font-medium"
                />
              </div>

              <div className="flex items-center gap-2 justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setShowEditForm(false)}
                  className="bg-white/5 text-zinc-300 font-semibold text-xs px-4 py-2.5 rounded-xl border border-white/10 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-tr from-pink-600 to-purple-600 hover:brightness-110 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-md cursor-pointer"
                >
                  Salvar Alterações ✨
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* METRIC ANALYTICS DRAWER POPUP DETAIL SHEET */}
      {selectedPostAnalytics && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel-heavy border border-white/15 rounded-3xl p-6 w-full max-w-md shadow-2xl text-left">
            <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Métricas de Engajamento</h3>
                <p className="text-[10px] text-zinc-300 font-medium">Onde sua publicação alcançou relevância</p>
              </div>
              <button 
                onClick={() => setSelectedPostAnalytics(null)}
                className="text-zinc-200 hover:text-white text-xs bg-white/5 border border-white/10 hover:bg-white/10 px-3 py-1.5 rounded-xl transition"
              >
                Fechar
              </button>
            </div>

            <div className="flex flex-col gap-4 text-left">
              <div className="flex gap-4">
                {selectedPostAnalytics.isTextOnly ? (
                  <div className="w-20 h-28 bg-zinc-900 border border-white/10 rounded-xl p-2.5 flex flex-col justify-between text-[8px] font-mono select-none">
                    <span className="text-sky-400 font-bold">STATUS 🐦</span>
                    <span className="text-zinc-550 text-center uppercase block font-sans text-[7px]" style={{ fontSize: '6px' }}>TEXTO</span>
                  </div>
                ) : (
                  <img 
                    src={selectedPostAnalytics.imageUrl} 
                    alt="" 
                    referrerPolicy="no-referrer"
                    className="w-20 h-28 object-cover rounded-xl border border-white/10"
                  />
                )}
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <span className="text-[10px] bg-purple-600 font-bold px-2 py-0.5 rounded uppercase tracking-wider text-white">
                      {selectedPostAnalytics.category}
                    </span>
                    <p className="text-xs text-zinc-200 line-clamp-3 mt-1 leading-relaxed italic">
                      "{selectedPostAnalytics.caption}"
                    </p>
                  </div>
                  <p className="text-[10px] text-zinc-400 font-mono">Postado em {new Date(selectedPostAnalytics.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="bg-white/5 p-4 rounded-2xl border border-white/8 flex flex-col gap-3 shadow-md">
                <p className="text-xs font-bold text-zinc-200">Detalhamento de Alcance por Canal</p>
                
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] text-zinc-300 font-medium">
                    <span>Guia Explorar Instagram / IA</span>
                    <span className="font-bold text-emerald-400">{selectedPostAnalytics.reachDetails.explore}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div style={{ width: `${selectedPostAnalytics.reachDetails.explore}%` }} className="h-full bg-emerald-500 rounded-full" />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] text-zinc-300 font-medium">
                    <span>Feed Orgânico (Fidelidade Seguidores)</span>
                    <span className="font-bold text-blue-400">{selectedPostAnalytics.reachDetails.home}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div style={{ width: `${selectedPostAnalytics.reachDetails.home}%` }} className="h-full bg-blue-500 rounded-full" />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] text-zinc-305 font-medium">
                    <span>Compartilhamento Físico & Direct</span>
                    <span className="font-bold text-pink-400">{selectedPostAnalytics.reachDetails.shares}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div style={{ width: `${selectedPostAnalytics.reachDetails.shares}%` }} className="h-full bg-pink-500 rounded-full" />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] text-zinc-300 font-medium">
                    <span>Tendências de Hashtags Ativas</span>
                    <span className="font-bold text-yellow-400">{selectedPostAnalytics.reachDetails.hashtags}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div style={{ width: `${selectedPostAnalytics.reachDetails.hashtags}%` }} className="h-full bg-yellow-500" />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center text-center gap-3 bg-purple-500/5 p-3.5 border border-purple-500/15 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-purple-400 shrink-0" />
                  <p className="text-[10px] text-zinc-300 text-left">
                    Seus posts são analisados por algoritmos fictícios. Continue gerando posts virais para atingir dobras de faturamento e marcas de fã-clubes!
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 w-full">
                <button
                  onClick={() => {
                    deletePost(selectedPostAnalytics.id);
                    audio.playClick();
                    setSelectedPostAnalytics(null);
                    onProfileChanged();
                  }}
                  className="w-full bg-red-600/20 hover:bg-red-600/45 border border-red-500/25 text-red-300 font-bold py-2.5 px-4 rounded-xl transition active:scale-98 cursor-pointer text-xs flex items-center justify-center gap-2 uppercase tracking-wider"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                  Excluir Vídeo/Post
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
