import React from "react";
import { Search, UserPlus, UserMinus, MessageSquare, ExternalLink, Flame, Trophy, Award, Sparkles } from "lucide-react";
import { Profile } from "../types";
import { getProfiles, isFollowing, toggleFollow } from "../utils/mockDb";
import { audio } from "../utils/audioHelper";

interface SearchViewProps {
  activeProfile: Profile | null;
  onProfileSwitched: () => void;
  onViewProfile?: (username: string) => void;
  onSendMessage?: (partnerId: string) => void;
}

export default function SearchView({
  activeProfile,
  onProfileSwitched,
  onViewProfile,
  onSendMessage
}: SearchViewProps) {
  const [profiles, setProfiles] = React.useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");

  const loadData = () => {
    const all = getProfiles();
    // Exclude Charlie Football Club / charlie_fc just to be absolutely sure they never show in general ranking or searching!
    const filtered = all.filter(p => p && p.id !== "user_charlie_football_club" && p.username !== "charlie_fc");
    setProfiles(filtered);
  };

  React.useEffect(() => {
    loadData();

    // Listen to real-time syncs
    const handleSync = () => {
      loadData();
    };
    window.addEventListener("fame_sim_db_sync", handleSync);
    return () => window.removeEventListener("fame_sim_db_sync", handleSync);
  }, []);

  const handleFollowToggle = (id: string) => {
    if (!activeProfile) {
      audio.playClick();
      alert("Selecione ou crie um perfil ativo primeiro para seguir outras contas!");
      return;
    }
    toggleFollow(activeProfile.id, id);
    audio.playFollowerSurge();
    loadData();
    onProfileSwitched();
  };

  // Filtered matching profiles
  const matchingProfiles = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase().replace(/^@/, "");
    if (!query) {
      // Behave like Instagram explore/suggestions if empty: return all other users
      return profiles.filter(p => !activeProfile || p.id !== activeProfile.id);
    }
    return profiles.filter(p => 
      p.username.toLowerCase().includes(query) ||
      p.fullName.toLowerCase().includes(query) ||
      p.bio.toLowerCase().includes(query)
    );
  }, [profiles, searchQuery, activeProfile]);

  return (
    <div className="w-full min-h-screen bg-transparent text-white p-6 pb-24 md:pl-72 md:pt-14 font-sans">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* Banner presentation */}
        <div className="glass-panel border border-white/10 rounded-3xl p-6 relative overflow-hidden shadow-xl shadow-purple-500/5">
          <div className="absolute right-0 top-0 w-32 h-32 bg-pink-600/10 blur-2xl rounded-full" />
          <div className="flex gap-4 items-center">
            <div className="bg-gradient-to-tr from-pink-500 to-purple-600 p-3.5 rounded-2xl shadow">
              <Search className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-lg md:text-xl font-black text-white uppercase tracking-wider font-display">Busca de Criadores</h1>
              <p className="text-xs text-zinc-300">
                Explore o ecossistema. Pesquise contas reais, envie mensagens diretas, acompanhe conteúdos e engaje com a nossa comunidade de criadores!
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar Input Container */}
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-zinc-400">
            <Search className="w-5 h-5 text-purple-400" />
          </div>
          <input
            type="text"
            placeholder="Pesquise por @username, nome de exibição ou tag na bio..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-zinc-950/60 border border-white/10 rounded-2xl text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 transition text-sm font-medium shadow-inner"
          />
          {searchQuery && (
            <button 
              onClick={() => { setSearchQuery(""); audio.playClick(); }} 
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white transition font-bold"
            >
              Limpar
            </button>
          )}
        </div>

        {/* Dynamic List Head Label */}
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-display">
            {searchQuery ? `Resultados da Pesquisa (${matchingProfiles.length})` : "Sugestões de Criadores"}
          </span>
          {activeProfile && (
            <span className="text-[10px] text-pink-300 bg-white/5 border border-white/5 px-2.5 py-1 rounded-md font-mono">
              Pesquisando como @{activeProfile.username}
            </span>
          )}
        </div>

        {/* Matching list of results */}
        <div className="grid grid-cols-1 gap-3.5">
          {matchingProfiles.length > 0 ? (
            matchingProfiles.map((p) => {
              const isMe = activeProfile ? p.id === activeProfile.id : false;
              const followingHim = activeProfile ? isFollowing(activeProfile.id, p.id) : false;

              return (
                <div 
                  key={p.id}
                  className={`flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl border transition duration-200 gap-4 ${
                    isMe 
                      ? "bg-purple-500/15 border-purple-500/40 shadow-inner" 
                      : "bg-white/5 border-white/5 hover:bg-white/10"
                  }`}
                >
                  {/* Left user identity card info */}
                  <div className="flex items-center gap-3.5 w-full sm:w-auto text-left">
                    <img
                      src={p.avatar}
                      alt={p.username}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover shrink-0 bg-white/5 ring-2 ring-white/15 cursor-pointer hover:scale-105 transition"
                      onClick={() => onViewProfile && onViewProfile(p.username)}
                    />

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button 
                          className="text-sm font-bold text-white hover:underline text-left leading-normal"
                          onClick={() => onViewProfile && onViewProfile(p.username)}
                        >
                          {p.fullName}
                        </button>
                        {p.verified && (
                          <span 
                            className="bg-blue-500 text-white rounded-full p-0.5 text-[8px] flex items-center justify-center w-3.5 h-3.5 shadow font-extrabold" 
                            title="Verificado Oficial"
                          >
                            ✓
                          </span>
                        )}
                        {isMe && (
                          <span className="text-[8px] bg-gradient-to-r from-purple-600 to-pink-500 text-white font-extrabold px-1.5 py-0.5 rounded uppercase font-mono">Você</span>
                        )}
                      </div>
                      <p 
                        className="text-xs text-purple-300 font-mono cursor-pointer hover:text-pink-400 select-all"
                        onClick={() => onViewProfile && onViewProfile(p.username)}
                      >
                        @{p.username}
                      </p>
                      {p.bio && (
                        <p className="text-xs text-zinc-400 truncate max-w-[280px] sm:max-w-md mt-0.5" title={p.bio}>
                          {p.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Operational utility buttons: follow, message, view published content */}
                  <div className="flex items-center gap-4 justify-between sm:justify-end w-full sm:w-auto shrink-0 border-t sm:border-t-0 border-white/5 pt-3 sm:pt-0">
                    
                    {/* Follower Count info info info */}
                    <div className="text-left sm:text-right px-1">
                      <p className="text-xs font-black text-white font-mono">
                        {p.followers >= 1000000 
                          ? `${(p.followers / 1000000).toFixed(2)}M` 
                          : p.followers.toLocaleString()
                        }
                      </p>
                      <p className="text-[9px] text-zinc-400 uppercase tracking-widest leading-none mt-1">Seguidores</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* View Published Content button */}
                      <button
                        onClick={() => { audio.playClick(); onViewProfile && onViewProfile(p.username); }}
                        className="p-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white rounded-xl border border-white/5 transition"
                        title="Ver publicações e conteúdos"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>

                      {/* Send Direct Message button */}
                      {activeProfile && !isMe && (
                        <button
                          onClick={() => { audio.playClick(); onSendMessage && onSendMessage(p.id); }}
                          className="p-2.5 bg-white/5 hover:bg-pink-500/20 text-zinc-350 hover:text-pink-300 rounded-xl border border-white/5 transition"
                          title="Enviar mensagem direta"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                      )}

                      {/* Direct Follow toggle */}
                      {!isMe && (
                        <button
                          onClick={() => handleFollowToggle(p.id)}
                          className={`text-xs px-4 py-2.5 rounded-xl font-bold transition-all border shrink-0 cursor-pointer ${
                            followingHim 
                              ? "bg-white/5 text-zinc-350 border-white/10 hover:text-red-400 hover:bg-red-500/5 hover:border-red-500/10" 
                              : "bg-gradient-to-tr from-purple-600 to-pink-500 border-transparent text-white hover:brightness-110 shadow-sm"
                          }`}
                        >
                          {followingHim ? "Seguindo" : "Seguir"}
                        </button>
                      )}
                    </div>

                  </div>
                </div>
              );
            })
          ) : (
            <div className="glass-card border border-white/5 rounded-3xl p-12 text-center flex flex-col items-center gap-3.5">
              <div className="bg-white/5 p-4 rounded-full border border-white/5">
                <Search className="w-8 h-8 text-zinc-500 animate-bounce" />
              </div>
              <div>
                <p className="text-sm font-bold text-white uppercase tracking-wider font-display">Nenhum criador encontrado</p>
                <p className="text-xs text-zinc-400 mt-1">Não encontramos nenhum perfil correspondendo a "{searchQuery}"</p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
