import React from "react";
import { X, Send, Search, Users, Check, Share2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Profile } from "../types";
import { getFriends, sendChatMessage } from "../utils/mockDb";
import { audio } from "../utils/audioHelper";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: Profile | null;
  itemType: "post" | "product" | "profile";
  itemId: string;
  itemTitle: string;
}

export default function ShareModal({
  isOpen,
  onClose,
  activeProfile,
  itemType,
  itemId,
  itemTitle,
}: ShareModalProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [friends, setFriends] = React.useState<Profile[]>([]);
  const [sentMap, setSentMap] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    if (isOpen && activeProfile) {
      const list = getFriends(activeProfile.id);
      setFriends(list);
      setSentMap({});
    }
  }, [isOpen, activeProfile]);

  if (!isOpen || !activeProfile) return null;

  const filteredFriends = friends.filter(
    (f) =>
      f.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSend = async (friend: Profile) => {
    if (sentMap[friend.id]) return;
    audio.playClick();

    let shareToken = "";
    if (itemType === "post") {
      shareToken = `[SHARE:POST:${itemId}]`;
    } else if (itemType === "product") {
      shareToken = `[SHARE:PRODUCT:${itemId}]`;
    } else if (itemType === "profile") {
      shareToken = `[SHARE:PROFILE:${itemId}]`;
    }

    // Send the structured card as a message
    await sendChatMessage(
      activeProfile.id,
      activeProfile.username,
      activeProfile.avatar,
      friend.id,
      shareToken
    );

    setSentMap((prev) => ({ ...prev, [friend.id]: true }));
    
    // Also dispatch sync so ChatsView is hydrated if they are there
    window.dispatchEvent(new Event("fame_sim_db_sync"));
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop glass overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-md"
        />

        {/* Modal content body card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: "spring", duration: 0.4 }}
          className="relative w-full max-w-md bg-zinc-910/95 border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden z-20 font-sans text-white"
        >
          {/* Decorative aura blur */}
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Header Row */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-gradient-to-tr from-purple-500/20 to-pink-500/20 text-purple-400 border border-purple-500/25 rounded-xl">
                <Share2 className="w-5 h-5 pointer-events-none" />
              </div>
              <div>
                <h3 className="text-sm font-black tracking-tight uppercase text-zinc-100">
                  Compartilhar
                </h3>
                <p className="text-[10px] text-zinc-400 font-medium max-w-[240px] truncate">
                  {itemTitle}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 bg-white/5 hover:bg-white/10 rounded-full border border-white/5 text-zinc-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search box */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Pesquisar amigos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-zinc-950/85 border border-white/5 rounded-2xl text-xs font-medium text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 transition-all font-sans"
            />
          </div>

          {/* Friends Listing */}
          <div className="max-h-[260px] overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
            {filteredFriends.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center bg-zinc-950/40 border border-white/5 rounded-2xl">
                <Users className="w-8 h-8 text-zinc-600 mb-2 stroke-[1.5]" />
                <p className="text-zinc-400 text-xs font-bold leading-tight">
                  Nenhum amigo encontrado
                </p>
                <p className="text-zinc-500 text-[10px] max-w-[200px] mt-1">
                  Siga criadores que te seguem de volta (siga mútuo) para se tornarem amigos e liberarem DMs!
                </p>
              </div>
            ) : (
              filteredFriends.map((friend) => {
                const isSent = !!sentMap[friend.id];
                return (
                  <div
                    key={friend.id}
                    className="flex items-center justify-between p-2.5 bg-zinc-950/40 hover:bg-zinc-950/80 border border-white/5 rounded-2xl transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={friend.avatar}
                          alt={friend.username}
                          className="w-9 h-9 rounded-full object-cover border border-white/10 shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                        {friend.verified && (
                          <span className="absolute -bottom-0.5 -right-0.5 bg-cyan-400 text-black text-[6px] p-0.5 rounded-full font-black border border-zinc-900 pointer-events-none select-none">
                            ✓
                          </span>
                        )}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-black tracking-tight text-zinc-100">
                          @{friend.username}
                        </p>
                        <p className="text-[10px] text-zinc-500 font-medium max-w-[160px] truncate leading-tight">
                          {friend.fullName}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSend(friend)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition duration-200 cursor-pointer ${
                        isSent
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold"
                          : "bg-purple-600 hover:bg-purple-500 text-white shadow-md active:scale-95"
                      }`}
                    >
                      {isSent ? (
                        <span className="flex items-center gap-1">
                          <Check className="w-3 h-3 stroke-[3]" /> Enviado
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <Send className="w-3 h-3" /> Enviar
                        </span>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
