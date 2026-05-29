import React from "react";
import { 
  User, Verified, Grid, Heart, Eye, 
  UserPlus, UserMinus, Compass, Award, Shield, X, Info
} from "lucide-react";
import { Profile, Post } from "../types";
import { 
  getProfiles, 
  getPosts, 
  isFollowing, 
  toggleFollow, 
  checkProfileVerification 
} from "../utils/mockDb";
import { audio } from "../utils/audioHelper";
import ShareModal from "./ShareModal";

interface UserProfileModalProps {
  username: string;
  activeProfile: Profile | null;
  onClose: () => void;
}

export default function UserProfileModal({ username, activeProfile, onClose }: UserProfileModalProps) {
  const [targetProfile, setTargetProfile] = React.useState<Profile | null>(null);
  const [posts, setPosts] = React.useState<Post[]>([]);
  const [followingState, setFollowingState] = React.useState<boolean>(false);
  const [selectedPost, setSelectedPost] = React.useState<Post | null>(null);

  const [shareModalConfig, setShareModalConfig] = React.useState<{
    isOpen: boolean;
    itemType: "post" | "product" | "profile";
    itemId: string;
    itemTitle: string;
  }>({
    isOpen: false,
    itemType: "profile",
    itemId: "",
    itemTitle: ""
  });

  const loadProfileData = () => {
    const cleanUsername = username.replace(/^@/, "").toLowerCase().trim();
    const allProfiles = getProfiles();
    const found = allProfiles.find(p => p.username.toLowerCase() === cleanUsername);
    if (found) {
      setTargetProfile(found);
      const allPosts = getPosts();
      setPosts(allPosts.filter(p => p.profileId === found.id));
      if (activeProfile) {
        setFollowingState(isFollowing(activeProfile.id, found.id));
      }
    }
  };

  React.useEffect(() => {
    loadProfileData();

    // Listen to real-time syncs
    const handleSync = () => {
      loadProfileData();
    };
    window.addEventListener("fame_sim_db_sync", handleSync);
    return () => window.removeEventListener("fame_sim_db_sync", handleSync);
  }, [username, activeProfile]);

  if (!targetProfile) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div className="glass-panel-heavy p-8 rounded-3xl max-w-sm text-center flex flex-col items-center gap-4 border border-white/10">
          <Compass className="w-8 h-8 text-pink-500 animate-spin" />
          <p className="text-sm font-semibold text-white">Carregando perfil do jogador...</p>
          <button 
            onClick={onClose}
            className="mt-2 bg-white/10 hover:bg-white/15 text-white text-xs font-bold px-4 py-2 rounded-xl border border-white/10"
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  const handleToggleFollow = () => {
    if (!activeProfile) {
      alert("Crie um perfil ou selecione sua conta ativa primeiro!");
      return;
    }
    if (activeProfile.id === targetProfile.id) {
      alert("Você não pode seguir a si mesmo!");
      return;
    }

    const state = toggleFollow(activeProfile.id, targetProfile.id);
    setFollowingState(state);
    audio.playFollowerSurge();
    loadProfileData();
  };

  if (!targetProfile) {
    return (
      <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4 font-sans">
        <div className="glass-panel-heavy p-6 rounded-3xl w-full max-w-sm border border-white/10 text-center shadow-2xl relative">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-4" />
          <p className="text-zinc-300 text-xs font-medium">Carregando perfil do criador...</p>
        </div>
      </div>
    );
  }

  const isSelf = activeProfile ? activeProfile.id === targetProfile.id : false;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-zinc-950 border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-8 relative">
        
        {/* Close Button Header overlay */}
        <button 
          onClick={onClose}
          className="absolute top-4 left-4 z-20 bg-black/60 hover:bg-black/85 text-white p-2.5 rounded-full border border-white/10 transition"
          title="Fechar Visualização"
        >
          <X className="w-4 h-4" />
        </button>

        {/* PROFILE HEADER DETAILS GRID */}
        <div className="p-6 relative z-10 text-left">
          
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 justify-between border-b border-white/15 pb-5">
            {/* Avatar & Identifiers Column */}
            <div className="flex items-end gap-3.5">
              <div className="relative">
                <img 
                  src={targetProfile.avatar} 
                  alt={targetProfile.username}
                  referrerPolicy="no-referrer"
                  className="w-20.5 h-20.5 sm:w-24 sm:h-24 rounded-full bg-zinc-950 object-cover ring-4 ring-purple-650 shadow-2xl"
                />
                {targetProfile.verified && (
                  <span className="absolute bottom-0 right-0 bg-gradient-to-tr from-pink-500 to-purple-600 text-white rounded-full p-1 border-2 border-zinc-950 shadow">
                    <Verified className="w-3.5 h-3.5 fill-current" />
                  </span>
                )}
              </div>

              <div className="mb-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-black text-white font-display leading-tight">{targetProfile.fullName}</h2>
                  {targetProfile.verified && (
                    <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                      Verificado
                    </span>
                  )}
                </div>
                <p className="text-pink-400 font-mono text-xs font-semibold">@{targetProfile.username}</p>
              </div>
            </div>

            {/* CTA Engagement follow & Share Buttons Row */}
            <div className="flex gap-2.5 items-center flex-wrap">
              <button
                onClick={() => {
                  audio.playClick();
                  setShareModalConfig({
                    isOpen: true,
                    itemType: "profile",
                    itemId: targetProfile.id,
                    itemTitle: `Perfil de @${targetProfile.username}`
                  });
                }}
                className="py-2 px-3.5 rounded-xl font-bold font-display text-xs bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white flex items-center gap-1.5 transition cursor-pointer"
                title="Compartilhar Perfil"
              >
                <Compass className="w-3.5 h-3.5 text-pink-400 rotate-12" /> Compartilhar
              </button>

              {!isSelf && activeProfile && (
                <button 
                  onClick={handleToggleFollow}
                  className={`py-2 px-5 rounded-xl font-bold font-display text-xs flex items-center gap-2 transition cursor-pointer ${
                    followingState 
                      ? "bg-white/10 hover:bg-white/15 text-zinc-300 border border-white/15"
                      : "bg-gradient-to-tr from-pink-600 to-purple-600 hover:brightness-115 text-white shadow-lg shadow-pink-500/10"
                  }`}
                >
                  {followingState ? (
                    <>
                      <UserMinus className="w-3.5 h-3.5" /> Seguindo
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" /> Seguir Canal
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* BIO DETAILS */}
          <div className="py-4">
            <p className="text-xs text-zinc-300 whitespace-pre-line leading-relaxed max-w-xl">{targetProfile.bio || "Nenhuma biografia adicionada."}</p>
          </div>

          {/* METRICS ROW CARDS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/5 border border-white/8 p-3.5 rounded-2xl shadow-md text-center">
            <div>
              <p className="text-lg font-black text-white font-mono font-display">
                {targetProfile.followers >= 1000000 
                  ? `${(targetProfile.followers / 1000000).toFixed(2)}M` 
                  : targetProfile.followers.toLocaleString()
                }
              </p>
              <p className="text-[9px] text-zinc-450 uppercase tracking-widest font-extrabold mt-0.5">Seguidores</p>
            </div>
            
            <div>
              <p className="text-lg font-black text-white font-mono font-display">
                {targetProfile.totalViews >= 1000000 
                  ? `${(targetProfile.totalViews / 1000000).toFixed(1)}M` 
                  : targetProfile.totalViews.toLocaleString()
                }
              </p>
              <p className="text-[9px] text-zinc-450 uppercase tracking-widest font-extrabold mt-0.5">Views Totais</p>
            </div>

            <div>
              <p className="text-lg font-black text-white font-mono font-display">
                {targetProfile.totalLikes >= 1000000 
                  ? `${(targetProfile.totalLikes / 1000000).toFixed(1)}M` 
                  : targetProfile.totalLikes.toLocaleString()
                }
              </p>
              <p className="text-[9px] text-zinc-450 uppercase tracking-widest font-extrabold mt-0.5">Curtidas</p>
            </div>

            <div>
              <p className="text-lg font-black text-white font-mono font-display">{posts.length}</p>
              <p className="text-[9px] text-zinc-450 uppercase tracking-widest font-extrabold mt-0.5">Publicações</p>
            </div>
          </div>

          {/* POSTS GRID LIST */}
          <div className="mt-6">
            <h3 className="text-xs text-white uppercase tracking-wider font-extrabold flex items-center gap-1.5 border-b border-white/10 pb-2 mb-3">
              <Grid className="w-3.5 h-3.5 text-pink-500" /> Galeria de Reels ({posts.length})
            </h3>

            {posts.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 text-xs font-medium">
                Este canal ainda não realizou publicações de Reels.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                {posts.map(p => (
                  <div 
                    key={p.id}
                    onClick={() => { setSelectedPost(p); audio.playClick(); }}
                    className="aspect-square bg-zinc-900 border border-white/5 rounded-xl overflow-hidden relative cursor-pointer group hover:border-pink-500/80 transition"
                  >
                    {p.isTextOnly ? (
                      <div className="w-full h-full p-2.5 flex flex-col justify-between bg-zinc-950 border border-white/5 select-none text-left">
                        <span className="text-[8px] uppercase font-bold tracking-wider text-sky-455 font-mono">STATUS 🐦</span>
                        <p className="text-[9px] text-zinc-300 line-clamp-2 leading-relaxed tracking-wide font-sans overflow-hidden">
                          {p.caption}
                        </p>
                        <span className="text-[7.5px] text-zinc-550 block text-right mt-auto">
                          {new Date(p.createdAt).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    ) : (
                      <img 
                        src={p.imageUrl} 
                        alt="" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col justify-center items-center gap-1.5 text-[10px] text-white font-bold">
                      <div className="flex items-center gap-1">
                        <Heart className="w-3 h-3 text-pink-500 fill-current" />
                        <span>
                          {p.likes >= 1000000 
                            ? `${(p.likes / 1000000).toFixed(1)}M` 
                            : `${(p.likes / 1000).toFixed(0)}K`
                          }
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="w-3 h-3 text-emerald-450" />
                        <span>
                          {p.views >= 1000000 
                            ? `${(p.views / 1000000).toFixed(1)}M` 
                            : `${(p.views / 1000).toFixed(0)}K`
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* SELECTED POST POPUP DETAIL SHEET */}
        {selectedPost && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="glass-panel-heavy border border-white/15 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative text-left">
              <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] bg-pink-600 font-bold px-2 py-0.5 rounded text-white uppercase tracking-wider">
                    {selectedPost.category}
                  </span>
                </div>
                <button 
                  onClick={() => setSelectedPost(null)}
                  className="text-zinc-200 hover:text-white text-xs bg-white/5 border border-white/10 hover:bg-white/10 px-2.5 py-1.5 rounded-xl transition"
                >
                  Fechar
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {selectedPost.isTextOnly ? (
                  <div className="w-full h-44 bg-zinc-900 border border-white/10 rounded-2xl p-4 flex flex-col justify-between select-none relative overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:12px_12px]" />
                    <span className="text-[9px] uppercase font-bold tracking-widest text-sky-400 font-mono relative z-10">STATUS 🐦</span>
                    <p className="text-xs text-zinc-200 line-clamp-4 leading-relaxed font-sans relative z-10">
                      {selectedPost.caption}
                    </p>
                    <span className="text-[8px] text-zinc-500 font-mono block relative z-10">POST EM FORMATO DE TEXTO</span>
                  </div>
                ) : (
                  <img 
                    src={selectedPost.imageUrl} 
                    alt="" 
                    referrerPolicy="no-referrer"
                    className="w-full h-44 object-cover rounded-2xl border border-white/10 shadow-lg"
                  />
                )}
                
                <div>
                  <p className="text-xs text-zinc-200 italic leading-relaxed pt-1">
                    "{selectedPost.caption}"
                  </p>
                  <p className="text-[10px] text-zinc-500 font-mono mt-2">Publicado em {new Date(selectedPost.createdAt).toLocaleDateString()}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="bg-white/5 p-2 rounded-xl text-center border border-white/5">
                    <p className="text-xs text-zinc-400">Total Views</p>
                    <p className="text-sm font-black text-emerald-400 font-mono mt-0.5">
                      {selectedPost.views.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-white/5 p-2 rounded-xl text-center border border-white/5">
                    <p className="text-xs text-zinc-400">Total Likes</p>
                    <p className="text-sm font-black text-pink-500 font-mono mt-0.5">
                      {selectedPost.likes.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Embedded Reusable Custom Direct Messaging Share Modal */}
      <ShareModal
        isOpen={shareModalConfig.isOpen}
        onClose={() => setShareModalConfig(prev => ({ ...prev, isOpen: false }))}
        activeProfile={activeProfile}
        itemType={shareModalConfig.itemType}
        itemId={shareModalConfig.itemId}
        itemTitle={shareModalConfig.itemTitle}
      />
    </div>
  );
}
