import React from "react";
import { Send, Search, MessageSquare, ChevronLeft, User, Sparkles, AlertCircle } from "lucide-react";
import { Profile } from "../types";
import { 
  getProfiles, 
  getPosts,
  getFriends,
  getChatContacts,
  fetchServerChats, 
  fetchServerMessages, 
  sendChatMessage 
} from "../utils/mockDb";
import { audio } from "../utils/audioHelper";
import { motion, AnimatePresence } from "motion/react";

interface ChatsViewProps {
  activeProfile: Profile | null;
  initialPartnerId?: string | null;
  onClearInitialPartner?: () => void;
}

export default function ChatsView({ activeProfile, initialPartnerId, onClearInitialPartner }: ChatsViewProps) {
  const [chats, setChats] = React.useState<any[]>([]);
  const [messages, setMessages] = React.useState<any[]>([]);
  const [selectedChat, setSelectedChat] = React.useState<any | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [inputValue, setInputValue] = React.useState("");
  const [isTyping, setIsTyping] = React.useState(false);
  const [loadingChats, setLoadingChats] = React.useState(true);
  
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  // Load chats on mount and active profile change
  const loadChats = React.useCallback(async () => {
    if (!activeProfile) return;
    setLoadingChats(true);
    const serverChats = await fetchServerChats();
    // Filter chats where activeProfile is a participant
    const myChats = serverChats.filter((c: any) => 
      c.participants && c.participants.includes(activeProfile.id)
    );
    // Sort chats by last message time
    myChats.sort((a: any, b: any) => 
      new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    );
    setChats(myChats);
    setLoadingChats(false);
  }, [activeProfile]);

  React.useEffect(() => {
    loadChats();

    // Listen to db sync events to keep chats updated
    const handleSync = () => {
      loadChats();
    };
    window.addEventListener("fame_sim_db_sync", handleSync);
    return () => {
      window.removeEventListener("fame_sim_db_sync", handleSync);
    };
  }, [loadChats]);

  // Handle auto-selection of chat when navigating with initialPartnerId
  React.useEffect(() => {
    if (initialPartnerId && activeProfile) {
      const existingChat = chats.find((c: any) => 
        c.participants && 
        c.participants.includes(activeProfile.id) && 
        c.participants.includes(initialPartnerId)
      );
      if (existingChat) {
        setSelectedChat(existingChat);
        if (onClearInitialPartner) onClearInitialPartner();
      } else {
        const generatedId = [activeProfile.id, initialPartnerId].sort().join("_");
        setSelectedChat({
          id: generatedId,
          participants: [activeProfile.id, initialPartnerId],
          lastMessageText: "Envie uma mensagem para iniciar o chat!",
          lastMessageTime: new Date().toISOString()
        });
        if (onClearInitialPartner) onClearInitialPartner();
      }
    }
  }, [initialPartnerId, chats, activeProfile, onClearInitialPartner]);

  // Load messages whenever selected chat changes
  const loadMessages = React.useCallback(async () => {
    if (!selectedChat) return;
    const msgs = await fetchServerMessages(selectedChat.id);
    msgs.sort((a: any, b: any) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    setMessages(msgs);
  }, [selectedChat]);

  React.useEffect(() => {
    loadMessages();
    
    // Polling messages every 2.5 seconds when active
    let interval: NodeJS.Timeout | null = null;
    if (selectedChat) {
      interval = setInterval(() => {
        loadMessages();
      }, 2500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedChat, loadMessages]);

  // Scroll to bottom on messages update or typing indicator change
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const getChatPartner = (chat: any) => {
    if (!activeProfile) return null;
    const partnerId = chat.participants.find((id: string) => id !== activeProfile.id);
    const profiles = getProfiles();
    const found = profiles.find(p => p.id === partnerId);
    if (found) return found;

    // Return fake placeholder if player was deleted
    return {
      id: partnerId || "deleted",
      username: "algoritmo",
      fullName: "Agente do Algoritmo",
      bio: "Fã secreto do seu canal e analista oficial do Instafdm AI",
      avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150",
      verified: true,
      followers: 99999999
    };
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !activeProfile || !selectedChat) return;

    const textToSend = inputValue.trim();
    setInputValue("");
    audio.playClick();

    const partner = getChatPartner(selectedChat);
    if (!partner) return;

    // Optimistically add client message
    const tempUserMsg = {
      id: "temp_user_" + Date.now(),
      chatId: selectedChat.id,
      senderId: activeProfile.id,
      senderUsername: activeProfile.username,
      senderAvatar: activeProfile.avatar,
      text: textToSend,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);

    // Show typing state after 400ms to simulate realism
    const typingTimeout = setTimeout(() => {
      setIsTyping(true);
    }, 400000 / 1000000); // instantly basically but natural

    setIsTyping(true);

    const result = await sendChatMessage(
      activeProfile.id,
      activeProfile.username,
      activeProfile.avatar,
      partner.id,
      textToSend
    );

    clearTimeout(typingTimeout);

    if (result && result.success) {
      // Re-load chats to show latest preview message
      loadChats();
      // Add official server version of user message
      loadMessages().then(() => {
        setIsTyping(false);
      });
    } else {
      setIsTyping(false);
    }
  };

  const handleSelectPartner = (partner: any) => {
    if (!activeProfile) return;
    const chatId = [activeProfile.id, partner.id].sort().join("_");
    
    let chat = chats.find(c => c.id === chatId);
    if (!chat) {
      chat = {
        id: chatId,
        participants: [activeProfile.id, partner.id],
        lastMessageText: "Envie uma mensagem para iniciar o papo!",
        lastMessageTime: new Date().toISOString()
      };
      setChats(prev => [chat, ...prev]);
    }
    
    setSelectedChat(chat);
    setSearchQuery("");
    audio.playClick();
  };

  // Filter possible counterparts from followers and mutual friends!
  const friendsList = activeProfile ? getChatContacts(activeProfile.id) : [];
  const searchResults = searchQuery.trim() === "" 
    ? [] 
    : friendsList.filter(p => 
        p.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.fullName.toLowerCase().includes(searchQuery.toLowerCase())
      );

  return (
    <div className="pt-20 pb-20 md:pb-6 pl-0 md:pl-68 pr-0 md:pr-6 min-h-screen flex flex-col h-[calc(100vh-80px)] md:h-screen w-full select-none">
      
      {!activeProfile ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="glass-panel max-w-sm rounded-3xl p-8 border border-white/10 flex flex-col items-center gap-4">
            <AlertCircle className="w-12 h-12 text-yellow-500" />
            <h2 className="text-lg font-bold">Sem Perfil Ativo</h2>
            <p className="text-xs text-zinc-400">
              Crie ou selecione uma conta no seletor de perfil (canto inferior esquerdo ou topo na barra móvel) para conversar com outros influenciadores!
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden glass-panel border border-white/10 rounded-2xl md:rounded-3xl shadow-2xl h-full">
          
          {/* Chats Sidebar */}
          <div className={`w-full md:w-80 flex flex-col border-r border-white/10 bg-black/20 ${selectedChat ? "hidden md:flex" : "flex"}`}>
            
            {/* Header / Search */}
            <div className="p-4 border-b border-white/10 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-purple-400" />
                <h2 className="text-base font-black uppercase tracking-wider font-display bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                  Directs (Chats)
                </h2>
              </div>

              {/* Contact Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Buscar criador de conteúdo..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition"
                  id="chat-search"
                />
              </div>
            </div>

            {/* Results / List Area */}
            <div className="flex-1 overflow-y-auto min-h-0">
              
              {/* Contacts Selection Horizontal Bar */}
              {searchQuery.trim() === "" && activeProfile && (
                <div className="px-4 py-3 border-b border-white/5 scrollbar-none bg-black/10">
                  <p className="text-[9px] uppercase font-black text-purple-400 tracking-wider mb-2.5">
                    Contatos Disponíveis (Seguidores e Amigos)
                  </p>
                  <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none select-none">
                    {getChatContacts(activeProfile.id).length === 0 ? (
                      <p className="text-[10px] text-zinc-500 italic leading-snug">
                        Siga e seja seguido por criadores de conteúdo ou conquiste seguidores para iniciar conversas!
                      </p>
                    ) : (
                      getChatContacts(activeProfile.id).map((friend) => (
                        <button
                          key={friend.id}
                          onClick={() => handleSelectPartner(friend)}
                          className="flex flex-col items-center gap-1 focus:outline-none flex-shrink-0 cursor-pointer group"
                        >
                          <div className="relative">
                            <img
                              src={friend.avatar}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full object-cover border-2 border-purple-500 bg-zinc-900 group-hover:scale-105 transition"
                            />
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-zinc-950" />
                          </div>
                          <span className="text-[8px] font-extrabold text-zinc-400 group-hover:text-white max-w-[54px] truncate transition">
                            @{friend.username}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Search Results */}
              {searchQuery.trim() !== "" && (
                <div className="border-b border-white/10 pb-2">
                  <p className="text-[10px] uppercase font-black text-purple-400 px-4 pt-3 pb-1 tracking-wider">
                    Resultados da Busca
                  </p>
                  {searchResults.length === 0 ? (
                    <p className="text-xs text-zinc-500 px-4 py-2">Nenhum criador encontrado.</p>
                  ) : (
                    searchResults.map((partner) => (
                      <button
                        key={partner.id}
                        onClick={() => handleSelectPartner(partner)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 text-left transition"
                        id={`btn-search-partner-${partner.id}`}
                      >
                        <img 
                          src={partner.avatar} 
                          alt="" 
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover border border-white/15 bg-zinc-900" 
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate flex items-center gap-1">
                            @{partner.username}
                            {partner.verified && <span className="text-blue-400 text-[10px]">✓</span>}
                          </p>
                          <p className="text-[10px] text-zinc-400 truncate">{partner.fullName}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}

              {/* Active Conversations */}
              <div className="py-2">
                <p className="text-[10px] uppercase font-black text-zinc-500 px-4 py-1 tracking-wider">
                  Conversas Ativas
                </p>
                {loadingChats ? (
                  <div className="flex justify-center py-6">
                    <span className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : chats.length === 0 ? (
                  <div className="text-center py-8 px-4 flex flex-col gap-2">
                    <p className="text-xs text-zinc-500">Nenhuma conversa ativada ainda.</p>
                    <p className="text-[10px] text-zinc-650 leading-relaxed">
                      Digite o nome de uma pessoa no campo de busca acima e clique para enviar uma DM!
                    </p>
                  </div>
                ) : (
                  chats.map((chat) => {
                    const partner = getChatPartner(chat);
                    if (!partner) return null;
                    const isSelected = selectedChat && selectedChat.id === chat.id;

                    return (
                      <button
                        key={chat.id}
                        onClick={() => { setSelectedChat(chat); audio.playClick(); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left transition border-b border-white/5 ${
                          isSelected ? "bg-white/10" : "hover:bg-white/5"
                        }`}
                        id={`btn-active-chat-${chat.id}`}
                      >
                        <img
                          src={partner.avatar}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-white/15 bg-zinc-900 flex-shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-white truncate flex items-center gap-1">
                              @{partner.username}
                              {partner.verified && <span className="text-blue-400 text-[10px]">✓</span>}
                            </p>
                            <span className="text-[8px] text-zinc-550 font-mono flex-shrink-0">
                              {new Date(chat.lastMessageTime).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <p className="text-[10px] text-zinc-400 truncate mt-0.5 leading-normal">
                            {chat.lastMessageText}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Active Chat Panel */}
          <div className={`flex-1 flex flex-col bg-zinc-950/60 relative ${!selectedChat ? "hidden md:flex" : "flex"}`}>
            
            {selectedChat ? (
              <>
                {/* Chat Header */}
                {(() => {
                  const partner = getChatPartner(selectedChat);
                  if (!partner) return null;

                  return (
                    <>
                      <div className="p-4 border-b border-white/10 flex items-center gap-3 bg-black/40 relative z-10">
                        {/* Return/Back button on mobile */}
                        <button
                          onClick={() => setSelectedChat(null)}
                          className="md:hidden p-1.5 -ml-1 hover:bg-white/10 rounded-full transition text-zinc-300"
                          id="chat-back"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>

                        <img 
                          src={partner.avatar} 
                          alt="" 
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-white/15 bg-zinc-900" 
                        />
                        <div className="min-w-0 pr-2">
                          <h3 className="text-xs font-bold text-white truncate flex items-center gap-1">
                            {partner.fullName}
                            {partner.verified && <span className="text-blue-400 text-[10px]">✓</span>}
                          </h3>
                          <p className="text-[9px] text-zinc-400 truncate leading-none mt-0.5">
                            @{partner.username} • {partner.followers >= 1000000 
                              ? `${(partner.followers / 1000000).toFixed(1)}M` 
                              : `${(partner.followers / 1000).toFixed(0)}K`
                            } seguidores
                          </p>
                        </div>
                      </div>
                    </>
                  );
                })()}

                {/* Messages List Container */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 relative">
                  {/* Grid background mesh overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff01_1px,transparent_1px),linear-gradient(to_bottom,#ffffff01_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

                  {messages.map((msg) => {
                    const isOwnMessage = msg.senderId === activeProfile.id;

                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-2.5 ${isOwnMessage ? "justify-end" : "justify-start"}`}
                        id={`chat-msg-${msg.id}`}
                      >
                        {!isOwnMessage && (
                          <img 
                            src={msg.senderAvatar} 
                            alt="" 
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-full object-cover border border-white/5 mt-0.5 bg-zinc-900" 
                          />
                        )}

                        <div className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 text-xs relative ${
                          isOwnMessage 
                            ? "bg-gradient-to-br from-purple-600/90 to-pink-600/90 text-white rounded-tr-sm border border-purple-500/10 shadow-lg" 
                            : "bg-zinc-900/90 border border-white/10 text-zinc-100 rounded-tl-sm shadow-md"
                        }`}>
                          {(() => {
                            const text = msg.text || "";
                            if (text.startsWith("[SHARE:") && text.endsWith("]")) {
                              const parts = text.slice(7, -1).split(":");
                              const type = parts[0]; // "POST" | "PRODUCT" | "PROFILE"
                              const id = parts[1];

                              if (type === "POST") {
                                const posts = getPosts();
                                const post = posts.find(p => p.id === id);
                                if (post) {
                                  return (
                                    <div className="flex flex-col gap-2 p-0.5 text-left min-w-[190px]">
                                      <p className="text-[9px] text-purple-400 font-black uppercase tracking-wider flex items-center gap-1.5 font-sans leading-none">
                                        🎬 Reels Compartilhado
                                      </p>
                                      {post.imageUrl && (
                                        <div 
                                          className="relative aspect-video rounded-xl overflow-hidden border border-white/10 bg-black bg-center bg-cover shadow-inner" 
                                          style={{ backgroundImage: `url(${post.imageUrl})` }}
                                        >
                                          <div className="absolute inset-0 bg-black/40" />
                                          <span className="absolute bottom-1 right-1 text-[7px] bg-black/75 px-1 py-0.5 rounded font-mono text-zinc-300 border border-white/5">
                                            {post.views >= 1000000 
                                              ? `${(post.views / 1000000).toFixed(1)}M` 
                                              : `${(post.views / 1000).toFixed(0)}K`
                                            } views
                                          </span>
                                        </div>
                                      )}
                                      <div className="text-left leading-normal mt-0.5">
                                        <p className="text-[10px] text-zinc-300 line-clamp-2 italic font-sans" style={{ maxWidth: "210px" }}>"{post.caption}"</p>
                                        <p className="text-[9px] text-zinc-400 font-extrabold mt-1">Criador: @{post.authorUsername}</p>
                                      </div>
                                      <button
                                        onClick={() => {
                                          audio.playClick();
                                          window.dispatchEvent(new CustomEvent("fame_sim_switch_tab", {
                                            detail: { tab: "feed", postId: post.id }
                                          }));
                                        }}
                                        className="mt-1 w-full py-1.5 px-2 bg-gradient-to-r from-purple-500/25 to-pink-500/25 hover:brightness-110 active:scale-95 border border-purple-500/20 rounded-xl text-[9px] font-black uppercase tracking-wider text-center text-zinc-200 cursor-pointer shadow-sm transition"
                                      >
                                        Assistir & Interagir 🚀
                                      </button>
                                    </div>
                                  );
                                } else {
                                  return <p className="text-[10px] text-zinc-500 italic">🎬 Reels não disponível</p>;
                                }
                              }

                              if (type === "PRODUCT") {
                                const systemProducts = [
                                  { id: "ring_light", name: "Ring Light PRO", price: 350 },
                                  { id: "mic", name: "Microfone de Lapela Solapa", price: 1200 },
                                  { id: "led", name: "Fitas LED RGB Sync", price: 2500 },
                                  { id: "smartphone", name: "Super Smartphone de Creator", price: 15000 },
                                  { id: "writer_ia", name: "Roteirista Copywriter IA", price: 95000 }
                                ];
                                
                                let customListings: any[] = [];
                                try {
                                  const profiles = getProfiles();
                                  profiles.forEach(p => {
                                    const listStr = localStorage.getItem(`fame_sim_custom_listings_${p.id}`);
                                    if (listStr) customListings.push(...JSON.parse(listStr));
                                  });
                                  const globalListStr = localStorage.getItem("fame_sim_global_custom_listings");
                                  if (globalListStr) customListings.push(...JSON.parse(globalListStr));
                                } catch (e) {}

                                const allProducts = [...systemProducts, ...customListings];
                                const product = allProducts.find(p => p.id === id);

                                if (product) {
                                  const image = product.imageUrl || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=200";
                                  return (
                                    <div className="flex flex-col gap-2 p-0.5 text-left min-w-[190px]">
                                      <p className="text-[9px] text-pink-400 font-black uppercase tracking-wider flex items-center gap-1.5 font-sans leading-none">
                                        🛍️ Produto Compartilhado
                                      </p>
                                      <div className="flex gap-2 bg-black/40 p-2 rounded-xl border border-white/5 shadow-inner">
                                        <img src={image} className="w-10 h-10 rounded-lg object-cover border border-white/10 flex-shrink-0" referrerPolicy="no-referrer" />
                                        <div className="min-w-0 flex-1">
                                          <p className="text-[10px] font-black truncate leading-tight text-zinc-200">{product.name}</p>
                                          <p className="text-[9px] font-mono text-emerald-400 font-extrabold mt-1 font-mono">R$ {product.price.toLocaleString("pt-BR")}</p>
                                        </div>
                                      </div>
                                      <button
                                        onClick={() => {
                                          audio.playClick();
                                          window.dispatchEvent(new CustomEvent("fame_sim_switch_tab", {
                                            detail: { tab: "shop" }
                                          }));
                                        }}
                                        className="mt-1 w-full py-1.5 px-2 bg-gradient-to-r from-emerald-500/25 to-teal-500/25 hover:brightness-110 active:scale-95 border border-emerald-500/30 rounded-xl text-[9px] font-black uppercase tracking-wider text-center text-zinc-200 cursor-pointer shadow-sm transition"
                                      >
                                        Ver na Loja 🛍️
                                      </button>
                                    </div>
                                  );
                                } else {
                                  return <p className="text-[10px] text-zinc-500 italic">🛍️ Produto indisponível</p>;
                                }
                              }

                              if (type === "PROFILE") {
                                const profiles = getProfiles();
                                const profile = profiles.find(p => p.id === id || p.username === id);

                                if (profile) {
                                  return (
                                    <div className="flex flex-col gap-2 p-0.5 text-left min-w-[190px]">
                                      <p className="text-[9px] text-cyan-400 font-black uppercase tracking-wider flex items-center gap-1.5 font-sans leading-none">
                                        👤 Perfil Recomendado
                                      </p>
                                      <div className="flex items-center gap-2 bg-black/20 p-2 rounded-xl border border-white/5">
                                        <img src={profile.avatar} className="w-8 h-8 rounded-full object-cover border border-white/10 flex-shrink-0" referrerPolicy="no-referrer"/>
                                        <div className="min-w-0 flex-1">
                                          <p className="text-[10px] font-black truncate text-zinc-100 leading-tight">@{profile.username}</p>
                                          <p className="text-[9px] text-zinc-500 truncate">{profile.fullName}</p>
                                        </div>
                                      </div>
                                      <div className="flex justify-between items-center text-[8px] bg-black/15 px-2 py-1 rounded-lg text-zinc-400 border border-white/5">
                                        <span>Seguidores</span>
                                        <span className="font-extrabold text-zinc-200 font-mono">
                                          {profile.followers >= 1000000 
                                            ? `${(profile.followers / 1000000).toFixed(1)}M` 
                                            : `${(profile.followers / 100).toFixed(0)}K`
                                          }
                                        </span>
                                      </div>
                                      <button
                                        onClick={() => {
                                          audio.playClick();
                                          window.dispatchEvent(new CustomEvent("fame_sim_switch_tab", {
                                            detail: { tab: "feed", visitedUsername: profile.username }
                                          }));
                                        }}
                                        className="w-full py-1.5 px-2 bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 rounded-xl text-[9px] font-black uppercase tracking-wider text-center text-zinc-200 cursor-pointer shadow-sm transition"
                                      >
                                        Ir para o Perfil ✨
                                      </button>
                                    </div>
                                  );
                                } else {
                                  return <p className="text-[10px] text-zinc-500 italic">👤 Perfil não encontrado</p>;
                                }
                              }
                            }

                            return <p className="leading-relaxed break-words whitespace-pre-wrap">{text}</p>;
                          })()}
                          <span className="text-[7px] text-zinc-500 font-mono block text-right mt-1.5">
                            {new Date(msg.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Character typing bubble */}
                  {isTyping && (
                    <div className="flex gap-2.5 items-center justify-start anim-fade-in" id="chat-typing">
                      {(() => {
                        const partner = getChatPartner(selectedChat);
                        return (
                          <>
                            {partner && (
                              <img 
                                src={partner.avatar} 
                                alt="" 
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-full object-cover border border-white/5 bg-zinc-900" 
                              />
                            )}
                            <div className="bg-white/5 border border-white/5 rounded-2xl px-4 py-2.5 flex items-center gap-1 rounded-tl-sm w-fit backdrop-blur-md">
                              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Form Message Composer Box */}
                <form 
                  onSubmit={handleSendMessage}
                  className="p-3 border-t border-white/10 bg-black/40 flex items-center gap-2 relative z-10"
                >
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Escreva sua mensagem..."
                    className="flex-1 bg-white/5 border border-white/15 rounded-xl py-2.5 px-4 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-pink-500 transition"
                    id="chat-composer-input"
                  />
                  <button
                    type="submit"
                    disabled={!inputValue.trim()}
                    className={`p-2.5 rounded-xl text-white font-bold text-xs uppercase tracking-wider h-9 w-9 flex items-center justify-center transition-all ${
                      inputValue.trim() 
                        ? "bg-gradient-to-r from-purple-600 to-pink-500 hover:brightness-110 active:scale-95 cursor-pointer shadow-md" 
                        : "bg-white/5 text-zinc-500 cursor-not-allowed"
                    }`}
                    id="chat-send-btn"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-zinc-500">
                <div className="max-w-xs flex flex-col items-center gap-3">
                  <div className="bg-white/5 border border-white/5 p-4 rounded-full">
                    <MessageSquare className="w-8 h-8 text-zinc-400" />
                  </div>
                  <h3 className="text-sm font-bold text-zinc-300">Nenhuma Conversa Selecionada</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Escolha uma conversa ativa ao lado ou busque um influenciador e envie um "Oi!" para iniciar o papo.
                  </p>
                </div>
              </div>
            )}
            
          </div>

        </div>
      )}

    </div>
  );
}
