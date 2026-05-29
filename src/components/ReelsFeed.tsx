import React from "react";
import { Heart, MessageCircle, Share2, Send, Bookmark, MoreVertical, Volume2, Sparkles, Edit2, Repeat, Trash2, ArrowLeft } from "lucide-react";
import { Post, Comment, Profile } from "../types";
import { 
  getPosts, 
  getComments, 
  addComment, 
  addCommentReply,
  updateComment,
  toggleLikePost, 
  isFollowing, 
  toggleFollow, 
  getProfiles, 
  getRandomAvatar,
  savePosts,
  repostPost,
  deletePost,
  formatCompactNumber
} from "../utils/mockDb";
import ShareModal from "./ShareModal";
import { audio } from "../utils/audioHelper";

interface ReelsFeedProps {
  activeProfile: Profile | null;
  onStatsChanged: () => void;
  onViewProfile?: (username: string) => void;
  onNavigateToTab?: (tabName: string) => void;
}

function MusicEqualizer({ active }: { active: boolean }) {
  return (
    <div className="flex items-end gap-[2px] h-3 w-4 shrink-0 overflow-hidden ml-1">
      <div className={`w-[1.5px] bg-current rounded-full transition-all duration-300 ${active ? "animate-[bounce_0.8s_infinite_ease-in-out_0.2s] h-3" : "h-1"}`} style={{ animationDelay: "0.1s" }} />
      <div className={`w-[1.5px] bg-current rounded-full transition-all duration-300 ${active ? "animate-[bounce_0.6s_infinite_ease-in-out_0.1s] h-3.5" : "h-1.5"}`} style={{ animationDelay: "0.3s" }} />
      <div className={`w-[1.5px] bg-current rounded-full transition-all duration-300 ${active ? "animate-[bounce_0.7s_infinite_ease-in-out_0.3s] h-2.5" : "h-1"}`} style={{ animationDelay: "0.5s" }} />
    </div>
  );
}

