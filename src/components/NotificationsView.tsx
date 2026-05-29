import React from "react";
import { Bell, Heart, MessageCircle, UserPlus, Flame, Trash2, ShieldCheck, Sparkles } from "lucide-react";
import { Notification } from "../types";
import { getNotifications, markNotificationsAsRead, getActiveProfile } from "../utils/mockDb";
import { audio } from "../utils/audioHelper";

export default function NotificationsView() {
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const activeProfile = getActiveProfile();

  const loadData = () => {
    if (!activeProfile) return;
    setNotifications(getNotifications());
    // Mark as read in localStorage
    markNotificationsAsRead();
  };

  React.useEffect(() => {
    loadData();
  }, []);

  if (!activeProfile) {
    return (
      <div className="w-full min-h-screen bg-transparent text-white p-6 pb-24 md:pl-72 md:pt-14 flex items-center justify-center select-none">
        <div className="w-full max-w-sm glass-panel-heavy rounded-3xl p-8 shadow-2xl relative overflow-hidden flex flex-col items-center gap-6 border border-white/10 text-center">
          <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-rose-500/10 blur-3xl rounded-full" />

          <div className="bg-gradient-to-tr from-yellow-500 via-amber-500 to-rose-500 p-3.5 rounded-2xl shadow-lg ring-1 ring-white/10">
            <Bell className="w-8 h-8 text-white animate-pulse" />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-wider font-display mt-3 bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            no account
          </h2>
          <p className="text-sm text-zinc-350 leading-relaxed">
            Seu feed de alertas de fãs está inativo por falta de um perfil.
          </p>
          <p className="text-xs text-zinc-405 leading-relaxed">
            Crie sua conta de influenciador fictício na aba <strong>Meu Perfil</strong> ou use o seletor rápido para experimentar as contas pré-existentes e ver as interações em tempo real!
          </p>
        </div>
      </div>
    );
  }

  const handleClearAll = () => {
    if (confirm("Deseja apagar o histórico de alertas do simulador?")) {
      localStorage.setItem("fame_sim_notifications", JSON.stringify([]));
      audio.playClick();
      setNotifications([]);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "like":
        return (
          <div className="bg-red-500/10 text-red-500 p-2 rounded-xl shrink-0">
            <Heart className="w-4 h-4 fill-current" />
          </div>
        );
      case "comment":
        return (
          <div className="bg-blue-500/10 text-blue-400 p-2 rounded-xl shrink-0">
            <MessageCircle className="w-4 h-4" />
          </div>
        );
      case "follow":
        return (
          <div className="bg-emerald-500/10 text-emerald-400 p-2 rounded-xl shrink-0">
            <UserPlus className="w-4 h-4" />
          </div>
        );
      case "viral":
        return (
          <div className="bg-purple-600/10 text-purple-400 p-2 rounded-xl shrink-0 animate-pulse">
            <Flame className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="bg-zinc-800 text-zinc-400 p-2 rounded-xl shrink-0">
            <Bell className="w-4 h-4" />
          </div>
        );
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent text-white p-6 pb-24 md:pl-72 md:pt-14">
      <div className="max-w-xl mx-auto flex flex-col gap-6">
        
        {/* Banner presentation with cleaner controls */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="glass-card p-2.5 rounded-xl border border-white/10 shadow-sm">
              <Bell className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h1 className="text-md font-black uppercase tracking-wider text-white font-display">Alertas de Fama</h1>
              <p className="text-[10px] text-zinc-300 font-medium">Métricas analíticas de interações em tempo real</p>
            </div>
          </div>

          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-zinc-200 hover:text-red-400 font-semibold text-xs transition flex items-center gap-1 bg-white/5 hover:bg-red-500/10 px-3 py-2 rounded-xl border border-white/10 hover:border-red-500/20 shadow-sm"
            >
              <Trash2 className="w-3.5 h-3.5" /> Limpar Alertas
            </button>
          )}
        </div>

        {/* Notifications feed list */}
        <div className="flex flex-col gap-3">
          {notifications.length === 0 ? (
            <div className="glass-card border border-white/5 rounded-3xl p-12 text-center text-zinc-400 flex flex-col items-center justify-center gap-3 shadow-sm">
              <div className="bg-white/5 p-4 rounded-full text-3xl border border-white/10 shadow-inner">🔔</div>
              <div>
                <p className="text-sm font-semibold text-white">Tudo calmo na assessoria de imprensa!</p>
                <p className="text-xs text-zinc-300 mt-1">Crie um post estilo Reels ou force viralização para chamar fã-clubes para as notificações.</p>
              </div>
            </div>
          ) : (
            notifications.map((notif) => (
              <div 
                key={notif.id}
                className={`glass-panel border rounded-2xl p-4 flex gap-4 items-start transition duration-150 shadow-sm hover:border-white/15 ${
                  notif.read ? "border-white/5 bg-white/1" : "border-purple-500/35 bg-purple-500/10 shadow-md"
                }`}
              >
                {getIcon(notif.type)}

                <div className="flex-1 min-w-0 flex gap-3 items-center">
                  {notif.avatar && (
                    <img 
                      src={notif.avatar} 
                      alt="" 
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover shrink-0 bg-white/5 border border-white/10 shadow-inner" 
                    />
                  )}
                  <div className="text-xs shrink-1">
                    <p className="text-zinc-100 font-medium leading-relaxed">
                      <span className="font-bold text-white mr-1">@{notif.username}</span> 
                      {notif.text}
                    </p>
                    <span className="text-[10px] text-zinc-400 font-mono mt-1 inline-block">{notif.time}</span>
                  </div>
                </div>

                {notif.type === "viral" && (
                  <span className="shrink-0 bg-pink-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase font-mono animate-pulse">
                    Hot ✨
                  </span>
                )}
              </div>
            ))
          )}
        </div>

        {/* Informative notification logic summary cards */}
        <div className="glass-card border border-white/5 rounded-3xl p-5 flex gap-3 text-zinc-300 shadow-sm">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed">
            Seus alertas mostram as atividades simuladas das IAs do simulador. Quando você atinge novos picos de seguidores, as notificações anunciam instantaneamente o bônus de engajamento do algoritmo fictício!
          </p>
        </div>

      </div>
    </div>
  );
}
