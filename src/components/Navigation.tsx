import React from "react";
import { Home, Compass, Trophy, PlusSquare, Bell, User, RefreshCw, Sparkles, MessageSquare, ShoppingBag, Search, Crown } from "lucide-react";
import { Profile } from "../types";
import { getOwnedProfiles, getActiveProfile, setActiveProfileId, getOwnedProfileIds, deleteAllAccounts } from "../utils/mockDb";
import { audio } from "../utils/audioHelper";

interface NavigationProps {
  currentTab: string;
  setTab: (tab: string) => void;
  activeProfile: Profile | null;
  onProfileSwitched: () => void;
  unreadCount: number;
  openCreateModal: () => void;
}

export default function Navigation({
  currentTab,
  setTab,
  activeProfile,
  onProfileSwitched,
  unreadCount,
  openCreateModal
}: NavigationProps) {
  const [showSwitchDropdown, setShowSwitchDropdown] = React.useState(false);
  const profiles = getOwnedProfiles();

  const handleSwitchProfile = (id: string) => {
    setActiveProfileId(id);
    setShowSwitchDropdown(false);
    audio.playClick();
    onProfileSwitched();
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-64 glass-panel border-r border-white/10 p-6 text-white justify-between z-30 shadow-2xl">
        <div className="flex flex-col gap-8 w-full">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3 px-2 py-4">
            <div className="bg-gradient-to-tr from-pink-600 via-purple-600 to-yellow-500 p-2 rounded-xl shadow-lg ring-1 ring-white/10 animate-pulse">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent font-display">
                Instafdm <span className="text-xs bg-red-600 text-white font-semibold ml-1 px-1.5 py-0.5 rounded-full uppercase">AI</span>
              </h1>
              <p className="text-[10px] text-zinc-400 tracking-wider uppercase font-mono">Simulador de Vídeos</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            <button
              onClick={() => { setTab("feed"); audio.playClick(); }}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium border ${
                currentTab === "feed" ? "bg-white/10 border-white/15 text-white shadow-lg font-semibold" : "text-zinc-400 border-transparent hover:bg-white/5 hover:text-white"
              }`}
            >
              <Home className="w-5 h-5 text-purple-400" />
              <span>Feed Reels</span>
            </button>

            <button
              onClick={() => { setTab("trends"); audio.playClick(); }}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium border ${
                currentTab === "trends" ? "bg-white/10 border-white/15 text-white shadow-lg font-semibold" : "text-zinc-400 border-transparent hover:bg-white/5 hover:text-white"
              }`}
            >
              <Compass className="w-5 h-5 text-pink-400" />
              <span>Algoritmo & Trends</span>
            </button>

            <button
              onClick={() => { setTab("rankings"); audio.playClick(); }}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium border ${
                currentTab === "rankings" ? "bg-white/10 border-white/15 text-white shadow-lg font-semibold" : "text-zinc-400 border-transparent hover:bg-white/5 hover:text-white"
              }`}
            >
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span>Ranking Geral</span>
            </button>

            <button
              onClick={() => { setTab("team-rankings"); audio.playClick(); }}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium border ${
                currentTab === "team-rankings" ? "bg-white/10 border-white/15 text-white shadow-lg font-semibold" : "text-zinc-400 border-transparent hover:bg-white/5 hover:text-white"
              }`}
            >
              <Crown className="w-5 h-5 text-yellow-405 animate-pulse" />
              <span>🏆 Ranking de Times</span>
            </button>

            <button
              onClick={() => { setTab("search"); audio.playClick(); }}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium border ${
                currentTab === "search" ? "bg-white/10 border-white/15 text-white shadow-lg font-semibold" : "text-zinc-400 border-transparent hover:bg-white/5 hover:text-white"
              }`}
            >
              <Search className="w-5 h-5 text-pink-500" />
              <span>Buscar Criadores</span>
            </button>

            <button
              onClick={() => { openCreateModal(); audio.playClick(); }}
              className="flex items-center gap-4 px-4 py-3 rounded-xl text-yellow-300 hover:bg-yellow-500/10 hover:text-yellow-250 transition duration-200 text-sm font-medium border border-yellow-500/20 bg-yellow-500/5 mt-2 shadow-sm"
            >
              <PlusSquare className="w-5 h-5 text-yellow-400 animate-pulse" />
              <span className="font-semibold">Novo Post (Viral)</span>
            </button>

            <button
              onClick={() => { setTab("notifications"); audio.playClick(); }}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium relative border ${
                currentTab === "notifications" ? "bg-white/10 border-white/15 text-white shadow-lg font-semibold" : "text-zinc-400 border-transparent hover:bg-white/5 hover:text-white"
              }`}
            >
              <Bell className="w-5 h-5 text-teal-400" />
              <span>Notificações</span>
              {unreadCount > 0 && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-bounce shadow-md">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => { setTab("chats"); audio.playClick(); }}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium border ${
                currentTab === "chats" ? "bg-white/10 border-white/15 text-white shadow-lg font-semibold" : "text-zinc-400 border-transparent hover:bg-white/5 hover:text-white"
              }`}
            >
              <MessageSquare className="w-5 h-5 text-pink-500" />
              <span>Directs (Chats)</span>
            </button>

            <button
              onClick={() => { setTab("shop"); audio.playClick(); }}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium border ${
                currentTab === "shop" ? "bg-white/10 border-white/15 text-white shadow-lg font-semibold" : "text-zinc-400 border-transparent hover:bg-white/5 hover:text-white"
              }`}
            >
              <ShoppingBag className="w-5 h-5 text-emerald-400" />
              <span>Loja Instafdm</span>
            </button>

            <button
              onClick={() => { setTab("profile"); audio.playClick(); }}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium border ${
                currentTab === "profile" ? "bg-white/10 border-white/15 text-white shadow-lg font-semibold" : "text-zinc-400 border-transparent hover:bg-white/5 hover:text-white"
              }`}
            >
              <User className="w-5 h-5 text-blue-400" />
              <span>Meu Perfil</span>
            </button>
          </nav>
        </div>

        {/* Profile Switcher (Sidebar footer) */}
        <div className="relative mt-auto border-t border-white/10 pt-6">
          {activeProfile ? (
            <button
              onClick={() => { setShowSwitchDropdown(!showSwitchDropdown); audio.playClick(); }}
              className="flex items-center justify-between w-full p-2.5 hover:bg-white/5 border border-transparent hover:border-white/10 rounded-xl transition duration-200 text-left"
            >
              <div className="flex items-center gap-3">
                <img
                  src={activeProfile.avatar}
                  alt={activeProfile.username}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full ring-2 ring-purple-600/50 bg-zinc-900 object-cover"
                />
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold truncate flex items-center gap-1 text-white">
                    @{activeProfile.username}
                    {activeProfile.verified && <span className="text-blue-400 select-none">✓</span>}
                  </p>
                  <p className="text-[10px] text-emerald-400 font-medium font-mono font-display">
                    {activeProfile.followers >= 1000000 
                      ? `${(activeProfile.followers / 1000000).toFixed(1)}M seguidores` 
                      : `${(activeProfile.followers / 1000).toFixed(0)}K seguidores`
                    }
                  </p>
                </div>
              </div>
              <RefreshCw className="w-4 h-4 text-zinc-500 hover:text-white transition rotate-180" />
            </button>
          ) : (
            <button
              onClick={() => { setShowSwitchDropdown(!showSwitchDropdown); audio.playClick(); }}
              className="flex items-center justify-between w-full p-2.5 bg-yellow-500/10 hover:bg-yellow-500/15 border border-yellow-500/20 rounded-xl transition duration-200 text-left animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-black text-zinc-400 font-mono">
                  GUEST
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-yellow-350">no account</p>
                  <p className="text-[10px] text-zinc-400 font-mono">Selecionar perfil</p>
                </div>
              </div>
              <RefreshCw className="w-4 h-4 text-zinc-400 hover:text-white transition rotate-180" />
            </button>
          )}

          {showSwitchDropdown && (
            <div className="absolute left-0 bottom-16 w-full glass-panel-heavy border border-white/15 rounded-xl shadow-2xl p-2 z-40 max-h-52 overflow-y-auto">
              <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold px-2 py-1 border-b border-white/10">Mudar de Perfil</p>
              {profiles.map((p) => {
                const isSelected = activeProfile && p.id === activeProfile.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSwitchProfile(p.id)}
                    className={`flex items-center gap-3 w-full p-2 hover:bg-white/10 rounded-lg transition duration-150 text-left ${isSelected ? "bg-white/10 border-l-2 border-purple-500" : ""}`}
                  >
                    <img src={p.avatar} alt={p.username} referrerPolicy="no-referrer" className="w-7 h-7 rounded-full bg-zinc-900 object-cover" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate text-white">
                        @{p.username} {p.verified && <span className="text-blue-400 text-[10px]">✓</span>}
                      </p>
                      <p className="text-[10px] text-zinc-400">{(p.followers / 1000).toFixed(0)}K seguidores</p>
                    </div>
                  </button>
                );
              })}
              
              {activeProfile && (
                <button
                  onClick={() => {
                    localStorage.removeItem("fame_sim_active_profile_id");
                    localStorage.setItem("fame_sim_guest_mode", "true");
                    setShowSwitchDropdown(false);
                    audio.playClick();
                    onProfileSwitched();
                  }}
                  className="flex items-center gap-3 w-full p-2 hover:bg-red-500/15 rounded-lg transition duration-150 text-left border-t border-white/5 mt-1 text-red-400"
                >
                  <div className="w-7 h-7 rounded-full bg-red-950/40 border border-red-500/20 flex items-center justify-center text-xs">🚪</div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-red-400 truncate">Desconectar (Sem Conta)</p>
                  </div>
                </button>
              )}

              {getOwnedProfileIds().length > 0 && (
                <button
                  onClick={() => {
                    if (confirm("Deseja mesmo excluir TODAS as suas contas e publicações? Isso apagará seus dados e te tornará um visitante/guest.")) {
                      deleteAllAccounts();
                      setShowSwitchDropdown(false);
                      audio.playClick();
                      onProfileSwitched();
                    }
                  }}
                  className="flex items-center gap-3 w-full p-2 hover:bg-red-600/20 rounded-lg transition duration-150 text-left border-t border-white/5 mt-1 text-red-500 font-bold"
                  title="Apaga todas as suas contas de uma só vez"
                >
                  <div className="w-7 h-7 rounded-full bg-red-950/60 border border-red-500/30 flex items-center justify-center text-xs">🗑️</div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-red-450 leading-tight">Remover Todas as Contas</p>
                  </div>
                </button>
              )}

              {!activeProfile && (
                <button
                  onClick={() => {
                    localStorage.setItem("fame_sim_guest_mode", "false");
                    setShowSwitchDropdown(false);
                    audio.playClick();
                    onProfileSwitched();
                  }}
                  className="flex items-center gap-3 w-full p-2.5 hover:bg-purple-500/15 rounded-lg transition duration-150 text-left border-t border-white/5 mt-1 text-purple-300 font-bold"
                >
                  <div className="w-7 h-7 rounded-full bg-purple-950/40 border border-purple-500/20 flex items-center justify-center text-xs">🔑</div>
                  <div className="min-w-0">
                    <p className="text-xs truncate">Logar / Criar Conta</p>
                  </div>
                </button>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Top Bar (Header with Swapper) */}
      <header className="md:hidden flex items-center justify-between glass-panel-heavy border-b border-white/10 text-white p-4 fixed top-0 w-full z-30 shadow-lg">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-pink-600 to-yellow-500 p-1 rounded-lg">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-sm tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent font-display">Instafdm AI</span>
        </div>

        <div className="relative">
          {activeProfile ? (
            <button
              onClick={() => { setShowSwitchDropdown(!showSwitchDropdown); audio.playClick(); }}
              className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-xs text-zinc-300 font-medium hover:text-white hover:bg-white/10 transition"
            >
              <img src={activeProfile.avatar} alt={activeProfile.username} referrerPolicy="no-referrer" className="w-4 h-4 rounded-full bg-zinc-850" />
              <span className="truncate max-w-[100px]">@{activeProfile.username}</span>
              <RefreshCw className="w-3 h-3 text-zinc-500" />
            </button>
          ) : (
            <button
              onClick={() => { setShowSwitchDropdown(!showSwitchDropdown); audio.playClick(); }}
              className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/25 px-3 py-1.5 rounded-full text-xs text-yellow-350 font-medium hover:bg-yellow-500/20 transition animate-pulse"
            >
              <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
              <span className="truncate max-w-[100px]">Sem conta</span>
              <RefreshCw className="w-3 h-3 text-zinc-500" />
            </button>
          )}

          {showSwitchDropdown && (
            <div className="absolute right-0 top-10 w-48 glass-panel-heavy border border-white/15 rounded-xl shadow-2xl p-1 z-40 max-h-48 overflow-y-auto">
              <p className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold px-2 py-1.5 border-b border-white/10">Trocar de Perfil</p>
              {profiles.map((p) => {
                const isSelected = activeProfile && p.id === activeProfile.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSwitchProfile(p.id)}
                    className={`flex items-center gap-2 w-full p-2.5 hover:bg-white/10 rounded-lg transition text-left ${isSelected ? "bg-white/10 text-purple-400" : "text-white"}`}
                  >
                    <img src={p.avatar} alt={p.username} referrerPolicy="no-referrer" className="w-6 h-6 rounded-full bg-zinc-900" />
                    <span className="text-xs font-semibold truncate block">@{p.username}</span>
                  </button>
                );
              })}

              {activeProfile && (
                <button
                  onClick={() => {
                    localStorage.removeItem("fame_sim_active_profile_id");
                    localStorage.setItem("fame_sim_guest_mode", "true");
                    setShowSwitchDropdown(false);
                    audio.playClick();
                    onProfileSwitched();
                  }}
                  className="flex items-center gap-2 w-full p-2.5 hover:bg-red-500/10 rounded-lg transition text-left border-t border-white/5 mt-1 text-red-400 font-bold"
                >
                  <span>🚪</span>
                  <span className="text-xs truncate block">Desconectar</span>
                </button>
              )}

              {getOwnedProfileIds().length > 0 && (
                <button
                  onClick={() => {
                    if (confirm("Deseja mesmo excluir TODAS as suas contas e publicações? Isso apagará seus dados e te tornará um visitante/guest.")) {
                      deleteAllAccounts();
                      setShowSwitchDropdown(false);
                      audio.playClick();
                      onProfileSwitched();
                    }
                  }}
                  className="flex items-center gap-2 w-full p-2.5 hover:bg-red-650/20 rounded-lg transition text-left border-t border-white/5 mt-1 text-red-400 font-bold"
                >
                  <span>🗑️</span>
                  <span className="text-xs truncate block text-red-400">Apagar Todas as Contas</span>
                </button>
              )}

              {!activeProfile && (
                <button
                  onClick={() => {
                    localStorage.setItem("fame_sim_guest_mode", "false");
                    setShowSwitchDropdown(false);
                    audio.playClick();
                    onProfileSwitched();
                  }}
                  className="flex items-center gap-2 w-full p-2.5 hover:bg-purple-500/10 rounded-lg transition text-left border-t border-white/5 mt-1 text-purple-400 font-bold"
                >
                  <span>🔑</span>
                  <span className="text-xs truncate block">Logar / Criar</span>
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full glass-panel-heavy border-t border-white/10 text-zinc-400 flex items-center justify-around py-3 z-30 shadow-xl">
        <button
          onClick={() => { setTab("feed"); audio.playClick(); }}
          className={`flex flex-col items-center gap-0.5 ${currentTab === "feed" ? "text-white font-bold" : "hover:text-white"}`}
        >
          <Home className="w-5 h-5 text-purple-400" />
          <span className="text-[9px] font-medium scale-90">Reels</span>
        </button>

        <button
          onClick={() => { setTab("trends"); audio.playClick(); }}
          className={`flex flex-col items-center gap-0.5 ${currentTab === "trends" ? "text-white font-bold" : "hover:text-white"}`}
        >
          <Compass className="w-5 h-5 text-pink-400" />
          <span className="text-[9px] font-medium scale-90">Tendências</span>
        </button>

        <button
          onClick={() => { setTab("shop"); audio.playClick(); }}
          className={`flex flex-col items-center gap-0.5 ${currentTab === "shop" ? "text-white font-bold" : "hover:text-white"}`}
        >
          <ShoppingBag className="w-5 h-5 text-emerald-400" />
          <span className="text-[9px] font-medium scale-90">Loja</span>
        </button>

        <button
          onClick={() => { setTab("search"); audio.playClick(); }}
          className={`flex flex-col items-center gap-0.5 ${currentTab === "search" ? "text-white font-bold" : "hover:text-white"}`}
        >
          <Search className="w-5 h-5 text-pink-500" />
          <span className="text-[9px] font-medium scale-90">Buscar</span>
        </button>

        <button
          onClick={() => { openCreateModal(); audio.playClick(); }}
          className="flex flex-col items-center justify-center p-2 bg-gradient-to-tr from-pink-600 via-purple-600 to-yellow-500 rounded-full text-white shadow-lg shadow-pink-650/30 active:scale-90 transition -translate-y-3 border-4 border-black"
        >
          <PlusSquare className="w-5 h-5 text-white" />
        </button>

        <button
          onClick={() => { setTab("rankings"); audio.playClick(); }}
          className={`flex flex-col items-center gap-0.5 ${currentTab === "rankings" ? "text-white font-bold" : "hover:text-white"}`}
        >
          <Trophy className="w-5 h-5 text-yellow-500" />
          <span className="text-[9px] font-medium scale-90">Rank</span>
        </button>

        <button
          onClick={() => { setTab("team-rankings"); audio.playClick(); }}
          className={`flex flex-col items-center gap-0.5 ${currentTab === "team-rankings" ? "text-white font-bold" : "hover:text-white"}`}
        >
          <Crown className="w-5 h-5 text-yellow-400" />
          <span className="text-[9px] font-medium scale-90">Times</span>
        </button>

        <button
          onClick={() => { setTab("notifications"); audio.playClick(); }}
          className={`flex flex-col items-center gap-0.5 relative ${currentTab === "notifications" ? "text-white font-bold" : "hover:text-white"}`}
        >
          <Bell className="w-5 h-5 text-teal-400" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 bg-red-650 w-2.5 h-2.5 rounded-full animate-ping" />
          )}
          <span className="text-[9px] font-medium scale-90">Avisos</span>
        </button>

        <button
          onClick={() => { setTab("chats"); audio.playClick(); }}
          className={`flex flex-col items-center gap-0.5 ${currentTab === "chats" ? "text-white font-bold" : "hover:text-white"}`}
        >
          <MessageSquare className="w-5 h-5 text-pink-550" />
          <span className="text-[9px] font-medium scale-90">Chats</span>
        </button>

        <button
          onClick={() => { setTab("profile"); audio.playClick(); }}
          className={`flex flex-col items-center gap-0.5 ${currentTab === "profile" ? "text-white font-bold" : "hover:text-white"}`}
        >
          <User className="w-5 h-5 text-blue-400" />
          <span className="text-[9px] font-medium scale-90">Perfil</span>
        </button>
      </nav>
    </>
  );
}