export default function ReelsFeed({ activeProfile, onStatsChanged, onViewProfile, onNavigateToTab }: ReelsFeedProps) {
  const [posts, setPosts] = React.useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = React.useState<Post | null>(null);
  const [showComments, setShowComments] = React.useState(false);
  const [comments, setComments] = React.useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = React.useState("");
  const [showNoAccountPopup, setShowNoAccountPopup] = React.useState(false);
  
  // Track comment replies and deletion confirmations
  const [replyingToComment, setReplyingToComment] = React.useState<Comment | null>(null);
  const [postToDelete, setPostToDelete] = React.useState<string | null>(null);
  
  // Track comment editing
  const [editingCommentId, setEditingCommentId] = React.useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = React.useState("");
  
  // Real-time counter simulation state
  const [activeViews, setActiveViews] = React.useState<Record<string, number>>({});
  
  // Double-tap heart animation coordinate state
  const [heartAnim, setHeartAnim] = React.useState<{ x: number; y: number; show: boolean } | null>(null);

  // Share modal state configuration
  const [shareModalConfig, setShareModalConfig] = React.useState<{
    isOpen: boolean;
    itemType: "post" | "product" | "profile";
    itemId: string;
    itemTitle: string;
  }>({
    isOpen: false,
    itemType: "post",
    itemId: "",
    itemTitle: "",
  });

  // Active playing music track in feed
  const [playingPostId, setPlayingPostId] = React.useState<string | null>(null);

  const handleToggleMusic = (postId: string, trackName: string) => {
    if (playingPostId === postId) {
      audio.stopMusic();
      setPlayingPostId(null);
    } else {
      audio.playMusic(trackName);
      setPlayingPostId(postId);
    }
  };

  // Stop music on unmount
  React.useEffect(() => {
    return () => {
      audio.stopMusic();
    };
  }, []);

  // Load posts
  const loadPosts = () => {
    setPosts(getPosts());
  };

  React.useEffect(() => {
    loadPosts();
    
    // Listen to real-time multiplayer DB sync
    const handleSync = () => {
      loadPosts();
    };
    window.addEventListener("fame_sim_db_sync", handleSync);

    // Refresh posts periodically or listen
    const interval = setInterval(() => {
      // Periodic stats tick to increase views and likes automatically simulating instant viral growth!
      setPosts(current => 
        current.map(p => {
          const addViews = Math.floor(Math.random() * 8) + 1;
          const addLikes = Math.random() < 0.15 ? Math.floor(Math.random() * 2) + 1 : 0;
          return {
            ...p,
            views: p.views + addViews,
            likes: p.likes + addLikes
          };
        })
      );
    }, 4000);

    return () => {
      window.removeEventListener("fame_sim_db_sync", handleSync);
      clearInterval(interval);
    };
  }, []);

  // Real-time counter ticking for the visually active reels on screen!
  React.useEffect(() => {
    const timer = setInterval(() => {
      setActiveViews(prev => {
        const next = { ...prev };
        posts.forEach(p => {
          const tick = Math.floor(Math.random() * 15) + 5;
          next[p.id] = (next[p.id] || p.views) + tick;
        });
        return next;
      });
    }, 800);
    return () => clearInterval(timer);
  }, [posts]);

  const handleLike = (id: string) => {
    if (!activeProfile) {
      setShowNoAccountPopup(true);
      audio.playClick();
      return;
    }
    const { liked } = toggleLikePost(id, activeProfile.id);
    if (liked) {
      audio.playLike();
    } else {
      audio.playClick();
    }
    loadPosts();
  };

  const handleDoubleTap = (e: React.MouseEvent, post: Post) => {
    if (e.detail === 2) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      setHeartAnim({ x, y, show: true });
      setTimeout(() => setHeartAnim(null), 800);

      // Trigger like only if not already liked
      if (!post.likedByActiveProfile) {
        handleLike(post.id);
      } else {
        audio.playLike();
      }
    }
  };

  const openCommentsDrawer = (post: Post) => {
    setSelectedPost(post);
    setComments(getComments(post.id));
    setShowComments(true);
    audio.playClick();
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !selectedPost) return;
    if (!activeProfile) {
      setShowNoAccountPopup(true);
      audio.playClick();
      return;
    }

    const myComm: Comment = {
      id: "comm_" + Date.now() + "_" + Math.floor(Math.random() * 100),
      postId: selectedPost.id,
      username: activeProfile.username,
      avatar: activeProfile.avatar,
      text: newCommentText.trim(),
      likes: 0,
      createdAt: new Date().toISOString(),
      isUserAdded: true
    };

    if (replyingToComment) {
      addCommentReply(replyingToComment.id, myComm);
      setReplyingToComment(null);
    } else {
      addComment(myComm);
    }

    setComments(getComments(selectedPost.id));
    setNewCommentText("");
    audio.playClick();
    loadPosts();
    onStatsChanged();

    // Simulated comments response
    setTimeout(() => {
      if (Math.random() < 0.7) {
        const randomFanName = ["fã_do_dia", "silvana_m", "leo_g", "chama_fio", "boleiro_puro"][Math.floor(Math.random() * 5)];
        const fansReply: Comment = {
          id: "comm_reply_" + Date.now(),
          postId: selectedPost.id,
          username: randomFanName,
          avatar: getRandomAvatar(randomFanName),
          text: ["Verdade!", "Mano concordo dms 🔥", "Chamaaaa!", "Brabo!", "Bela resposta! 🙌"][Math.floor(Math.random() * 5)],
          likes: Math.floor(Math.random() * 20),
          createdAt: new Date().toISOString()
        };
        addComment(fansReply);
        setComments(getComments(selectedPost.id));
        loadPosts();
      }
    }, 1200);
  };

  const handleFollowToggleInFeed = (authorId: string) => {
    if (!activeProfile) {
      setShowNoAccountPopup(true);
      audio.playClick();
      return;
    }
    toggleFollow(activeProfile.id, authorId);
    audio.playFollowerSurge();
    loadPosts();
    onStatsChanged();
  };

  const handleRepost = (postId: string) => {
    if (!activeProfile) {
      setShowNoAccountPopup(true);
      audio.playClick();
      return;
    }
    const result = repostPost(postId, activeProfile.id);
    audio.playClick();
    if (result.success) {
      loadPosts();
      onStatsChanged();
    }
  };

  const handleDeletePost = (postId: string) => {
    deletePost(postId);
    audio.playClick();
    loadPosts();
    onStatsChanged();
  };

  return (
    <div className="flex flex-col items-center w-full min-h-screen text-white pb-20 md:pb-6 md:pl-64">
      {/* Top Banner on Desktop */}
      <div className="w-full max-w-lg mt-14 md:mt-6 mb-4 px-4 hidden md:flex items-center justify-between text-zinc-300 relative z-10 font-sans">
        <h2 className="text-zinc-200 font-semibold text-lg flex items-center gap-2 font-display">
          <Volume2 className="w-4 h-4 text-pink-500 animate-bounce" /> Reels em Alta
        </h2>
        <span className="text-xs bg-white/5 border border-white/8 px-3 py-1 rounded-full text-zinc-300 font-mono backdrop-blur-sm">
          {posts.length} posts simulados
        </span>
      </div>

      {/* Main vertical Feed */}
      <div className="flex flex-col gap-4 md:gap-6 w-full max-w-lg px-0 md:px-4 mt-12 md:mt-2 relative z-10 font-sans h-[calc(100vh-130px)] md:h-[720px] overflow-y-scroll md:overflow-visible snap-y snap-mandatory no-scrollbar pb-16 md:pb-0">
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center text-zinc-500 gap-4 glass-card rounded-2xl border border-white/5">
            <div className="bg-white/5 border border-white/10 p-4 rounded-full text-6xl">🎥</div>
            <p className="text-sm text-zinc-300 font-semibold">Sem vídeos publicados</p>
            <p className="text-xs text-zinc-400">Nenhum Reels publicado ainda nesta simulação! Seja o primeiro criando um post.</p>
          </div>
        ) : (
          posts.map((post) => {
            const isMyPost = activeProfile ? post.profileId === activeProfile.id : false;
            const followingAuthor = activeProfile ? isFollowing(activeProfile.id, post.profileId) : false;
            const displayViews = activeViews[post.id] || post.views;

            return (
              <div 
                key={post.id}
                id={`post-${post.id}`}
                className="relative glass-card md:rounded-3xl overflow-hidden w-full h-[calc(100vh-140px)] md:h-[680px] shrink-0 snap-start snap-always aspect-[9/16] flex flex-col group shadow-2xl transition duration-300 border border-white/8 hover:border-white/15"
              >
                {/* Media Image Layer (Simulating vertical frame) */}
                <div 
                  className="relative w-full flex-1 bg-zinc-950 cursor-pointer overflow-hidden"
                  onClick={(e) => handleDoubleTap(e, post)}
                >
                  {post.isTextOnly ? (
                    <div className="absolute inset-0 flex flex-col justify-center items-center p-6 bg-gradient-to-b from-zinc-900 to-black select-none">
                      {/* Grid effect background */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:16px_16px]" />
                      
                      {/* Glowing cosmic lights */}
                      <div className="absolute -top-12 -left-12 w-48 h-48 bg-sky-500/10 blur-3xl rounded-full" />
                      <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-indigo-500/10 blur-3xl rounded-full" />

                      {/* X/Twitter Style Card */}
                      <div className="w-full max-w-[340px] bg-black/60 border border-white/10 p-5 rounded-2xl backdrop-blur-md relative z-10 shadow-2xl flex flex-col gap-4">
                        {/* Status Brand Header */}
                        <div className="flex items-center justify-between border-b border-white/5 pb-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={post.authorAvatar}
                              alt={post.authorUsername}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full ring-1 ring-white/10 object-cover bg-zinc-950"
                            />
                            <div className="text-left">
                              <div className="flex items-center gap-1">
                                <span className="font-bold text-xs text-white leading-tight">{post.authorFullName}</span>
                                {post.authorVerified && <span className="text-blue-400 text-[10px]">🔵</span>}
                              </div>
                              <span className="text-[10px] text-zinc-400 block leading-tight">@{post.authorUsername}</span>
                            </div>
                          </div>
                          
                          {/* Twitter Bird / X Icon Placeholder */}
                          <div className="text-zinc-550 border border-white/10 px-2 py-0.5 rounded-full bg-white/5 text-[9px] font-mono hover:text-white transition">
                            Status
                          </div>
                        </div>

                        {/* Tweet Text */}
                        <div className="text-left max-h-[220px] overflow-y-auto pr-1">
                          <p className="text-sm text-zinc-100 font-medium leading-relaxed tracking-wide whitespace-pre-line break-words select-text">
                            {post.caption}
                          </p>
                        </div>

                        {/* Meta lines */}
                        <div className="flex flex-col gap-2 pt-2 border-t border-white/5 text-[9px] text-zinc-500 text-left font-mono leading-none">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span>{new Date(post.createdAt).toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' })}</span>
                            <span>·</span>
                            <span>{new Date(post.createdAt).toLocaleDateString("pt-BR", { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                            <span>·</span>
                            <span className="text-sky-450 font-bold">Post de Fama 🚀</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={post.imageUrl}
                      alt={post.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover select-none pointer-events-none transition duration-500 group-hover:scale-102"
                    />
                  )}

                  {/* Gradient shade overlays */}
                  <div className="absolute top-0 left-0 w-full h-28 bg-gradient-to-b from-black/80 to-transparent pointer-events-none z-10" />
                  <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-black/95 to-transparent pointer-events-none z-10" />

                  {/* Header metadata bar */}
                  <div className="absolute top-4 left-4 right-4 flex flex-col items-start gap-1.5 z-20">
                    {post.isRepost && (
                      <div className="flex items-center gap-1.5 bg-black/45 border border-white/10 px-3 py-1 rounded-full text-[9px] font-bold text-emerald-400 backdrop-blur-sm shadow-md animate-pulse">
                        <Repeat className="w-3 h-3 text-emerald-400" />
                        <span>Republicado por @{post.repostedByUsername}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between w-full">
                      <div 
                        className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition"
                        onClick={() => onViewProfile && onViewProfile(post.authorUsername)}
                      >
                      <img
                        src={post.authorAvatar}
                        alt={post.authorUsername}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full ring-2 ring-white/20 object-cover bg-zinc-900"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 font-display">
                          <p className="text-sm font-bold text-white tracking-wide">
                            {post.authorUsername}
                          </p>
                          {post.authorVerified && (
                            <span className="text-blue-400 text-xs select-none" title="Verificado">🔵</span>
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-300 font-medium font-mono">@{post.authorUsername}</p>
                      </div>
                         <div className="flex items-center gap-2">
                      {isMyPost && (
                        <button
                          onClick={() => {
                            setPostToDelete(post.id);
                            audio.playClick();
                          }}
                          className="bg-red-500/20 hover:bg-red-500/40 border border-red-500/30 text-red-300 p-1.5 rounded-lg transition active:scale-95 cursor-pointer flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider"
                          title="Excluir Post"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-450" />
                          <span>Excluir</span>
                        </button>
                      )}

                      {!isMyPost && (
                        <button
                          onClick={() => handleFollowToggleInFeed(post.profileId)}
                          className={`text-[10px] font-bold px-3 py-1.5 rounded-full transition-all duration-300 border ${
                            followingAuthor 
                              ? "bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10" 
                              : "bg-gradient-to-tr from-purple-600 to-pink-500 text-white border-transparent shadow-lg shadow-pink-500/20 active:scale-95 hover:brightness-110 cursor-pointer"
                          }`}
                        >
                          {followingAuthor ? "Seguindo" : "Seguir"}
                        </button>
                      )}
                      
                      {post.isViral && (
                        <span className="flex items-center gap-0.5 text-[9px] font-semibold uppercase font-mono tracking-wider bg-pink-500 text-white px-2 py-1 rounded-md shadow-md shadow-pink-500/20">
                          <Sparkles className="w-3 h-3 text-yellow-300" /> Viral
                        </span>
                      )}
                    </div>                  </div>
                  </div>
                </div>

                  {/* DOUBLE TAB FLOATING HEART ANIMATION */}
                  {heartAnim && (
                    <div 
                      style={{ left: heartAnim.x - 40, top: heartAnim.y - 40 }}
                      className="absolute z-30 pointer-events-none text-pink-500 animate-ping"
                    >
                      <Heart className="w-20 h-20 fill-current text-pink-500" />
                    </div>
                  )}

                  {/* Overlay Bottom Contents */}
                  <div className="absolute bottom-4 left-4 right-16 z-20 text-white flex flex-col gap-2">
                    {!post.isTextOnly ? (
                      <p className="text-xs md:text-sm leading-relaxed text-zinc-100 font-medium whitespace-pre-line break-words">
                        {post.caption}
                      </p>
                    ) : (
                      <div className="flex items-center gap-1.5 text-[10px] text-zinc-300 font-bold bg-black/40 border border-white/10 py-1 px-3 rounded-full w-fit backdrop-blur-md">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
                        <span>Publicado como Status</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-zinc-300 font-mono bg-white/12 border border-white/8 backdrop-blur px-2.5 py-1 rounded-full">
                        {new Date(post.createdAt).toLocaleDateString("pt-BR")}
                      </span>
                      {onNavigateToTab && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onNavigateToTab("trends");
                            audio.playClick();
                          }}
                          className="text-[10px] font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30 rounded-full px-2.5 py-1 flex items-center gap-1.5 backdrop-blur-md transition-all duration-300 hover:bg-pink-500 hover:text-white cursor-pointer hover:scale-105 active:scale-95"
                          title="Explorar as tendências no Feed"
                        >
                          <span>📈</span>
                          <span>Tendências</span>
                        </button>
                      )}
                      {post.music && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleMusic(post.id, post.music!);
                          }}
                          className={`text-[10px] font-bold border rounded-full px-2.5 py-1 flex items-center gap-1.5 backdrop-blur-md transition-all duration-300 transform active:scale-95 cursor-pointer max-w-[220px] ${
                            playingPostId === post.id
                              ? "bg-purple-500 text-black border-purple-400 animate-pulse font-black shadow-lg shadow-purple-500/20"
                              : "bg-purple-950/40 text-purple-300 border-purple-500/20 hover:bg-purple-500/20 hover:text-white"
                          }`}
                          title="Clique para Ouvir / Pausar a trilha deste Reels"
                        >
                          <span className={playingPostId === post.id ? "animate-pulse" : ""}>🎵</span>
                          <span className="truncate max-w-[120px]">{post.music}</span>
                          <span className={`text-[8px] px-1 py-0.5 rounded font-mono font-bold tracking-widest ${
                            playingPostId === post.id ? "bg-black/20 text-black" : "bg-white/10 text-zinc-300"
                          } ml-1`}>
                            {playingPostId === post.id ? "PAUSAR" : "OUVIR"}
                          </span>
                          <MusicEqualizer active={playingPostId === post.id} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Interactions Side panel inside Reel layout */}
                  <div className="absolute bottom-6 right-3 flex flex-col items-center gap-4 z-20 text-white">
                    <div className="flex flex-col items-center gap-0.5">
                      <div className="bg-white/10 backdrop-blur-md p-2.5 rounded-full border border-white/15 text-zinc-350 shadow-md">
                        <span className="text-xs font-bold leading-none font-mono text-emerald-400">LIVE</span>
                      </div>
                      <p className="text-[10px] font-bold font-mono text-zinc-200 mt-1">
                        {formatCompactNumber(displayViews)}
                      </p>
                      <p className="text-[8px] text-zinc-455 uppercase tracking-widest font-mono select-none">Views</p>
                    </div>

                    <div className="flex flex-col items-center gap-0.5">
                      <button
                        onClick={() => handleLike(post.id)}
                        className={`p-2.5 rounded-full border backdrop-blur transition-all duration-300 shadow-md cursor-pointer ${
                          post.likedByActiveProfile 
                            ? "bg-pink-500/25 text-pink-400 border-pink-500 scale-110 shadow-lg" 
                            : "bg-white/10 text-white/90 hover:text-pink-400 border-white/15 hover:bg-white/20 hover:scale-105 active:scale-90"
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${post.likedByActiveProfile ? "fill-current" : ""}`} />
                      </button>
                      <p className="text-[10px] font-bold font-mono text-zinc-200 mt-1">
                        {formatCompactNumber(post.likes)}
                      </p>
                      <p className="text-[8px] text-zinc-450 uppercase tracking-widest font-mono select-none">Likes</p>
                    </div>

                    <div className="flex flex-col items-center gap-0.5">
                      <button
                        onClick={() => openCommentsDrawer(post)}
                        className="bg-white/10 backdrop-blur-md p-2.5 rounded-full border border-white/15 text-white/90 hover:text-purple-400 hover:border-purple-500 hover:bg-white/20 hover:scale-105 transition duration-250 active:scale-95 shadow-md cursor-pointer"
                      >
                        <MessageCircle className="w-5 h-5" />
                      </button>
                      <p className="text-[10px] font-bold font-mono text-zinc-200 mt-1">
                        {post.commentsCount.toLocaleString()}
                      </p>
                      <p className="text-[8px] text-zinc-450 uppercase tracking-widest font-mono select-none">Fans</p>
                    </div>

                    <div className="flex flex-col items-center gap-0.5">
                      {(() => {
                        const hasReposted = activeProfile && posts.some(p => p.isRepost && p.repostId === post.id && p.profileId === activeProfile.id);
                        return (
                          <button
                            onClick={() => handleRepost(post.id)}
                            className={`p-2.5 rounded-full border backdrop-blur transition duration-250 hover:scale-105 active:scale-95 shadow-md cursor-pointer ${
                              hasReposted
                                ? "bg-emerald-500/30 border-emerald-500 text-emerald-400 scale-105 animate-pulse"
                                : "bg-white/10 border-white/15 text-white/90 hover:text-emerald-400 hover:border-emerald-500 hover:bg-white/20"
                            }`}
                            title={hasReposted ? "Remover republicação" : "Republicar este vídeo"}
                          >
                            <Repeat className="w-5 h-5" />
                          </button>
                        );
                      })()}
                      <p className="text-[10px] font-bold font-mono text-zinc-200 mt-1">
                        {post.reachDetails.shares.toLocaleString()}
                      </p>
                      <p className="text-[8px] text-zinc-450 uppercase tracking-widest font-mono select-none">Repub.</p>
                    </div>

                    <div className="flex flex-col items-center gap-0.5">
                      <button
                        onClick={() => {
                          audio.playClick();
                          // Open active sharing modal trigger!
                          setShareModalConfig({
                            isOpen: true,
                            itemType: "post",
                            itemId: post.id,
                            itemTitle: `Reels de @${post.authorUsername}: "${post.caption}"`
                          });
                          
                          // Earn small engagement view reward for sharing!
                          const allPosts = getPosts();
                          const pIdx = allPosts.findIndex(p => p.id === post.id);
                          if (pIdx !== -1) {
                            allPosts[pIdx].views += 15000;
                            savePosts(allPosts);
                          }
                          loadPosts();
                          if (onStatsChanged) {
                            onStatsChanged();
                          }
                        }}
                        className="bg-white/10 backdrop-blur-md p-2.5 rounded-full border border-white/15 text-white/95 hover:text-emerald-400 hover:border-emerald-500 hover:bg-white/20 hover:scale-105 transition duration-250 active:scale-95 shadow-md cursor-pointer"
                      >
                        <Share2 className="w-5 h-5" />
                      </button>
                      <p className="text-[10px] font-bold font-mono text-zinc-200 mt-1">
                        {post.reachDetails.shares.toLocaleString()}
                      </p>
                      <p className="text-[8px] text-zinc-450 uppercase tracking-widest font-mono select-none">Shares</p>
                    </div>
                  </div>

                </div>
              </div>
            );
          })
        )}
      </div>

      {/* COMMENTS SHEET DRAWER VIEW LAYER */}
      {showComments && selectedPost && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-end justify-center z-50 p-0 md:p-6 font-sans">
          <div className="absolute inset-0 cursor-pointer" onClick={() => setShowComments(false)} />

          <div className="glass-panel-heavy border border-white/15 rounded-t-3xl md:rounded-3xl w-full max-w-lg h-[80vh] md:h-[600px] flex flex-col z-10 overflow-hidden shadow-2xl relative">
            
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5 backdrop-blur-sm">
              <div className="flex flex-col text-left">
                <h3 className="text-sm font-bold text-white font-display">Comentários Inteligentes (Fã Feed)</h3>
                <p className="text-[10px] text-zinc-300">Engajamento automático simulado por IA baseado no post</p>
              </div>
              <button 
                onClick={() => setShowComments(false)}
                className="text-zinc-200 hover:text-white font-medium text-xs bg-white/5 border border-white/10 hover:bg-white/10 px-3 py-1.5 rounded-xl transition"
              >
                Fechar
              </button>
            </div>

            {/* Replying banner indicator */}
            {replyingToComment && (
              <div className="px-4 py-2 bg-purple-950/60 border-b border-purple-500/20 text-[10px] flex justify-between items-center text-purple-300 font-mono">
                <span>Respondendo a <strong className="text-white">@{replyingToComment.username}</strong></span>
                <button 
                  type="button" 
                  onClick={() => {
                    setReplyingToComment(null);
                    setNewCommentText("");
                    audio.playClick();
                  }}
                  className="text-red-400 hover:text-red-300 font-bold bg-white/5 hover:bg-white/10 px-2 py-0.5 rounded cursor-pointer transition text-[9px]"
                >
                  Limpar
                </button>
              </div>
            )}

            {/* Manual user response submission field */}
            <form onSubmit={handlePostComment} className="p-4 border-b border-white/10 bg-black/40 backdrop-blur-md flex items-center gap-2">
              <input
                type="text"
                placeholder="Escreva um comentário para o vídeo..."
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                className="flex-1 glass-input px-4 py-3 rounded-xl text-xs text-white placeholder-zinc-400 outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 font-medium transition"
              />
              <button
                type="submit"
                disabled={!newCommentText.trim()}
                className="bg-gradient-to-tr from-purple-600 to-pink-500 hover:brightness-110 active:scale-95 border border-white/10 disabled:opacity-40 disabled:hover:scale-100 text-white px-4 py-3 rounded-xl font-bold text-xs transition duration-150 flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/10 cursor-pointer shrink-0"
              >
                <span>Enviar</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Comment List */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 text-left">
              {comments.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center text-zinc-400 h-full">
                  <div className="text-4xl mb-2">💬</div>
                  <p className="text-xs">Chame mais fãs respondendo seus comentários!</p>
                </div>
              ) : (
                comments.map((comm) => (
                  <div key={comm.id} className="flex flex-col border-b border-white/5 pb-2">
                    <div className="flex gap-3 text-sm items-start group animation-fade p-2 rounded-2xl hover:bg-white/5 border border-transparent hover:border-white/5 transition duration-200">
                      <img
                        src={comm.avatar || getRandomAvatar(comm.username)}
                        alt={comm.username}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full bg-zinc-850 object-cover mt-0.5 cursor-pointer hover:scale-105 transition"
                        onClick={() => {
                          setShowComments(false);
                          onViewProfile && onViewProfile(comm.username);
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span 
                            className="font-bold text-xs text-white cursor-pointer hover:underline"
                            onClick={() => {
                              setShowComments(false);
                              onViewProfile && onViewProfile(comm.username);
                            }}
                          >
                            @{comm.username}
                          </span>
                          {comm.isUserAdded && (
                            <span className="bg-emerald-600 text-white text-[8px] px-1 rounded uppercase font-mono font-bold leading-none py-0.5">Voz</span>
                          )}
                          
                          {/* Responder button */}
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingToComment(comm);
                              setNewCommentText(`@${comm.username} `);
                              audio.playClick();
                            }}
                            className="text-[10px] text-purple-400 hover:text-white font-bold transition ml-2 cursor-pointer bg-purple-500/10 px-1.5 py-0.5 rounded-md hover:bg-purple-500/20"
                            title="Responder a este fã"
                          >
                            Responder
                          </button>

                          {/* Inline editor toggle button */}
                          {editingCommentId !== comm.id && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCommentId(comm.id);
                                setEditingCommentText(comm.text);
                                audio.playClick();
                              }}
                              className="opacity-60 md:opacity-0 group-hover:opacity-100 focus:opacity-100 text-zinc-400 hover:text-purple-400 p-0.5 rounded transition cursor-pointer ml-1.5"
                              title="Alterar comentário"
                            >
                              <Edit2 className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                        
                        {editingCommentId === comm.id ? (
                          <div className="flex flex-col gap-2 mt-2 w-full">
                            <textarea
                              value={editingCommentText}
                              onChange={(e) => setEditingCommentText(e.target.value)}
                              rows={2}
                              className="w-full bg-zinc-900 border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white placeholder-zinc-500 outline-none focus:ring-1 focus:ring-purple-500/50"
                            />
                            <div className="flex gap-2 justify-end">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCommentId(null);
                                  setEditingCommentText("");
                                }}
                                className="text-[10px] bg-white/5 border border-white/10 hover:bg-white/10 px-2 py-1 rounded font-bold cursor-pointer transition text-zinc-300"
                              >
                                Cancelar
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (editingCommentText.trim()) {
                                    updateComment(comm.id, editingCommentText.trim());
                                    if (selectedPost) {
                                      setComments(getComments(selectedPost.id));
                                    }
                                    setEditingCommentId(null);
                                    setEditingCommentText("");
                                    audio.playClick();
                                  }
                                }}
                                className="text-[10px] bg-gradient-to-r from-purple-550 to-pink-500 hover:brightness-110 px-3 py-1 rounded font-bold cursor-pointer transition text-white"
                              >
                                Salvar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-zinc-200 text-xs mt-1 leading-relaxed break-words whitespace-pre-line">{comm.text}</p>
                        )}
                      </div>

                      <div className="flex flex-col items-center gap-0.5 text-zinc-400 hover:text-pink-500">
                        <button 
                          onClick={() => {
                            audio.playClick();
                            comm.likes += 1;
                            setComments([...comments]);
                          }} 
                          className="text-zinc-400 hover:text-pink-500 active:scale-90 transition p-1"
                        >
                          <Heart className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[9px] font-mono leading-none">{comm.likes}</span>
                      </div>
                    </div>

                    {/* Replies cascading render */}
                    {comm.replies && comm.replies.length > 0 && (
                      <div className="pl-6 mt-1 flex flex-col gap-2 border-l-2 border-purple-500/20 ml-6 py-1">
                        {comm.replies.map((reply) => (
                          <div key={reply.id} className="flex gap-2.5 text-xs items-start p-2 rounded-xl bg-purple-950/20 border border-purple-500/5 hover:border-purple-500/10 transition">
                            <img 
                              src={reply.avatar || getRandomAvatar(reply.username)} 
                              alt={reply.username} 
                              className="w-6 h-6 rounded-full object-cover bg-zinc-850" 
                            />
                            <div className="flex-1 min-w-0">
                              <span className="font-bold text-[11px] text-zinc-200">@{reply.username}</span>
                              {reply.isUserAdded && (
                                <span className="bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 text-[7px] px-1 rounded uppercase font-mono font-bold py-0.2 ml-1">Voz</span>
                              )}
                              <p className="text-zinc-350 text-xs mt-0.5 leading-relaxed break-words whitespace-pre-line">{reply.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>


          </div>
        </div>
      )}

      {/* Excluir Post Safety Confirmation Dialog Modal */}
      {postToDelete && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 font-sans">
          <div className="glass-panel-heavy p-6 rounded-3xl w-full max-w-sm border border-red-500/25 text-center shadow-2xl relative transition animate-scale">
            <h3 className="text-base font-black text-red-400 font-display mb-2 flex items-center justify-center gap-2">
              🚨 Excluir de Verdade?
            </h3>
            <p className="text-xs text-zinc-300 mb-6 leading-relaxed">
              Você está prestes a deletar este Reels. Todo o engajamento virtual acumulado por ele será permanentemente excluído!
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => {
                  setPostToDelete(null);
                  audio.playClick();
                }}
                className="bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold font-mono text-zinc-300 px-4 py-2.5 rounded-xl transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  handleDeletePost(postToDelete);
                  setPostToDelete(null);
                }}
                className="bg-gradient-to-r from-red-600 to-red-700 hover:brightness-110 text-white text-xs font-bold font-mono px-4 py-2.5 rounded-xl transition cursor-pointer shadow-lg shadow-red-650/20"
              >
                Sim, Excluir!
              </button>
            </div>
          </div>
        </div>
      )}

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
