import React from "react";
import { Trophy, Award, TrendingUp, Sparkles, Flame, BarChart3, Star } from "lucide-react";
import { Profile } from "../types";
import { getProfiles, isFollowing, toggleFollow, setActiveProfileId, simulateOtherProfilesPeriodicGrowth } from "../utils/mockDb";
import { audio } from "../utils/audioHelper";

interface RankingsViewProps {
  activeProfile: Profile | null;
  onProfileSwitched: () => void;
  onViewProfile?: (username: string) => void;
}

type TabType = "popular" | "engaged" | "growth";

export default function RankingsView({ activeProfile, onProfileSwitched, onViewProfile }: RankingsViewProps) {
  const [profiles, setProfiles] = React.useState<Profile[]>([]);
  const [activeTab, setActiveTab] = React.useState<TabType>("popular");

  const sortProfiles = (list: Profile[], tab: TabType) => {
    const listCopy = [...list];
    if (tab === "popular") {
      return listCopy.sort((a, b) => b.followers - a.followers);
    } else if (tab === "engaged") {
      return listCopy.sort((a, b) => {
        const rateA = a.engagementRate !== undefined ? a.engagementRate : (a.totalLikes / Math.max(1, a.followers)) * 100;
        const rateB = b.engagementRate !== undefined ? b.engagementRate : (b.totalLikes / Math.max(1, b.followers)) * 100;
        return rateB - rateA;
      });
    } else {
      return listCopy.sort((a, b) => {
        const rateA = (a as any).growthRate || 0;
        const rateB = (b as any).growthRate || 0;
        return rateB - rateA;
      });
    }
  };

  const loadData = () => {
    const loaded = getProfiles();
    const sorted = sortProfiles(loaded, activeTab);
    setProfiles(sorted);
  };

  React.useEffect(() => {
    loadData();

    // Sync to backend real-time multiplayer updates
    const handleSync = () => {
      loadData();
    };
    window.addEventListener("fame_sim_db_sync", handleSync);

    const interval = setInterval(() => {
      const updated = simulateOtherProfilesPeriodicGrowth();
      const sorted = sortProfiles(updated, activeTab);
      setProfiles(sorted);
    }, 4000);

    return () => {
      window.removeEventListener("fame_sim_db_sync", handleSync);
      clearInterval(interval);
    };
  }, [activeProfile, activeTab]);

  const handleFollowToggle = (id: string, name: string) => {
    if (!activeProfile) {
      audio.playClick();
      return;
    }
    toggleFollow(activeProfile.id, id);
    audio.playFollowerSurge();
    loadData();
    onProfileSwitched();
  };

  return (
    <div className="w-full min-h-screen bg-transparent text-white p-6 pb-24 md:pl-72 md:pt-14 font-sans">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* Banner presentation */}
        <div className="glass-panel border border-white/10 rounded-3xl p-6 relative overflow-hidden shadow-xl shadow-purple-500/5">
          <div className="absolute right-0 top-0 w-32 h-32 bg-purple-600/10 blur-2xl rounded-full" />
          <div className="flex gap-4 items-center">
            <div className="bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-500 p-3.5 rounded-2xl shadow">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-lg md:text-xl font-black text-white uppercase tracking-wider font-display">Clube da Fama Real</h1>
              <p className="text-xs text-zinc-300">
                Classificação global de contas em tempo real. Interaja, comente e turbine suas métricas para disparar no topo das rankings!
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Filter Navigation Tabs */}
        <div className="grid grid-cols-3 gap-2 bg-white/5 p-1 rounded-2xl border border-white/5">
          <button
            onClick={() => { setActiveTab("popular"); audio.playClick(); }}
            className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "popular" 
                ? "bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow" 
                : "text-zinc-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <Star className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Mais</span> Populares
          </button>
          
          <button
            onClick={() => { setActiveTab("engaged"); audio.playClick(); }}
            className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "engaged" 
                ? "bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow" 
                : "text-zinc-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Melhor</span> Engajamento
          </button>

          <button
            onClick={() => { setActiveTab("growth"); audio.playClick(); }}
            className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "growth" 
                ? "bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow" 
                : "text-zinc-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <Flame className="w-3.5 h-3.5" /> Crescimento <span className="hidden sm:inline">Rápido</span>
          </button>
        </div>

        {/* Global Statistics Summary and ranking list */}
        <div className="flex flex-col gap-4 glass-panel border border-white/10 p-4 rounded-3xl shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 w-full pb-3 px-2 font-display">
            <h2 className="text-zinc-200 text-sm font-bold flex items-center gap-1.5 uppercase tracking-wide">
              <Award className="w-4 h-4 text-purple-400" /> 
              {activeTab === "popular" ? "TOP CANAIS POR SEGUIDORES" : 
               activeTab === "engaged" ? "CANAIS COM MAIOR ENGAJAMENTO" : "LÍDERES DE VELOCIDADE VIRAL"}
            </h2>
            <span className="text-[10px] text-purple-300 bg-white/5 border border-white/5 px-2 py-1 rounded-md font-mono">
              {activeProfile ? `@${activeProfile.username}` : "no account"}
            </span>
          </div>

          <div className="space-y-2 mt-1">
            {profiles.map((prof, index) => {
              const isMe = activeProfile ? prof.id === activeProfile.id : false;
              const followingHim = activeProfile ? isFollowing(activeProfile.id, prof.id) : false;

              const engagement = prof.engagementRate !== undefined 
                ? prof.engagementRate 
                : parseFloat(((prof.totalLikes / Math.max(1, prof.followers)) * 100).toFixed(1));

              const growth = (prof as any).growthRate || 1.1;

              return (
                <div 
                  key={prof.id}
                  className={`flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl border transition duration-200 gap-4 ${
                    isMe 
                      ? "bg-purple-500/15 border-purple-500/40 shadow-inner" 
                      : "bg-white/5 border-white/5 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3.5 w-full sm:w-auto">
                    {/* Rank Number */}
                    <span className={`text-md font-mono font-black w-6 text-center shrink-0 ${
                      index === 0 ? "text-yellow-400 text-lg" : 
                      index === 1 ? "text-zinc-300 text-md" : 
                      index === 2 ? "text-amber-500 text-sm" : "text-zinc-500 text-xs"
                    }`}>
                      #{index + 1}
                    </span>

                    <img
                      src={prof.avatar}
                      alt={prof.username}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover shrink-0 bg-white/5 ring-2 ring-white/15 cursor-pointer hover:scale-105 transition"
                      onClick={() => onViewProfile && onViewProfile(prof.username)}
                    />

                    <div className="min-w-0 text-left">
                      <div className="flex items-center gap-1 mt-0.5 font-display flex-wrap">
                        <p 
                          className="text-sm font-bold text-white truncate cursor-pointer hover:underline"
                          onClick={() => onViewProfile && onViewProfile(prof.username)}
                        >
                          {prof.fullName}
                        </p>
                        {prof.verified && (
                          <span 
                            className="bg-blue-500 text-white rounded-full p-0.5 text-[8px] flex items-center justify-center w-3.5 h-3.5 shadow-md font-extrabold" 
                            title="Selo Verificado Oficial"
                          >
                            ✓
                          </span>
                        )}
                        {isMe && (
                          <span className="text-[9px] bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold px-1.5 py-0.5 rounded leading-none">Você</span>
                        )}
                      </div>
                      <p 
                        className="text-xs text-zinc-350 font-mono cursor-pointer hover:text-pink-400 transition"
                        onClick={() => onViewProfile && onViewProfile(prof.username)}
                      >
                        @{prof.username}
                      </p>
                    </div>
                  </div>

                  {/* Followers summary numbers details */}
                  <div className="flex items-center gap-6 justify-between w-full sm:w-auto">
                    
                    {/* Metric Column depending on active tab */}
                    {activeTab === "popular" && (
                      <div className="text-left sm:text-right min-w-[70px]">
                        <p className="text-sm font-black text-white font-mono leading-none">
                          {prof.followers >= 1000000 
                            ? `${(prof.followers / 1000000).toFixed(2)}M` 
                            : prof.followers.toLocaleString()
                          }
                        </p>
                        <p className="text-[9px] text-zinc-400 mt-1 uppercase tracking-wide">Seguidores</p>
                      </div>
                    )}

                    {activeTab === "engaged" && (
                      <div className="text-left sm:text-right min-w-[70px]">
                        <p className="text-sm font-black text-pink-400 font-mono leading-none">
                          {engagement.toFixed(1)}%
                        </p>
                        <p className="text-[9px] text-zinc-400 mt-1 uppercase tracking-wide">Engajamento</p>
                      </div>
                    )}

                    {activeTab === "growth" && (
                      <div className="text-left sm:text-right min-w-[70px]">
                        <p className="text-sm font-black text-emerald-400 font-mono leading-none">
                          +{growth.toFixed(1)}%
                        </p>
                        <p className="text-[9px] text-zinc-400 mt-1 uppercase tracking-wide">Crescimento</p>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Action follow toggling directly inside ranks */}
                      {!isMe && (
                        <button
                          onClick={() => handleFollowToggle(prof.id, prof.username)}
                          className={`text-xs px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer ${
                            followingHim 
                              ? "bg-white/5 text-zinc-355 border-white/10 hover:text-red-400 hover:bg-red-500/5 hover:border-red-500/20" 
                              : "bg-gradient-to-tr from-purple-600 to-pink-500 border-transparent text-white hover:brightness-110 shadow-sm"
                          }`}
                        >
                          {followingHim ? "Seguindo" : "+ Seguir"}
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

        {/* Global info metrics explanation box */}
        <div className="glass-card border border-white/5 rounded-3xl p-5 flex items-start gap-3 shadow-md text-left">
          <div className="bg-teal-500/10 text-teal-400 p-2 rounded-xl shadow-inner">
            <TrendingUp className="w-5 h-5 text-teal-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-display">Como funciona o ecossistema de seguidores?</h4>
            <p className="text-xs text-zinc-300 leading-relaxed mt-1 border-white/5">
              Todos os canais se enxergam de forma cruzada! Se você seguir outras contas reais, as métricas deles se atualizam em tempo real. Se você mudar a simulação para eles, eles verão suas ações.
              <br />
              <b className="text-purple-300">Como conseguir o Selo Azul?</b> Atinja ou supere **10,000,000 (10M) de seguidores** para o selo azul automático de verificação oficial!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
