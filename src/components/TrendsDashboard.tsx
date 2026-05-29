import React from "react";
import { 
  Compass, Flame, Sparkles, RefreshCw, Cpu, BarChart3, HelpCircle, AlertCircle
} from "lucide-react";
import { Profile, TrendingTopic } from "../types";
import { getDynamicTrends } from "../utils/mockDb";
import { audio } from "../utils/audioHelper";

interface TrendsDashboardProps {
  activeProfile: Profile | null;
}

export default function TrendsDashboard({ activeProfile }: TrendsDashboardProps) {
  const [trends, setTrends] = React.useState<TrendingTopic[]>([]);
  const [tips, setTips] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [algState, setAlgState] = React.useState({
    boostPct: 150,
    viralSeedRate: 20, // 20%
    activeAudience: "Nacional (Boleiros e Jovens)"
  });

  React.useEffect(() => {
    setTrends(getDynamicTrends());
  }, []);

  const loadTips = async () => {
    if (!activeProfile) return;
    setLoading(true);
    audio.playClick();
    try {
      const response = await fetch("/api/gemini/generate-tips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: activeProfile.username,
          followerCount: activeProfile.followers,
          postCount: activeProfile.postsCount
        })
      });

      if (!response.ok) throw new Error("Fetch failed");
      const data = await response.json();
      setTips(data.tips || []);
    } catch (e) {
      // Fallback response matching
      setTips([
        "DICA REAL: Posts na categoria 'Futebol & Neymar' ganham de 20% a 35% a mais de engajamento orgânico devido à Copa e às contratações ativas nas hashtags!",
        "ESTRATEGIA AVANÇADA: Legendas curtas com perguntas diretas aumentam a retenção média e induzem a IA do simulador a gerar 2x mais comentários com polêmicas engraçadas.",
        "NOTICIA DO ALGORITMO: O explore está favorecendo postagens na categoria 'Viagem & Paisagem' nesta manhã. Ótima oportunidade de buscar imagens de praias!"
      ]);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadTips();
  }, [activeProfile]);

  if (!activeProfile) {
    return (
      <div className="w-full min-h-screen bg-transparent text-white p-6 pb-24 md:pl-72 md:pt-14 flex items-center justify-center select-none">
        <div className="w-full max-w-md glass-panel-heavy rounded-3xl p-8 shadow-2xl relative overflow-hidden flex flex-col items-center gap-6 border border-white/10 text-center">
          <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-rose-500/10 blur-3xl rounded-full" />

          <div className="bg-gradient-to-tr from-yellow-500 via-amber-500 to-rose-500 p-3.5 rounded-2xl shadow-lg ring-1 ring-white/10">
            <Cpu className="w-8 h-8 text-white animate-pulse" />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-wider font-display mt-3 bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            no account
          </h2>
          <p className="text-sm text-zinc-300">
            Para ver o painel de tendências e as estatísticas do algoritmo inteligente de forma isolada, você precisa de um perfil ativo!
          </p>
          <p className="text-xs text-zinc-400">
            Crie a sua conta de influenciador na aba <strong>Meu Perfil</strong> ou selecione uma conta de teste no menu de perfil!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-transparent text-white p-6 pb-24 md:pl-72 md:pt-14">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* Top Banner */}
        <div className="glass-panel border border-white/10 rounded-3xl p-6 relative overflow-hidden shadow-xl shadow-pink-500/5">
          <div className="absolute right-0 top-0 w-32 h-32 bg-pink-600/10 blur-2xl rounded-full" />
          <div className="flex gap-4 items-center">
            <div className="bg-gradient-to-tr from-pink-500 via-purple-600 to-yellow-500 p-3.5 rounded-2xl shadow">
              <Compass className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-black text-white uppercase tracking-wider font-display">Painel do Algoritmo Inteligente</h1>
              <p className="text-xs text-zinc-300">Análise de tendências do criador e hacks gerados por inteligência artificial baseados em seu perfil.</p>
            </div>
          </div>
        </div>

        {/* Algorithm status detailed metric grids */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="glass-panel border border-white/10 rounded-3xl p-5 flex flex-col justify-between shadow-xl">
            <div className="flex items-center gap-2 mb-2 font-display">
              <Cpu className="w-5 h-5 text-purple-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wide">Multiplicador de Viral</h3>
            </div>
            <div className="my-1">
              <p className="text-3xl font-black font-mono text-emerald-400">+{algState.boostPct}%</p>
              <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-wider font-semibold">Bônus de Explorar Hoje</p>
            </div>
            <p className="text-[10px] text-zinc-300 mt-2">Vídeos curtos de futebol ou humor ganham entrega extra nas primeiras 2 horas.</p>
          </div>

          <div className="glass-panel border border-white/10 rounded-3xl p-5 flex flex-col justify-between shadow-xl">
            <div className="flex items-center gap-2 mb-2 font-display">
              <Flame className="w-5 h-5 text-yellow-400 animate-pulse" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wide">Público Alvo Ativo</h3>
            </div>
            <div className="my-1">
              <p className="text-sm font-black text-white truncate font-display">Boleiros & Viajantes</p>
              <p className="text-[10px] text-emerald-450 mt-1 uppercase tracking-wider font-mono font-bold">115K contas interagindo</p>
            </div>
            <p className="text-[10px] text-zinc-300 mt-2">O sistema de IA simulado registrou alta atividade nessas ramificações.</p>
          </div>

          <div className="glass-panel border border-white/10 rounded-3xl p-5 flex flex-col justify-between shadow-xl">
            <div className="flex items-center gap-2 mb-2 font-display">
              <BarChart3 className="w-5 h-5 text-pink-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wide">Taxa de Viralizacão</h3>
            </div>
            <div className="my-1">
              <p className="text-3xl font-black font-mono text-pink-400">20%</p>
              <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-wider font-semibold">Sorteio Algorítmico Fictício</p>
            </div>
            <p className="text-[10px] text-zinc-300 mt-2">Chance de explosão em posts comuns. Garantidos sempre estouram!</p>
          </div>

        </div>

        {/* Gemini Generated dynamic creator advices */}
        <div className="glass-panel border border-white/10 rounded-3xl p-6 flex flex-col gap-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 w-full pb-3 font-display">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wide">Conselhos analíticos por IA Gemini</h3>
            </div>
            <button
              onClick={loadTips}
              disabled={loading}
              className="text-zinc-200 hover:text-white transition px-2.5 py-1 text-xs bg-white/5 border border-white/10 rounded-lg flex items-center gap-1 font-semibold hover:bg-white/10"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} /> Atualizar
            </button>
          </div>

          {loading ? (
            <div className="p-8 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-8 h-8 border-2 border-purple-500 border-t-white rounded-full animate-spin" />
              <p className="text-xs text-zinc-400 italic font-mono">Gemini consultando matrizes do algoritmo simulado...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {tips.map((tip, idx) => (
                <div key={idx} className="flex gap-3 text-sm bg-white/5 p-4 border border-white/5 rounded-2xl items-start shadow-sm hover:border-white/10 transition">
                  <div className="bg-purple-600/10 text-purple-400 p-1.5 rounded-lg shrink-0 mt-0.5 shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-zinc-200 text-xs leading-relaxed font-medium">{tip}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Global popular hashtags inspired by Tiktok/Instagram */}
        <div className="glass-panel border border-white/10 rounded-3xl p-6 flex flex-col gap-4 shadow-xl">
          <h3 className="text-xs font-bold text-white uppercase tracking-wide border-b border-white/10 pb-3 font-display">
            Hashtags Populares do Momento
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {trends.map((tag, idx) => (
              <div 
                key={idx}
                className="bg-white/5 border border-white/5 hover:border-white/10 rounded-2xl p-4 flex items-center justify-between transition group cursor-pointer shadow-sm"
              >
                <div>
                  <span className="text-sm font-bold text-purple-350 group-hover:text-pink-400 transition block">
                    {tag.tag}
                  </span>
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wide font-medium mt-1 inline-block">
                    {tag.category} • {tag.volume}
                  </span>
                </div>
                <div className="bg-emerald-500/15 text-emerald-450 font-bold text-[10px] px-2.5 py-1 rounded-full font-mono shadow-inner">
                  +{tag.growthRate}%
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
