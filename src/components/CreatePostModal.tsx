import React from "react";
import { 
  PlusSquare, Sparkles, Image, Check, AlertCircle, X, 
  HelpCircle, Volume2, Globe, Flame, MessageSquareHeart 
} from "lucide-react";
import { Profile, Post, Comment } from "../types";
import { createNewPost, CATEGORIES, addComment, getRandomAvatar } from "../utils/mockDb";
import { compressImage } from "../utils/imageCompressor";
import { audio } from "../utils/audioHelper";

interface CreatePostModalProps {
  activeProfile: Profile | null;
  isOpen: boolean;
  onClose: () => void;
  onPostCreated: () => void;
}

export default function CreatePostModal({
  activeProfile,
  isOpen,
  onClose,
  onPostCreated
}: CreatePostModalProps) {
  const [caption, setCaption] = React.useState("");
  const [customUrl, setCustomUrl] = React.useState("");
  const [selectedPostFile, setSelectedPostFile] = React.useState<string | null>(null);
  const [viralOption, setViralOption] = React.useState<"normal" | "viral" | "super-viral">("normal");
  const [isTextOnly, setIsTextOnly] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");
  const [cooldownRemaining, setCooldownRemaining] = React.useState(0);

  // Monitor live post cooldown timer (10 seconds)
  React.useEffect(() => {
    if (!isOpen || !activeProfile) return;

    const checkCooldown = () => {
      const lastPostStr = localStorage.getItem(`fame_sim_last_post_time_${activeProfile.id}`);
      if (lastPostStr) {
        const lastPost = parseInt(lastPostStr, 10);
        const now = Date.now();
        const elapsed = now - lastPost;
        if (elapsed < 10000) {
          setCooldownRemaining(Math.ceil((10000 - elapsed) / 1000));
        } else {
          setCooldownRemaining(0);
        }
      } else {
        setCooldownRemaining(0);
      }
    };

    checkCooldown();
    const interval = setInterval(checkCooldown, 1000);
    return () => clearInterval(interval);
  }, [isOpen, activeProfile]);

  // Music & soundtrack selections state
  const [selectedTrack, setSelectedTrack] = React.useState<string>("Som Original - @" + (activeProfile?.username || "Criador"));
  const [musicSource, setMusicSource] = React.useState<"spotify" | "create">("spotify");
  const [aiMood, setAiMood] = React.useState("Trap Funk Pesado 🔥");
  const [isGeneratingMusic, setIsGeneratingMusic] = React.useState(false);
  const [musicMessage, setMusicMessage] = React.useState("");
  const [isPlayingPreview, setIsPlayingPreview] = React.useState(false);

  // Stop music on modal close/change or unmount
  React.useEffect(() => {
    if (isOpen) {
      setErrorMsg("");
    }
    return () => {
      audio.stopMusic();
    };
  }, [isOpen]);

  const [loading, setLoading] = React.useState(false);
  const [loadingStep, setLoadingStep] = React.useState("");
  const [growthSummary, setGrowthSummary] = React.useState<{
    followersGained: number;
    views: number;
    likes: number;
    isViral: boolean;
    commentsGenerated: number;
  } | null>(null);

  if (!isOpen) return null;

  if (!activeProfile) {
    return (
      <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none">
        <div className="w-full max-w-sm glass-panel-heavy border border-white/15 rounded-3xl p-6 shadow-2xl relative text-center">
          <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/10 blur-2xl rounded-full" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-rose-500/10 blur-2xl rounded-full" />

          {/* Close button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-zinc-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="bg-gradient-to-tr from-yellow-500 to-rose-500 p-3.5 rounded-2xl shadow-lg ring-1 ring-white/10 w-fit mx-auto mt-4">
            <AlertCircle className="w-8 h-8 text-white animate-bounce" />
          </div>
          <h2 className="text-xl font-black uppercase tracking-wider font-display mt-4 bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            no account
          </h2>
          <p className="text-xs text-zinc-350 mt-2 leading-relaxed">
            É necessário ter um perfil para poder postar Reels simulados! Por favor, crie seu perfil na aba "Meu Perfil" antes de enviar publicações.
          </p>

          <button
            onClick={onClose}
            className="mt-6 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!caption.trim()) return;
    setErrorMsg("");

    if (cooldownRemaining > 0) {
      setErrorMsg(`Por favor, aguarde mais ${cooldownRemaining} segundo(s) para publicar novamente!`);
      return;
    }

    setLoading(true);
    audio.playClick();

    try {
      // Step 1: Simulated post uploading & category filtering
      setLoadingStep(isTextOnly 
        ? "1/3 Agendando publicação curta e aplicando formatação de Tweet..."
        : "1/3 Enquadrando imagem e configurando Reels de alta qualidade..."
      );
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 2: Algoritm indexation & Fame system roll
      setLoadingStep(isTextOnly
        ? "2/3 Disparando postagens para o algoritmo de recomendação rápida de texto..."
        : "2/3 Enviando para o algoritmo recomendador de feed infinito..."
      );
      await new Promise(resolve => setTimeout(resolve, 800));

      // Add the post (using custom device file base64 or customUrl if provided)
      const { post, followersGained, isExpode } = createNewPost(
        activeProfile.id,
        caption,
        "geral",
        selectedPostFile || customUrl || undefined,
        viralOption,
        isTextOnly,
        selectedTrack
      );

      // Save post timestamp
      localStorage.setItem(`fame_sim_last_post_time_${activeProfile.id}`, Date.now().toString());

      // Step 3: IA auto comments generation!
      setLoadingStep("3/3 IA gerando comentários customizados e gírias de fãs em português...");
      
      // Determine what to parse to Gemini api
      try {
        const response = await fetch("/api/gemini/generate-comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category: "geral",
            caption: caption,
            authorName: activeProfile.fullName,
            count: isExpode ? 15 : 8 // More comments if viral
          })
        });

        if (!response.ok) {
          throw new Error("API call failed");
        }

        const data = await response.json();
        const comments: Array<{ username: string; text: string; likes: number }> = data.comments || [];

        // Save comments to database linked to post
        comments.forEach((comm, idx) => {
          addComment({
            id: `api_comm_${Date.now()}_${idx}`,
            postId: post.id,
            username: comm.username,
            avatar: getRandomAvatar(comm.username),
            text: comm.text,
            likes: comm.likes,
            createdAt: new Date(Date.now() - (idx * 60000)).toISOString()
          });
        });

        // Play matching music cues
        if (isExpode) {
          audio.playViralExplosion();
        } else {
          audio.playFollowerSurge();
        }

        setGrowthSummary({
          followersGained,
          views: post.views,
          likes: post.likes,
          isViral: isExpode,
          commentsGenerated: comments.length
        });

      } catch (err) {
        console.warn("Could not call Gemini backend API, falling back to local preseeded replies gracefully.", err);
        // Fallback already index comments automatically inside mockDb so we still have a nice flow
        if (isExpode) {
          audio.playViralExplosion();
        } else {
          audio.playFollowerSurge();
        }
        
        setGrowthSummary({
          followersGained,
          views: post.views,
          likes: post.likes,
          isViral: isExpode,
          commentsGenerated: isExpode ? 10 : 5
        });
      }

    } catch (e) {
      alert("Erro ao publicar post simulado!");
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  const handleFinish = () => {
    setCaption("");
    setCustomUrl("");
    setSelectedPostFile(null);
    setViralOption("normal");
    setIsTextOnly(false);
    setGrowthSummary(null);
    onPostCreated();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      {/* Container card */}
      <div className="glass-panel-heavy border border-white/15 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col relative max-h-[90vh]">
        
        {/* Banner details header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5 backdrop-blur-sm">
          <div className="flex items-center gap-2 font-display">
            <PlusSquare className="w-5 h-5 text-purple-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Criar Nova Publicação com IA</h2>
          </div>
          <button 
            onClick={onClose}
            className="text-zinc-300 hover:text-white transition p-1.5 hover:bg-white/5 rounded-xl border border-transparent hover:border-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* LOADING SCREEN IF POSTING */}
        {loading && (
          <div className="p-8 flex flex-col items-center justify-center text-center gap-6 min-h-[300px]">
            <div className="w-16 h-16 border-4 border-purple-600 border-t-white rounded-full animate-spin" />
            <div className="space-y-2">
              <p className="text-sm font-bold text-white animate-pulse">Publicando...</p>
              <p className="text-xs text-zinc-300 font-mono italic max-w-xs">{loadingStep}</p>
            </div>
          </div>
        )}

        {/* RESULTS SCREEN AFTER POST SUCCESS */}
        {growthSummary && (
          <div className="p-6 md:p-8 flex flex-col gap-6 items-center text-center overflow-y-auto">
            {/* Celebration trophy */}
            <div className="relative font-display">
              <div className="bg-gradient-to-tr from-pink-600 via-purple-600 to-yellow-500 p-6 rounded-full shadow-2xl relative z-10 animate-scale">
                <Sparkles className="w-12 h-12 text-white" />
              </div>
              <div className="absolute inset-0 bg-pink-500 blur-2xl opacity-40 scale-150 animate-pulse rounded-full" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-white uppercase tracking-wider font-display">Publicado com Sucesso!</h3>
              <p className="text-xs text-zinc-300">Excelente conteúdo! O algoritmo fictício entregou o seu post.</p>
            </div>

            {/* Simulated Fame Growth Counters */}
            <div className="grid grid-cols-3 gap-3 w-full bg-white/5 border border-white/10 p-4 rounded-2xl shadow-sm">
              <div className="flex flex-col">
                <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Impressões</span>
                <span className="text-white font-mono text-base font-black truncate mt-1">
                  {growthSummary.views.toLocaleString()}
                </span>
              </div>
              <div className="flex flex-col border-x border-white/10">
                <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Curtidas</span>
                <span className="text-pink-400 font-mono text-base font-black truncate mt-1">
                  ❤️ {growthSummary.likes.toLocaleString()}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Respostas</span>
                <span className="text-purple-400 font-mono text-base font-black truncate mt-1 text-center">
                  💬 {growthSummary.commentsGenerated}
                </span>
              </div>
            </div>

            {/* Highlighted followers Surge Box */}
            <div className="bg-emerald-500/15 border border-emerald-500/20 p-4 rounded-2xl w-full flex items-center justify-between gap-3 shadow-md">
              <div className="text-left">
                <span className="text-[10px] text-emerald-450 uppercase tracking-widest font-extrabold leading-none">Novos Seguidores</span>
                <p className="text-lg font-black text-white mt-1">+{growthSummary.followersGained.toLocaleString()}</p>
                <p className="text-[10px] text-zinc-300">Sua fama acaba de aumentar exponencialmente!</p>
              </div>
              <div className="bg-emerald-500 text-black font-black text-xs px-3 py-1.5 rounded-xl uppercase font-mono tracking-wider">
                Surge 🔥
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="w-full bg-gradient-to-tr from-purple-600 to-pink-500 hover:brightness-110 active:scale-95 text-white font-black text-sm py-3.5 rounded-2xl transition shadow-xl shadow-pink-500/10"
            >
              Uau! Quero ver meu feed!
            </button>
          </div>
        )}

        {/* INPUT FORM */}
        {!loading && !growthSummary && (
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5 overflow-y-auto">
            {/* Escolha do Formato de Post */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-zinc-350 font-bold uppercase tracking-wider">Tipo de Publicação</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsTextOnly(false);
                    audio.playClick();
                  }}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl text-[11px] font-bold transition-all border ${
                    !isTextOnly 
                      ? "bg-gradient-to-tr from-purple-650/30 to-pink-550/30 border-purple-500 text-white shadow-md shadow-purple-500/10" 
                      : "bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10 hover:text-zinc-200 cursor-pointer"
                  }`}
                >
                  <span className="text-sm">🎥</span>
                  Mídia (Foto/Vídeo)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsTextOnly(true);
                    audio.playClick();
                  }}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl text-[11px] font-bold transition-all border ${
                    isTextOnly 
                      ? "bg-gradient-to-tr from-sky-650/30 to-blue-550/30 border-sky-550 text-white shadow-md shadow-sky-500/10" 
                      : "bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10 hover:text-zinc-200 cursor-pointer"
                  }`}
                >
                  <span className="text-sm">🐦</span>
                  Texto (Estilo Twitter/X)
                </button>
              </div>
            </div>

            {/* Caption Text area */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-zinc-350 font-bold uppercase tracking-wider">
                {isTextOnly ? "Conteúdo do Tweet / Post" : "1. Legenda do Post"}
              </label>
              <textarea
                placeholder={isTextOnly 
                  ? "Diga algo pro mundo! O que está acontecendo agora? Escreva uma publicação curta e viral... #FamaSimulada #TwitterX" 
                  : "Escreva algo viral... ex: 'O hexa tá vindo meus amigos! Quem tá ansioso? #VemMeninoNey'"
                }
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={isTextOnly ? 5 : 3}
                required
                className="glass-input px-4 py-3 rounded-2xl text-xs text-white placeholder-zinc-400 outline-none focus:ring-1 focus:ring-purple-500/30 font-medium tracking-wide resize-none"
              />
            </div>

            {/* Media Image Selector - ONLY if not isTextOnly */}
            {!isTextOnly && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-zinc-320 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Image className="w-4 h-4 text-zinc-300" /> 2. Foto do Vídeo (Escolha do seu dispositivo)
                  </label>
                  <span className="text-[10px] text-zinc-400">Preferir do seu aparelho</span>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <div className="relative group cursor-pointer w-full sm:w-28 h-20 rounded-xl border border-dashed border-white/20 p-0.5 bg-zinc-950/40 flex flex-col items-center justify-center overflow-hidden hover:border-purple-500/50 hover:bg-zinc-800/20 transition">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = async () => {
                            const originalBase64 = reader.result as string;
                            try {
                              const compressed = await compressImage(originalBase64, 600, 600, 0.5);
                              setSelectedPostFile(compressed);
                            } catch (err) {
                              setSelectedPostFile(originalBase64);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    />
                    {selectedPostFile ? (
                      <img
                        src={selectedPostFile}
                        alt="Post preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <div className="text-center p-1.5 text-zinc-400 flex flex-col items-center">
                        <PlusSquare className="w-5 h-5 text-zinc-400" />
                        <span className="text-[9px] font-bold mt-1">Carregar</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 w-full flex flex-col gap-1">
                    <span className="text-[9px] text-zinc-450 uppercase tracking-wider font-semibold">Ou insira um link da web:</span>
                    <input
                      type="url"
                      placeholder="https://exemplo.com/sua-foto-reels.jpg"
                      value={customUrl}
                      onChange={(e) => {
                        setCustomUrl(e.target.value);
                        if (e.target.value) {
                          setSelectedPostFile(null);
                        }
                      }}
                      className="glass-input px-3 py-2.5 rounded-xl text-xs text-white placeholder-zinc-500 outline-none w-full border border-white/5 bg-zinc-900/40 font-medium"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* MUSIC SECTION CONTROLS (SPOTIFY TRENDS or INSTASYNTH AUTO IA CREATION) */}
            {!isTextOnly && (
              <div className="flex flex-col gap-2 bg-zinc-950/40 border border-white/5 p-4 rounded-2xl">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-purple-300 font-extrabold uppercase tracking-wider flex items-center gap-1.5 font-display">
                    <Volume2 className="w-4 h-4 text-purple-400" /> 3. Trilha Sonora do Reels
                  </label>
                  <span className="text-[10px] text-zinc-400 font-medium">Original ou Licenciada</span>
                </div>

                {/* Sub-tabs for Spotify vs Custom Creator Audio */}
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => { setMusicSource("spotify"); audio.playClick(); }}
                    className={`py-2 rounded-xl text-[10px] font-bold uppercase transition ${
                      musicSource === "spotify" 
                        ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-extrabold" 
                        : "bg-white/5 border border-transparent text-zinc-400 hover:text-white"
                    }`}
                  >
                    🎵 Spotify Trends
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMusicSource("create"); audio.playClick(); }}
                    className={`py-2 rounded-xl text-[10px] font-bold uppercase transition ${
                      musicSource === "create" 
                        ? "bg-purple-500/10 border border-purple-500/30 text-purple-400 font-extrabold" 
                        : "bg-white/5 border border-transparent text-zinc-400 hover:text-white"
                    }`}
                  >
                    🎹 InstaSynth IA
                  </button>
                </div>

                {/* SPOTIFY TRENDING VIEW */}
                {musicSource === "spotify" && (
                  <div className="flex flex-col gap-2 mt-2">
                    <span className="text-[9px] text-zinc-450 uppercase tracking-widest font-bold">Mais Tocadas no Brasil hoje:</span>
                    <div className="max-h-32 overflow-y-auto flex flex-col gap-1.5 pr-1">
                      {[
                        { name: "As It Was", artist: "Harry Styles", mood: "Indie Pop", emoji: "🌸" },
                        { name: "Flowers", artist: "Miley Cyrus", mood: "Pop", emoji: "☀️" },
                        { name: "Cruel Summer", artist: "Taylor Swift", mood: "Synth-pop", emoji: "🕶️" },
                        { name: "Paint The Town Red", artist: "Doja Cat", mood: "Hip-Hop", emoji: "👹" },
                        { name: "Blinding Lights", artist: "The Weeknd", mood: "80s Retro", emoji: "✨" },
                        { name: "Solteiro Forçado", artist: "Ana Castela", mood: "Sertanejo", emoji: "🤠" },
                        { name: "Cabelo de Anjo", artist: "Mc Cabelinho", mood: "Trap RJ", emoji: "🥋" }
                      ].map((track) => {
                        const trackString = `🎵 ${track.name} - ${track.artist}`;
                        const isChosen = selectedTrack === trackString;
                        return (
                          <button
                            key={track.name}
                            type="button"
                            onClick={() => {
                              setSelectedTrack(trackString);
                              audio.playMusic(trackString);
                              setIsPlayingPreview(true);
                            }}
                            className={`flex items-center justify-between p-2 rounded-xl text-[11px] group transition text-left border ${
                              isChosen 
                                ? "bg-emerald-500/10 border-emerald-500/30 text-white font-bold" 
                                : "bg-zinc-900/40 border-transparent text-zinc-350 hover:bg-zinc-900/80 hover:text-white"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-sm">{track.emoji}</span>
                              <div>
                                <p className="leading-tight truncate max-w-[150px]">{track.name}</p>
                                <p className="text-[9px] text-zinc-500 font-normal">{track.artist}</p>
                              </div>
                            </div>
                            <span className="text-[9px] text-zinc-500 bg-white/5 px-2 py-0.5 rounded-md uppercase font-mono group-hover:text-emerald-400">
                              {isChosen ? "Selecionado" : "Usar"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* INSTASYNTH IA WRITER VIEW */}
                {musicSource === "create" && (
                  <div className="flex flex-col gap-2 mt-2 font-sans">
                    <span className="text-[9px] text-zinc-455 uppercase tracking-widest font-bold">Estilo de Áudio Sintetizado:</span>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        "Trap Funk Pesado 🔥",
                        "Pop Dance Alegre 🕺",
                        "Synthwave Retro Space 👾",
                        "Chill Lo-Fi Relaxante ☕"
                      ].map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => { setAiMood(style); audio.playClick(); }}
                          className={`p-2 rounded-xl text-[10px] font-bold text-center border transition ${
                            aiMood === style
                              ? "bg-purple-500/20 border-purple-500/40 text-purple-300 font-extrabold"
                              : "bg-zinc-900/30 border-transparent text-zinc-400 hover:text-white"
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={isGeneratingMusic}
                      onClick={async () => {
                        audio.playClick();
                        setIsGeneratingMusic(true);
                        setMusicMessage("Mapeando frequências harmônicas pela IA...");
                        await new Promise(resolve => setTimeout(resolve, 805));
                        audio.playLevelUp(); 
                        const randID = Math.floor(Math.random() * 900) + 100;
                        const generatedName = `🎹 IA Synth: ${aiMood.split(" ")[0]} (Track #${randID})`;
                        setSelectedTrack(generatedName);
                        setIsGeneratingMusic(false);
                        setMusicMessage(`Música gerada com sucesso! Sintonizado.`);
                        audio.playMusic(generatedName);
                        setIsPlayingPreview(true);
                      }}
                      className="mt-2 w-full bg-purple-550/20 hover:bg-purple-550/30 text-purple-350 border border-purple-550/30 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer active:scale-[0.98] transition flex items-center justify-center gap-2"
                    >
                      {isGeneratingMusic ? "Gerando Frequências..." : "Gerar Nova Trilha com IA ⚡"}
                    </button>

                    {musicMessage && (
                      <p className="text-[9px] text-purple-400 text-center font-mono italic">{musicMessage}</p>
                    )}
                  </div>
                )}

                {/* ACTIVE SOUND DISPLAY FOOTER */}
                <div className="border-t border-white/5 pt-3 mt-1 flex items-center justify-between text-[11px]">
                  <span className="text-zinc-500 font-medium">Trilha Sintonizada:</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (isPlayingPreview) {
                        audio.stopMusic();
                        setIsPlayingPreview(false);
                      } else {
                        audio.playMusic(selectedTrack);
                        setIsPlayingPreview(true);
                      }
                    }}
                    className={`flex items-center gap-1.5 font-bold px-3 py-1.5 rounded-xl border transition cursor-pointer text-xs max-w-[210px] ${
                      isPlayingPreview 
                        ? "bg-purple-500 text-black border-purple-400 animate-pulse shadow-md"
                        : "bg-purple-950/20 text-purple-300 border-purple-500/20 hover:bg-purple-500/10"
                    }`}
                  >
                    <div className="flex space-x-0.5 items-center shrink-0">
                      <div className={`w-[1.5px] rounded bg-current transition-all duration-300 ${isPlayingPreview ? "animate-[bounce_0.6s_infinite_ease-in-out_0.1s] h-3" : "h-1.5"}`} style={{ animationDelay: "0.1s" }} />
                      <div className={`w-[1.5px] rounded bg-current transition-all duration-300 ${isPlayingPreview ? "animate-[bounce_0.4s_infinite_ease-in-out_0.2s] h-4" : "h-2"}`} style={{ animationDelay: "0.2s" }} />
                      <div className={`w-[1.5px] rounded bg-current transition-all duration-300 ${isPlayingPreview ? "animate-[bounce_0.5s_infinite_ease-in-out_0.3s] h-2.5" : "h-1"}`} style={{ animationDelay: "0.3s" }} />
                    </div>
                    <span className="truncate">{selectedTrack}</span>
                    <span className={`text-[8px] px-1 py-0.5 rounded font-mono font-black ${isPlayingPreview ? "bg-black/20 text-black" : "bg-white/10 text-zinc-300"}`}>
                      {isPlayingPreview ? "MUTAR" : "PARAR / PREVIEW"}
                    </span>
                  </button>
                </div>

              </div>
            )}

            {errorMsg && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3.5 rounded-2xl text-xs flex items-center gap-2 font-mono shadow-sm">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Submit button wrapper */}
            {cooldownRemaining > 0 ? (
              <button
                type="button"
                disabled
                className="bg-zinc-850 border border-white/5 text-zinc-400 font-bold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed select-none animate-pulse shadow-inner w-full"
              >
                <span>⏱️ Aguarde {cooldownRemaining}s para publicar novamente</span>
              </button>
            ) : (
              <button
                 type="submit"
                 disabled={loading || !caption.trim()}
                 className={`bg-gradient-to-tr ${
                   isTextOnly 
                     ? "from-sky-500 via-blue-600 to-indigo-500 shadow-sky-500/10" 
                     : "from-pink-500 via-purple-600 to-orange-400 shadow-pink-500/10"
                 } hover:brightness-110 text-white font-black text-sm py-4 rounded-2xl shadow-xl disabled:opacity-30 disabled:hover:scale-100 active:scale-95 transition duration-150 cursor-pointer w-full`}
              >
                {isTextOnly ? "Publicar no Feed de Texto! 🐦⚡" : "Publicar no Feed Reel de Fama! 🎥🎬"}
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
