import React from "react";
import { 
  ShoppingBag, Sparkles, TrendingUp, DollarSign, Package, Check, 
  Trash2, HelpCircle, ArrowRightLeft, ArrowUpRight, ArrowDownRight, Award,
  Plus, Upload, Image as ImageIcon, Users, Star, Share2
} from "lucide-react";
import { Profile } from "../types";
import { audio as rawAudio } from "../utils/audioHelper";
import { 
  getProfiles, saveProfiles, updateProfileBalance, getActiveProfile,
  addTransaction, getTransactions 
} from "../utils/mockDb";
import ShareModal from "./ShareModal";

export interface ShopProduct {
  id: string;
  name: string;
  category: "Equipamento" | "Marketing" | "Software" | "Contratos" | "Mercadoria";
  description: string;
  price: number;
  rating: number;
  salesCount: string;
  imageUrl: string;
  boostDesc: string;
}

export interface OwnedItem {
  uid: string; // Unique instance ID
  id: string; // Product id
  name: string;
  category: string;
  purchasePrice: number;
  imageUrl: string;
  currentOffer: number;
}

export interface UserListing {
  uid: string;
  name: string;
  price: number;
  imageUrl: string;
  createdAt: string;
  salesCount: number;
  totalEarned: number;
  maxSales?: number;
}

export interface SaleReview {
  id: string;
  productName: string;
  buyerUsername: string;
  buyerAvatar: string;
  rating: number; // e.g. 5
  comment: string;
  createdAt: string;
  amount: number;
}

const CATALOG_PRODUCTS: ShopProduct[] = [
  {
    id: "ring_light",
    name: "Ring Light Ultra Streamer Pro",
    category: "Equipamento",
    description: "Iluminação circular de alta fidelidade com 3 modos de temperatura RGB. Seus vídeos terão rostos impecáveis, impulsionando a confiança do algoritmo!",
    price: 50,
    rating: 4.8,
    salesCount: "18.4k",
    imageUrl: "https://images.unsplash.com/photo-1598550476439-6847785fce6e?auto=format&fit=crop&q=80&w=400",
    boostDesc: "+10% de Visualizações em todos os Reels"
  },
  {
    id: "mic",
    name: "Microfone de Lapela Dourado Hi-Fi",
    category: "Equipamento",
    description: "Lapela de alta captação de áudio digital com cancelamento de ruído inteligente por IA. Melhora a clareza e retenção dos espectadores!",
    price: 50,
    rating: 4.9,
    salesCount: "12.2k",
    imageUrl: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&q=80&w=400",
    boostDesc: "+20% de Visualizações em todos os Reels"
  },
  {
    id: "premium_tshirt",
    name: "Camiseta Creator Pride Premium",
    category: "Mercadoria",
    description: "Camiseta premium de algodão egípcio com estampa holográfica oficial do canal. Seus seguidores compram no site e desfilam divulgando sua marca orgânica!",
    price: 50,
    rating: 4.8,
    salesCount: "14.5k",
    imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=400",
    boostDesc: "+15% de Faturamento de Venda Ativa"
  },
  {
    id: "limited_hoodie",
    name: "Moletom Overlord Edição Limitada",
    category: "Mercadoria",
    description: "O item de colecionador mais cobiçado pela comunidade. Estilo supremo streetwear que define o visual moderno de criadores de alto calibre!",
    price: 50,
    rating: 4.9,
    salesCount: "8.1k",
    imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=400",
    boostDesc: "+40% de Retenção e Engajamento de Fãs"
  },
  {
    id: "led",
    name: "Fitas de LED RGB Neon Gamers",
    category: "Equipamento",
    description: "Kit modular de iluminação inteligente sincronizada. Melhore o plano de fundo do seu cenário e conquiste destaque visual!",
    price: 50,
    rating: 4.7,
    salesCount: "8.9k",
    imageUrl: "https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&q=80&w=400",
    boostDesc: "+30% de Cliques de Recomendação"
  },
  {
    id: "smartphone",
    name: "FamePhone 15 Pro Max 8K",
    category: "Equipamento",
    description: "Celular topo de linha com estabilização ótica extrema e taxa de quadros ultra-rápida. Câmera excelente que o algoritmo ama!",
    price: 50,
    rating: 5.0,
    salesCount: "5.1k",
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=400",
    boostDesc: "+50% de Engajamento e Viralização"
  },
  {
    id: "writer_ia",
    name: "Assinatura ScriptMaster IA Premium",
    category: "Software",
    description: "Copiloto de inteligência artificial que redige roteiros magnéticos e ganchos de 3 segundos infalíveis para prender a atenção.",
    price: 50,
    rating: 4.6,
    salesCount: "2.4k",
    imageUrl: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=400",
    boostDesc: "+75% de Retenção e Curtidas"
  },
  {
    id: "contract_agency",
    name: "Assessoria Fame Agency Express",
    category: "Contratos",
    description: "Contrato de 30 dias com agência especializada em PR e distribuição orgânica de virais. Garante acessibilidade a novas trends!",
    price: 50,
    rating: 4.9,
    salesCount: "750",
    imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=800",
    boostDesc: "+100% de novos Seguidores por post"
  },
  {
    id: "creators_republic",
    name: "República dos Creators (Collab House)",
    category: "Contratos",
    description: "Mansão compartilhada de estudantes creators dedicados a collab diária física. O epicentro da troca de hype, trends e ideias de crescimento acelerado!",
    price: 50,
    rating: 4.9,
    salesCount: "1.2k",
    imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=400",
    boostDesc: "+120% de Engajamento por colégios de colaboração"
  },
  {
    id: "hype_mansion",
    name: "Mansão Creator Elite de Alto Hype",
    category: "Contratos",
    description: "Mansão cinematográfica com piscina, quadra de esportes e estúdios prontos para postar. O topo supremo do sucesso virtual!",
    price: 50,
    rating: 5.0,
    salesCount: "250",
    imageUrl: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&q=80&w=400",
    boostDesc: "+300% de Visualizações e Algoritmo Supremo"
  }
];

const IMAGE_PRESETS = [
  { name: "Camiseta do Canal", url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=400" },
  { name: "Caneca Personalizada", url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=400" },
  { name: "Moletom do Criador", url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=400" },
  { name: "Boné Oficial Estilizado", url: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=400" },
  { name: "Treinamento & Mentorias", url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400" },
  { name: "Mousepad Estampado", url: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&q=80&w=400" }
];

// Helper of avatars to generate custom looks
const RANDOM_BUYER_AVATARS = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
  "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=150",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150"
];

interface ShopViewProps {
  activeProfile: Profile | null;
  onProfileChanged: () => void;
}

export default function ShopView({ activeProfile, onProfileChanged }: ShopViewProps) {
  const [isStoreMuted, setIsStoreMuted] = React.useState(true);

  // Hook up audio proxy to fulfill store sound suppression guidelines
  const audio = React.useMemo(() => ({
    playClick: () => { if (!isStoreMuted) rawAudio.playClick(); },
    playFollowerSurge: () => { if (!isStoreMuted) rawAudio.playFollowerSurge(); },
    playLevelUp: () => { if (!isStoreMuted) rawAudio.playLevelUp(); },
    playMusic: (trackName: string) => { if (!isStoreMuted) rawAudio.playMusic(trackName); },
    stopMusic: () => rawAudio.stopMusic()
  }), [isStoreMuted]);

  const [shopTab, setShopTab] = React.useState<"catalog" | "inventory" | "sell_own" | "ledger" | "auction">("catalog");
  const [ownedItems, setOwnedItems] = React.useState<OwnedItem[]>([]);
  const [message, setMessage] = React.useState<{ text: string; type: "success" | "error" } | null>(null);

  // States for creating own products
  const [userListings, setUserListings] = React.useState<UserListing[]>([]);
  const [globalListings, setGlobalListings] = React.useState<any[]>([]);
  const [newTitle, setNewTitle] = React.useState("");
  const [newPrice, setNewPrice] = React.useState("");
  const [maxSales, setMaxSales] = React.useState("");
  const [newImageUrl, setNewImageUrl] = React.useState("");
  const [fileBase64, setFileBase64] = React.useState("");
  const [fileError, setFileError] = React.useState("");
  const [isUploading, setIsUploading] = React.useState(false);

  // States for custom user auction creation
  const [playerAuctionTitle, setPlayerAuctionTitle] = React.useState("");
  const [playerAuctionStartingBid, setPlayerAuctionStartingBid] = React.useState("");
  const [playerAuctionImageUrl, setPlayerAuctionImageUrl] = React.useState("");
  const [playerAuctionFileBase64, setPlayerAuctionFileBase64] = React.useState("");
  const [playerAuctionFileError, setPlayerAuctionFileError] = React.useState("");
  const [auctionCreateMode, setAuctionCreateMode] = React.useState<"inventory" | "custom">("custom");

  // Recent buyer reviews state
  const [recentReviews, setRecentReviews] = React.useState<SaleReview[]>([]);

  // Instafdm Interactive Simulated Auction System States
  const [systemAuctions, setSystemAuctions] = React.useState<Array<{
    id: string;
    name: string;
    description: string;
    imageUrl: string;
    currentBid: number;
    highestBidder: string;
    isUserHighest: boolean;
    timeLeft: number;
    minIncrement: number;
    completed: boolean;
  }>>([
    {
      id: "sys_auc_seal",
      name: "Selo de Verificação de Ouro ✨",
      description: "Aumenta o ganho de seguidores e a sua taxa de engajamento do feed em incríveis 300%. O status supremo de celebridade!",
      imageUrl: "https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&q=80&w=300",
      currentBid: 65000,
      highestBidder: "@carlinhos_fit",
      isUserHighest: false,
      timeLeft: 18,
      minIncrement: 5000,
      completed: false
    },
    {
      id: "sys_auc_mansion",
      name: "Mansão Instafdm VIP de Criadores 🏠",
      description: "Hospede colabs presenciais raras! Multiplica seus ganhos de visualizações em 4x de forma vitalícia.",
      imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=300",
      currentBid: 140000,
      highestBidder: "@lorena_fashion",
      isUserHighest: false,
      timeLeft: 35,
      minIncrement: 10000,
      completed: false
    },
    {
      id: "sys_auc_viral",
      name: "Patrocínio Máster com Marca de Bebidas 🥤",
      description: "Garante R$ 4.500 adicionais fixos por Reels publicado e duplica todo o tráfego orgânico.",
      imageUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=300",
      currentBid: 32000,
      highestBidder: "@nerd_geek",
      isUserHighest: false,
      timeLeft: 12,
      minIncrement: 3000,
      completed: false
    }
  ]);

  // Player putting item on auction state
  const [selectedInventoryItemUid, setSelectedInventoryItemUid] = React.useState<string>("");
  const [playerAuctionActive, setPlayerAuctionActive] = React.useState<boolean>(false);
  const [playerAuctionItem, setPlayerAuctionItem] = React.useState<any | null>(null);
  const [playerAuctionCurrentBid, setPlayerAuctionCurrentBid] = React.useState<number>(0);
  const [playerAuctionHighestBidder, setPlayerAuctionHighestBidder] = React.useState<string>("");
  const [playerAuctionTimeLeft, setPlayerAuctionTimeLeft] = React.useState<number>(0);
  const [playerAuctionHistory, setPlayerAuctionHistory] = React.useState<Array<{ bidder: string; amount: number; message: string }>>([]);

  // Bidding handler on system auctions
  const placeBidOnSystemProduct = (auctionId: string) => {
    audio.playClick();
    if (!activeProfile) return;

    const currentBalance = activeProfile.balance ?? 15000;

    setSystemAuctions((prev) =>
      prev.map((auc) => {
        if (auc.id === auctionId) {
          if (auc.completed) {
            alert("Este leilão já terminou!");
            return auc;
          }
          
          const bidIncrement = auc.minIncrement;
          const userBidAmount = auc.currentBid + bidIncrement;

          if (currentBalance < userBidAmount) {
            alert(`Saldo insuficiente! Você precisa de pelo menos R$ ${userBidAmount.toLocaleString("pt-BR")} para dar este lance no leilão.`);
            return auc;
          }

          // Reset timer to 10s if it's lower
          const newTime = auc.timeLeft < 10 ? 10 : auc.timeLeft;

          return {
            ...auc,
            currentBid: userBidAmount,
            highestBidder: "Você (@" + activeProfile.username + ")",
            isUserHighest: true,
            timeLeft: newTime
          };
        }
        return auc;
      })
    );
  };

  // Player starting their own auction
  const startPlayerAuction = () => {
    audio.playClick();
    if (!activeProfile) return;
    if (!selectedInventoryItemUid) {
      alert("Selecione um equipamento do seu inventário de criador para leiloar!");
      return;
    }

    const item = ownedItems.find(it => it.uid === selectedInventoryItemUid);
    if (!item) {
      alert("Equipamento inválido!");
      return;
    }

    const baseBidPrice = Math.floor(item.purchasePrice * (0.8 + Math.random() * 0.4));
    
    setPlayerAuctionItem({ ...item, custom: false });
    setPlayerAuctionCurrentBid(baseBidPrice);
    setPlayerAuctionHighestBidder("@fã_inicial");
    setPlayerAuctionTimeLeft(25);
    setPlayerAuctionHistory([
      { bidder: "@instafdm_bot", amount: baseBidPrice, message: "Leilão aberto para o feed! Aguardando novos lances..." }
    ]);
    setPlayerAuctionActive(true);
  };

  // Player starting their own CUSTOM uploaded/created auction (como quando vendemos algo!)
  const startCustomPlayerAuction = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    audio.playClick();
    if (!activeProfile) {
      alert("Conecte-se com um perfil para iniciar seu leilão!");
      return;
    }

    if (!playerAuctionTitle.trim()) {
      alert("Por favor, digite o nome do item a ser leiloado!");
      return;
    }

    const baseBidPrice = Math.floor(Number(playerAuctionStartingBid));
    if (isNaN(baseBidPrice) || baseBidPrice <= 0) {
      alert("Defina um lance inicial válido e maior que zero!");
      return;
    }

    const imageToUse = playerAuctionFileBase64 || playerAuctionImageUrl || "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=400";

    const customItem = {
      uid: "custom_auc_" + Date.now() + "_" + Math.floor(Math.random() * 10000),
      name: playerAuctionTitle.trim(),
      purchasePrice: baseBidPrice,
      imageUrl: imageToUse,
      custom: true
    };

    setPlayerAuctionItem(customItem);
    setPlayerAuctionCurrentBid(baseBidPrice);
    setPlayerAuctionHighestBidder("@fã_inicial");
    setPlayerAuctionTimeLeft(25);
    setPlayerAuctionHistory([
      { bidder: "@instafdm_bot", amount: baseBidPrice, message: "Leilão aberto para o feed! Aguardando novos lances..." }
    ]);
    setPlayerAuctionActive(true);
  };

  // Instant hand settlement
  const instantSellPlayerAuction = () => {
    audio.playClick();
    if (!playerAuctionActive || !playerAuctionItem) return;

    if (activeProfile) {
      const currentBalance = activeProfile.balance ?? 15000;
      const finalAmount = playerAuctionCurrentBid;
      const newBalance = currentBalance + finalAmount;
      updateProfileBalance(activeProfile.id, newBalance);

      // Remove from inventory ONLY if it's not a newly created/custom auction item
      if (!playerAuctionItem.custom) {
        const updatedInv = ownedItems.filter(it => it.uid !== playerAuctionItem.uid);
        localStorage.setItem(`fame_sim_owned_items_${activeProfile.id}`, JSON.stringify(updatedInv));
        setOwnedItems(updatedInv);
      }

      addTransaction(activeProfile.id, {
        type: "venda",
        title: `🔨 Leilão Arrematado: ${playerAuctionItem.name}`,
        amount: finalAmount,
        description: `Bateu o martelo voluntariamente para o fã ${playerAuctionHighestBidder} no leilão!`
      });

      onProfileChanged();
      audio.playFollowerSurge();
      alert(`🔨 MARTELO BATIDO! Item "${playerAuctionItem.name}" vendido por R$ ${finalAmount.toLocaleString("pt-BR")} para ${playerAuctionHighestBidder}!`);
      setPlayerAuctionActive(false);
      setPlayerAuctionItem(null);
      setSelectedInventoryItemUid("");
      // Reset form fields
      setPlayerAuctionTitle("");
      setPlayerAuctionStartingBid("");
      setPlayerAuctionImageUrl("");
      setPlayerAuctionFileBase64("");
    }
  };

  React.useEffect(() => {
    if (shopTab !== "auction") return;

    const interval = setInterval(() => {
      // 1. Tick System Auctions
      setSystemAuctions((prev) =>
        prev.map((auc) => {
          if (auc.timeLeft <= 1) {
            if (!auc.completed) {
              if (auc.isUserHighest) {
                // User wins
                if (activeProfile) {
                  const currentBalance = activeProfile.balance ?? 15000;
                  if (currentBalance >= auc.currentBid) {
                    const newBalance = currentBalance - auc.currentBid;
                    updateProfileBalance(activeProfile.id, newBalance);
                    
                    const ownedInstances = (() => {
                      const stored = localStorage.getItem(`fame_sim_owned_items_${activeProfile.id}`);
                      return stored ? JSON.parse(stored) : [];
                    })();
                    
                    const newItem = {
                      uid: "owned_auc_" + Date.now() + "_" + Math.floor(Math.random() * 10000),
                      id: auc.id,
                      name: auc.name + " (Leilão 🏆)",
                      category: "Booster Leilão",
                      purchasePrice: auc.currentBid,
                      imageUrl: auc.imageUrl,
                      currentOffer: Math.floor(auc.currentBid * 0.9)
                    };
                    
                    const updated = [...ownedInstances, newItem];
                    localStorage.setItem(`fame_sim_owned_items_${activeProfile.id}`, JSON.stringify(updated));
                    setOwnedItems(updated);

                    addTransaction(activeProfile.id, {
                      type: "compra",
                      title: `🏆 Venceu Leilão: ${auc.name}`,
                      amount: auc.currentBid,
                      description: `Adquiriu com sucesso no leilão instafdm: ${auc.name}`
                    });

                    setTimeout(() => {
                      onProfileChanged();
                      audio.playLevelUp();
                      alert(`🎉 PARABÉNS! Você venceu e arrematou o "${auc.name}" por R$ ${auc.currentBid.toLocaleString("pt-BR")}! O bônus divino de criador está ativo no seu perfil.`);
                    }, 100);
                  } else {
                    setTimeout(() => {
                      alert(`😭 Saldo insuficiente! Você ganhou o leilão por R$ ${auc.currentBid.toLocaleString("pt-BR")} mas não tinha saldo suficiente de criador.`);
                    }, 100);
                  }
                }
              }

              return {
                ...auc,
                completed: true,
                timeLeft: 0
              };
            } else {
              // Periodically respawn/regenerate finished system auctions
              if (Math.random() > 0.8) {
                const names = ["mariana_fit", "carlos_vlogger", "cortes_do_game", "reels_master", "tati.stories"];
                const startPr = Math.floor((auc.currentBid * 0.7) + Math.random() * 15000);
                return {
                  ...auc,
                  currentBid: startPr,
                  highestBidder: `@${names[Math.floor(Math.random() * names.length)]}`,
                  isUserHighest: false,
                  timeLeft: 12 + Math.floor(Math.random() * 18),
                  completed: false
                };
              }
              return auc;
            }
          }

          // Randomly trigger a counter-bid if user is highest, or just random bot activity
          let nextBid = auc.currentBid;
          let newBidder = auc.highestBidder;
          let newIsUser = auc.isUserHighest;
          let newTime = auc.timeLeft - 1;

          const isBotBidding = !auc.isUserHighest 
            ? (Math.random() > 0.82) 
            : (Math.random() > 0.55); // high aggression if user tries to win

          if (isBotBidding && auc.timeLeft > 1) {
            const botNames = ["@felipe_neto", "@virgínia", "@neymar_jr", "@casimiro", "@anitta_oficial", "@luvadepedreiro", "@whindersson"];
            const randBot = botNames[Math.floor(Math.random() * botNames.length)];
            
            nextBid += auc.minIncrement + (Math.floor(Math.random() * 2) * (auc.minIncrement / 2));
            newBidder = randBot;
            newIsUser = false;
            if (newTime < 6) {
              newTime = 8;
            }
          }

          return {
            ...auc,
            currentBid: nextBid,
            highestBidder: newBidder,
            isUserHighest: newIsUser,
            timeLeft: newTime
          };
        })
      );

      // 2. Tick Player's Put Item Auction
      if (playerAuctionActive && playerAuctionItem) {
        setPlayerAuctionTimeLeft((currTime) => {
          if (currTime <= 1) {
            // Auction finished successfully
            if (activeProfile) {
              const currentBalance = activeProfile.balance ?? 15000;
              const finalAmount = playerAuctionCurrentBid;
              const newBalance = currentBalance + finalAmount;
              updateProfileBalance(activeProfile.id, newBalance);

              // Remove from inventory ONLY if it's not a newly created/custom auction item
              if (!playerAuctionItem.custom) {
                const updatedInv = ownedItems.filter(it => it.uid !== playerAuctionItem.uid);
                localStorage.setItem(`fame_sim_owned_items_${activeProfile.id}`, JSON.stringify(updatedInv));
                setOwnedItems(updatedInv);
              }

              addTransaction(activeProfile.id, {
                type: "venda",
                title: `🔨 Leilão Concluído: ${playerAuctionItem.name}`,
                amount: finalAmount,
                description: `Vendido em leilão automático pelo preço final de R$ ${finalAmount.toLocaleString("pt-BR")} para ${playerAuctionHighestBidder}.`
              });

              setTimeout(() => {
                onProfileChanged();
                audio.playFollowerSurge();
                alert(`🔨 VENDIDO! Seu item de leilão "${playerAuctionItem.name}" foi arrematado por R$ ${finalAmount.toLocaleString("pt-BR")} pelo criador ${playerAuctionHighestBidder}!`);
                setPlayerAuctionActive(false);
                setPlayerAuctionItem(null);
                setSelectedInventoryItemUid("");
              }, 100);
            }
            return 0;
          }

          // Random bids every second
          const shouldBidValue = Math.random() > 0.42;
          if (shouldBidValue) {
            const fanNicknames = ["@pablo_creator", "@gabi_vlogs", "@jojo_stories", "@curioso_reels", "@thiago_booster", "@diego.com", "@juju_vlogs_br", "@cortes_do_monstro"];
            const chosenFan = fanNicknames[Math.floor(Math.random() * fanNicknames.length)];
            
            const hikeAmount = Math.floor((playerAuctionItem.purchasePrice || 4000) * (0.05 + Math.random() * 0.12));
            const newBidAmount = playerAuctionCurrentBid + (hikeAmount > 0 ? hikeAmount : 500);

            const commentTemplates = [
              "Preciso disso urgente! 🔥",
              "Não posso perder, esse boost é espetacular!",
              "Meu setup oficial vai bombar agora! 🚀",
              "Segura esse lance!",
              "Tô na briga!",
              "O algoritmo vai amar esse equipamento",
              "Fechando o circuito de live ideal"
            ];
            const randComment = commentTemplates[Math.floor(Math.random() * commentTemplates.length)];

            setPlayerAuctionCurrentBid(newBidAmount);
            setPlayerAuctionHighestBidder(chosenFan);
            setPlayerAuctionHistory(prevH => [
              { bidder: chosenFan, amount: newBidAmount, message: randComment },
              ...prevH.slice(0, 7)
            ]);
          }

          return currTime - 1;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [shopTab, playerAuctionActive, playerAuctionItem, playerAuctionCurrentBid, playerAuctionHighestBidder, activeProfile, ownedItems]);

  // Dynamic Catalog Merger: Merges normal products with published custom user products & peer-partner creations
  const combinedCatalog: ShopProduct[] = React.useMemo(() => {
    const customBoosters: ShopProduct[] = userListings.map((listing) => ({
      id: listing.uid, // use unique instance id so we can purchase multiple
      name: listing.name,
      category: "Mercadoria",
      description: `Seu produto oficial personalizado! Seus fãs virtuais adoram adquirir este item para apoiar suas transmissões de vídeo e subir seu engajamento no algoritmo!`,
      price: listing.price,
      rating: 4.9,
      salesCount: `${listing.salesCount} vendas`,
      imageUrl: listing.imageUrl,
      boostDesc: `+35% Alcance Orgânico & Autoridade de Marca`
    }));

    const partnerBoosters: ShopProduct[] = globalListings
      .filter((listing: any) => {
        if (activeProfile && listing._profileId === activeProfile.id) return false;
        return !userListings.some(ul => ul.uid === listing.uid);
      })
      .map((listing: any) => ({
        id: listing.uid,
        name: listing.name,
        category: "Mercadoria",
        description: `Visual oficial de criador parceiro por @${listing._profileId ? (listing._profileId.slice(0, 10)) : "criador"}! Adquira este item exclusivo para faturar engajamento conjunto e reforçar sua autoridade de marca!`,
        price: listing.price,
        rating: 4.8,
        salesCount: `Parceria oficial`,
        imageUrl: listing.imageUrl,
        boostDesc: `+25% Visibilidade de Rede Parceira`
      }));

    return [...CATALOG_PRODUCTS, ...customBoosters, ...partnerBoosters];
  }, [userListings, globalListings, activeProfile]);

  // Load owned items, user listings, and reviews from localStorage
  const loadData = () => {
    if (!activeProfile) return;
    try {
      // 1. Load active inventory
      const itemsStr = localStorage.getItem(`fame_sim_owned_items_${activeProfile.id}`);
      if (itemsStr) {
        setOwnedItems(JSON.parse(itemsStr));
      } else {
        setOwnedItems([]);
      }

      // 2. Load custom user store products
      const customStoreStr = localStorage.getItem(`fame_sim_custom_listings_${activeProfile.id}`);
      if (customStoreStr) {
        setUserListings(JSON.parse(customStoreStr));
      } else {
        setUserListings([]);
      }

      // 3. Load global custom store products
      const globalStoreStr = localStorage.getItem("fame_sim_global_custom_listings");
      if (globalStoreStr) {
        setGlobalListings(JSON.parse(globalStoreStr));
      } else {
        setGlobalListings([]);
      }

      // 4. Load reviews
      const reviewsStr = localStorage.getItem(`fame_sim_custom_reviews_${activeProfile.id}`);
      if (reviewsStr) {
        setRecentReviews(JSON.parse(reviewsStr));
      } else {
        setRecentReviews([]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  React.useEffect(() => {
    loadData();
  }, [activeProfile]);

  // Real-time server sync listener for instant custom catalog additions
  React.useEffect(() => {
    const handleSync = () => {
      loadData();
    };
    window.addEventListener("fame_sim_db_sync", handleSync);
    return () => window.removeEventListener("fame_sim_db_sync", handleSync);
  }, [activeProfile]);

  // Price offer simulator for owned trading items
  React.useEffect(() => {
    const interval = setInterval(() => {
      if (ownedItems.length === 0) return;
      setOwnedItems(prevItems => 
        prevItems.map(item => {
          const variance = 0.65 + Math.random() * 0.70;
          const newOffer = Math.floor(item.purchasePrice * variance);
          return {
            ...item,
            currentOffer: newOffer
          };
        })
      );
    }, 8000);

    return () => clearInterval(interval);
  }, [ownedItems.length]);

  // Reusable multi-review sales simulator helper
  const simulateSaleForListing = (targetListingUid: string, isInstant: boolean = false) => {
    const freshProfile = getActiveProfile();
    if (!freshProfile) return;

    setUserListings(currentListings => {
      const targetIndex = currentListings.findIndex(listing => listing.uid === targetListingUid);
      if (targetIndex === -1) return currentListings;

      const chosenItem = { ...currentListings[targetIndex] };
      const price = chosenItem.price;

      // Calculate buyers based on product price brackets
      let buyersCount = 1;
      if (price >= 2000000) {
        buyersCount = Math.floor(100 + Math.random() * 101); // 100 to 200
      } else if (price > 1000000) {
        buyersCount = Math.floor(200 + Math.random() * 801); // 200 to 1000
      } else if (price > 500000) {
        buyersCount = Math.floor(1000 + Math.random() * 1001); // 1000 to 2000 (1k to 2k)
      } else if (price > 50000) {
        buyersCount = Math.floor(20000 + Math.random() * 30001); // 20000 to 50000 (20k to 50k)
      } else {
        buyersCount = Math.floor(100000 + Math.random() * 900001); // 100000 to 1000000 (100k to 1M)
      }

      const totalSaleValue = price * buyersCount;

      // Increment product analytics
      chosenItem.salesCount += buyersCount;
      chosenItem.totalEarned += totalSaleValue;

      const updatedListings = [...currentListings];
      updatedListings[targetIndex] = chosenItem;
      localStorage.setItem(`fame_sim_custom_listings_${freshProfile.id}`, JSON.stringify(updatedListings));

      // Crediting funds using the synchronized updateProfileBalance helper
      const currentBalance = freshProfile.balance !== undefined ? freshProfile.balance : 15000;
      const newBalance = currentBalance + totalSaleValue;
      updateProfileBalance(freshProfile.id, newBalance);

      // Log transaction ledger
      addTransaction(freshProfile.id, {
        type: "venda",
        title: isInstant ? `⚡ Venda Instantânea: R$ ${totalSaleValue.toLocaleString("pt-BR")}` : `💰 Venda de Sucesso: R$ ${totalSaleValue.toLocaleString("pt-BR")}`,
        amount: totalSaleValue,
        description: `Seu produto oficial "${chosenItem.name}" foi comprado por uma multidão de ${buyersCount.toLocaleString("pt-BR")} fãs virtuais.`
      });

      // Based on price, spawn multiple distinct review comments!
      // Under 50,000 we spawn 5 to 8 separate feedback comments so the reviews list gains huge, instant activity!
      let numMessagesToSpawn = 1;
      if (price <= 50000) {
        numMessagesToSpawn = Math.floor(5 + Math.random() * 4); // 5 to 8 separate reviews/messages
      } else if (price <= 500000) {
        numMessagesToSpawn = Math.floor(3 + Math.random() * 3); // 3 to 5 separate reviews/messages
      } else if (price <= 1000000) {
        numMessagesToSpawn = Math.floor(2 + Math.random() * 2); // 2 to 3 separate reviews/messages
      } else {
        numMessagesToSpawn = 1;
      }

      const buyersList = ["gabriel_gamer", "reels_hype", "carla.f", "pablo_vlogs", "enric_01", "bia_souza", "duda_ff", "tiago_vlog", "vinicius.ia", "camila_trends", "gustavo_top", "mari_influencer", "felipe_vibe", "ana_fashion", "pedro_games", "lucas_tech", "vitinho_comunidade", "rafa_hype", "julia_fã", "renata.vlog"];
      const textTemplates = [
        `Comprei o "${chosenItem.name}" e estou simplesmente apaixonado pela qualidade! O criador de conteúdo arrasou demais! 😭❤️`,
        `O melhor investimento que já fiz no canal! Esse "${chosenItem.name}" é absurdamente lindo. ⭐⭐⭐⭐⭐`,
        `Chegou super rápido aqui em casa! O "${chosenItem.name}" oficial superou todas as minhas expectativas. Vale cada centavo!`,
        `Amei dms! Meus amigos da escola ficaram babando de inveja do meu "${chosenItem.name}" oficial haha! 🚀`,
        `Estava ansioso pra apoiar a marca do canal e o "${chosenItem.name}" não decepcionou em nada. Sensacional!`,
        `Super indico! O "${chosenItem.name}" tem um acabamento muito premium. Vou comprar outro logo! ✨`,
        `A comunidade precisava disso! Comprem sem medo o "${chosenItem.name}", o material é de primeira linha 💖`,
        `Muito top essa camisa oficial! O material do "${chosenItem.name}" é super macio e de altíssima qualidade. 👕⭐`,
        `Sério, achei que ia demorar mas chegou na mesma hora praticamente! O "${chosenItem.name}" está incrível! 🔥`,
        `Fiquei surpreso com a entrega imediata e com os detalhes do "${chosenItem.name}". Comprei logo duas! 😄`,
        `Acabei de adquirir a minha e já postei no feed! Todo mundo amando o design do "${chosenItem.name}"!`
      ];

      const newReviews: SaleReview[] = [];
      const baseTime = Date.now();

      for (let i = 0; i < numMessagesToSpawn; i++) {
        const randomBuyer = buyersList[Math.floor(Math.random() * buyersList.length)] + "_" + Math.floor(Math.random() * 89 + 10);
        const ratingVal = Math.random() > 0.08 ? 5 : 4;
        const commentText = textTemplates[Math.floor(Math.random() * textTemplates.length)];
        const distributedBuyers = Math.max(1, Math.floor(buyersCount / numMessagesToSpawn));

        newReviews.push({
          id: `rev_${baseTime}_${i}_${Math.floor(Math.random() * 10000)}`,
          productName: chosenItem.name,
          buyerUsername: `@${randomBuyer} e outros ${(distributedBuyers - 1).toLocaleString("pt-BR")} fãs`,
          buyerAvatar: RANDOM_BUYER_AVATARS[Math.floor(Math.random() * RANDOM_BUYER_AVATARS.length)],
          rating: ratingVal,
          comment: commentText + ` (+${distributedBuyers.toLocaleString("pt-BR")} compradores na mesma hora!)`,
          createdAt: new Date(baseTime - i * 300).toISOString(),
          amount: Math.floor(totalSaleValue / numMessagesToSpawn)
        });
      }

      // Store in localStorage reviews array
      const currentReviewsStr = localStorage.getItem(`fame_sim_custom_reviews_${freshProfile.id}`);
      const currentReviewsList = currentReviewsStr ? JSON.parse(currentReviewsStr) : [];
      const updatedReviews = [...newReviews, ...currentReviewsList].slice(0, 80); // limit to last 80 reviews
      localStorage.setItem(`fame_sim_custom_reviews_${freshProfile.id}`, JSON.stringify(updatedReviews));
      setRecentReviews(updatedReviews);

      // Play joyful chime and present notification toast
      audio.playFollowerSurge();
      setMessage({
        text: isInstant 
          ? `💥 COMPRA EXPLOSIVA NA HORA! O produto "${chosenItem.name}" foi publicado e vendeu IMEDIATAMENTE para ${buyersCount.toLocaleString("pt-BR")} fãs virtuais! Você ganhou +R$ ${totalSaleValue.toLocaleString("pt-BR")} e seu feed recebeu ${numMessagesToSpawn} novas avaliações escritas!`
          : `💰 VENDA EXPLOSIVA! ${buyersCount.toLocaleString("pt-BR")} fãs compraram "${chosenItem.name}" por R$ ${price.toLocaleString("pt-BR")} cada, somando +R$ ${totalSaleValue.toLocaleString("pt-BR")} ao seu saldo!`,
        type: "success"
      });

      onProfileChanged();

      return updatedListings;
    });
  };

  // ACTIVE REVENUE / SALES SIMULATOR with automatic live Review Feed generation & synchronized money update!
  React.useEffect(() => {
    if (!activeProfile || userListings.length === 0) return;

    // Run active retail simulations at rapid-fire speed (every 1.5 seconds)
    const interval = setInterval(() => {
      const freshProfile = getActiveProfile();
      if (!freshProfile) return;

      const followers = freshProfile.followers || 0;
      if (followers < 1) return; // Anyone can make sales instantly

      // Select random item to buy
      const eligibleListings = userListings;
      if (eligibleListings.length === 0) return;

      const selectedEligible = eligibleListings[Math.floor(Math.random() * eligibleListings.length)];
      
      // Simulate sale on this selected listing!
      simulateSaleForListing(selectedEligible.uid, false);

    }, 1500); // Super fast sales - every 1.5 seconds!

    return () => clearInterval(interval);
  }, [userListings, activeProfile]);

  const handleBuyItem = (product: ShopProduct) => {
    audio.playClick();
    if (!activeProfile) {
      setMessage({ text: "Você precisa entrar ou criar uma conta primeiro!", type: "error" });
      return;
    }

    // Checking inventory limits: maximum of 100 items
    if (ownedItems.length >= 100) {
      setMessage({ text: "Limite máximo do inventário atingido! Seu inventário comporta até 100 itens.", type: "error" });
      return;
    }

    // Checking maximum purchase limits: 5 occurrences of this specific item
    const occurrences = ownedItems.filter(item => item.id === product.id).length;
    if (occurrences >= 5) {
      setMessage({ text: `Prezado Creator, você já possui o limite máximo de 5 unidades do item "${product.name}" no seu inventário!`, type: "error" });
      return;
    }

    const currentBalance = activeProfile.balance !== undefined ? activeProfile.balance : 15000;
    if (currentBalance < product.price) {
      setMessage({ text: `Saldo insuficiente! Você precisa de R$ ${product.price.toLocaleString("pt-BR")} para comprar este item.`, type: "error" });
      return;
    }

    // Spend cash using updateProfileBalance
    const newBalance = currentBalance - product.price;
    updateProfileBalance(activeProfile.id, newBalance);

    // Log transaction Ledger
    addTransaction(activeProfile.id, {
      type: "compra",
      title: `Adquiriu Booster: ${product.name}`,
      amount: product.price,
      description: `Investimento em infraestrutura de conteúdo (${product.category}) para alavancar audiência virtual.`
    });

    // Add to inventory
    const newInstance: OwnedItem = {
      uid: "owned_" + Date.now() + "_" + Math.floor(Math.random() * 10000),
      id: product.id,
      name: product.name,
      category: product.category,
      purchasePrice: product.price,
      imageUrl: product.imageUrl,
      currentOffer: Math.floor(product.price * (0.85 + Math.random() * 0.2))
    };

    const updatedInventory = [...ownedItems, newInstance];
    localStorage.setItem(`fame_sim_owned_items_${activeProfile.id}`, JSON.stringify(updatedInventory));
    setOwnedItems(updatedInventory);

    audio.playLevelUp(); 
    setMessage({ 
      text: `Sucesso! Comprei "${product.name}" por R$ ${product.price.toLocaleString("pt-BR")}. O boost já está ativo nos seus vídeos!`, 
      type: "success" 
    });

    onProfileChanged();
  };

  const handleSellItem = (itemUid: string) => {
    audio.playClick();
    if (!activeProfile) return;

    const itemToSell = ownedItems.find(item => item.uid === itemUid);
    if (!itemToSell) return;

    // Get reward cash
    const rewardMoney = itemToSell.currentOffer;
    const currentBalance = activeProfile.balance !== undefined ? activeProfile.balance : 15000;
    const newBalance = currentBalance + rewardMoney;
    updateProfileBalance(activeProfile.id, newBalance);

    // Log transaction Ledger
    addTransaction(activeProfile.id, {
      type: "venda",
      title: `Venda de Equipamento: ${itemToSell.name}`,
      amount: rewardMoney,
      description: `Venda de ativo de infraestrutura usada para o caixa da conta.`
    });

    // Remove from inventory
    const updatedInventory = ownedItems.filter(item => item.uid !== itemUid);
    localStorage.setItem(`fame_sim_owned_items_${activeProfile.id}`, JSON.stringify(updatedInventory));
    setOwnedItems(updatedInventory);

    const profit = rewardMoney - itemToSell.purchasePrice;
    const profitPercent = ((profit / itemToSell.purchasePrice) * 100).toFixed(0);

    audio.playFollowerSurge();
    if (profit >= 0) {
      setMessage({ 
        text: `💰 Venda concluída! Você vendeu "${itemToSell.name}" por R$ ${rewardMoney.toLocaleString("pt-BR")} (+${profitPercent}% de Lucro: +R$ ${profit.toLocaleString("pt-BR")})!`, 
        type: "success" 
      });
    } else {
      setMessage({ 
        text: `📉 Venda concluída com prejuízo. Vendido por R$ ${rewardMoney.toLocaleString("pt-BR")} (${profitPercent}% de Perda: R$ ${profit.toLocaleString("pt-BR")}).`, 
        type: "success" 
      });
    }

    onProfileChanged();
  };

  const forceRefreshProposal = (itemUid: string) => {
    audio.playClick();
    setOwnedItems(prevItems => 
      prevItems.map(item => {
        if (item.uid === itemUid) {
          const variance = 0.60 + Math.random() * 0.80; 
          return {
            ...item,
            currentOffer: Math.floor(item.purchasePrice * variance)
          };
        }
        return item;
      })
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setFileError("O arquivo excede o tamanho limite de 2MB!");
      return;
    }

    setFileError("");
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFileBase64(reader.result);
        setNewImageUrl(""); // clear custom input link so we prioritize Base64
      }
      setIsUploading(false);
    };
    reader.onerror = () => {
      setFileError("Falha na leitura do arquivo.");
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handlePublishOwnProduct = (e: React.FormEvent) => {
    e.preventDefault();
    audio.playClick();

    if (!activeProfile) {
      setMessage({ text: "Conecte-se com um perfil para poder anunciar produtos!", type: "error" });
      return;
    }

    if (userListings.length >= 100) {
      setMessage({ text: "Sua loja virtual já atingiu o limite máximo de 100 produtos cadastrados!", type: "error" });
      return;
    }

    if (!newTitle.trim()) {
      setMessage({ text: "Por favor, indique um nome para o produto!", type: "error" });
      return;
    }

    const priceVal = Math.floor(Number(newPrice));
    if (isNaN(priceVal) || priceVal <= 0) {
      setMessage({ text: "Defina um preço acima de zero para registrar as vendas virtuais!", type: "error" });
      return;
    }

    if (priceVal > 5000000) {
      setMessage({ text: "O preço máximo permitido para produtos de sua loja virtual oficial é de R$ 5.000.000!", type: "error" });
      return;
    }

    const maxSalesVal = maxSales.trim() ? Math.floor(Number(maxSales)) : undefined;
    if (maxSales.trim() && (isNaN(maxSalesVal!) || maxSalesVal! <= 0)) {
      setMessage({ text: "O limite de quantidade de estoque deve ser um número inteiro maior que zero!", type: "error" });
      return;
    }

    const imageToUse = fileBase64 || newImageUrl || "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=400";

    const newListing: UserListing = {
      uid: "custom_" + Date.now() + "_" + Math.floor(Math.random() * 100000),
      name: newTitle.trim(),
      price: priceVal,
      imageUrl: imageToUse,
      createdAt: new Date().toISOString(),
      salesCount: 0,
      totalEarned: 0,
      maxSales: maxSalesVal
    };

    const updated = [newListing, ...userListings];
    setUserListings(updated);
    localStorage.setItem(`fame_sim_custom_listings_${activeProfile.id}`, JSON.stringify(updated));

    // Register custom listing on the server so friends can see & purchase it
    fetch("/api/multidb/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profileId: activeProfile.id,
        listing: newListing
      })
    }).catch(err => console.error("Listing publish failed:", err));

    // Reset fields
    setNewTitle("");
    setNewPrice("");
    setMaxSales("");
    setNewImageUrl("");
    setFileBase64("");

    audio.playLevelUp();
    setMessage({
      text: `🚀 SUCESSO! O produto "${newListing.name}" já está exposto na sua Loja Virtual por R$ ${newListing.price.toLocaleString("pt-BR")}. Prepare-se para as vendas!`,
      type: "success"
    });

    // IMMEDIATELY trigger a massive instant sale simulation "na hora"!
    setTimeout(() => {
      simulateSaleForListing(newListing.uid, true);
    }, 450);
  };

  const handleDeleteListing = (uid: string) => {
    audio.playClick();
    if (!activeProfile) return;

    const filtered = userListings.filter(item => item.uid !== uid);
    setUserListings(filtered);
    localStorage.setItem(`fame_sim_custom_listings_${activeProfile.id}`, JSON.stringify(filtered));

    setMessage({
      text: "Produto removido dos anúncios da sua loja.",
      type: "success"
    });
  };

  const currentBalance = activeProfile 
    ? (activeProfile.balance !== undefined ? activeProfile.balance : 15000) 
    : 0;

  const [shareModalConfig, setShareModalConfig] = React.useState<{
    isOpen: boolean;
    itemType: "post" | "product" | "profile";
    itemId: string;
    itemTitle: string;
  }>({
    isOpen: false,
    itemType: "product",
    itemId: "",
    itemTitle: ""
  });

  return (
    <div id="shop_container" className="w-full min-h-screen text-white p-6 pb-24 md:pl-72 md:pt-14 relative z-10 select-none">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* SHOP HEADER & CREATOR FUND MONETIZATION INSIGHT CARDS */}
        <div className="glass-panel border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full" />

          <div className="text-center md:text-left flex flex-col gap-1.5 relative z-10">
            <div className="flex items-center justify-center md:justify-start gap-2 text-emerald-400 font-bold text-xs uppercase tracking-widest font-mono">
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <span>LOJA INSTAFDM DE CRIADORES</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight font-display bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
              Creator Shop & Investimentos
            </h1>
            <p className="text-xs text-zinc-350 max-w-lg mt-1">
              Melhore sua performance de algoritmo comprando boosters de som e vídeo, ou use seu império de seguidores para vender seus próprios produtos e engajar o caixa!
            </p>
            <div className="mt-2.5 flex items-center justify-center md:justify-start">
              <button
                onClick={() => {
                  setIsStoreMuted(!isStoreMuted);
                  if (isStoreMuted) {
                    rawAudio.playClick();
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[10px] font-bold font-mono transition shadow-md cursor-pointer ${
                  isStoreMuted 
                    ? "bg-zinc-950/80 text-zinc-450 border-white/5 hover:text-white hover:bg-zinc-900" 
                    : "bg-emerald-500/15 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/25"
                }`}
                title="Ajuste de Som para evitar ruídos na loja"
              >
                <span>{isStoreMuted ? "🔇 Sons no Shop: Mutados (Silêncio 🤫)" : "🔊 Sons no Shop: Ativados"}</span>
              </button>
            </div>
          </div>

          {/* ACTIVE ACCOUNT BALANCE TRACKER */}
          <div className="bg-zinc-950/60 border border-white/8 p-5 rounded-2xl flex flex-col items-center justify-center text-center shadow-inner min-w-[200px]">
            <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 uppercase tracking-widest font-bold font-mono">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> SALDO DE CRIADOR (R$)
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
              R$ {currentBalance.toLocaleString("pt-BR")}
            </div>
            {activeProfile && (
              <span className="text-[9px] text-purple-400 bg-purple-550/10 border border-purple-500/20 px-2 py-0.5 rounded-full mt-2 font-bold font-mono animate-bounce">
                Receita Fundo de Recompensa Ativa
              </span>
            )}
          </div>
        </div>

        {/* FEEDBACK PROMPTS */}
        {message && (
          <div className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-semibold leading-relaxed relative z-20 ${
            message.type === "success" 
              ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" 
              : "bg-red-500/15 border-red-500/30 text-red-300"
          }`}>
            <span>{message.text}</span>
            <button 
              onClick={() => setMessage(null)} 
              className="text-zinc-400 hover:text-white font-black text-xs font-mono ml-4"
            >
              OK
            </button>
          </div>
        )}

        {/* TAB CONTROL SWITCHER */}
        <div id="shop_tabs" className="flex border-b border-white/10 gap-6 w-full font-display overflow-x-auto snap-x snap-mandatory scrollbar-none whitespace-nowrap scroll-smooth pb-0.5" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <button
            onClick={() => { setShopTab("catalog"); setMessage(null); audio.playClick(); }}
            className={`pb-3.5 text-xs font-extrabold uppercase tracking-widest relative transition duration-200 cursor-pointer shrink-0 snap-start whitespace-nowrap ${
              shopTab === "catalog" ? "text-emerald-400 font-black border-b-2 border-emerald-400" : "text-zinc-400 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="w-3.5 h-3.5" /> Equipamentos & Boosters
            </span>
          </button>
          <button
            onClick={() => { setShopTab("inventory"); setMessage(null); audio.playClick(); }}
            className={`pb-3.5 text-xs font-extrabold uppercase tracking-widest relative transition duration-200 cursor-pointer shrink-0 snap-start whitespace-nowrap ${
              shopTab === "inventory" ? "text-emerald-400 font-black border-b-2 border-emerald-400" : "text-zinc-400 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2">
              <Package className="w-3.5 h-3.5" /> Seus Equipamentos ({ownedItems.length})
            </span>
          </button>
          <button
            onClick={() => { setShopTab("sell_own"); setMessage(null); audio.playClick(); }}
            className={`pb-3.5 text-xs font-extrabold uppercase tracking-widest relative transition duration-200 cursor-pointer shrink-0 snap-start whitespace-nowrap ${
              shopTab === "sell_own" ? "text-purple-400 font-black border-b-2 border-purple-400" : "text-zinc-400 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2">
              <Plus className="w-3.5 h-3.5" /> Vender Meus Produtos
            </span>
          </button>
          <button
            onClick={() => { setShopTab("ledger"); setMessage(null); audio.playClick(); }}
            className={`pb-3.5 text-xs font-extrabold uppercase tracking-widest relative transition duration-200 cursor-pointer shrink-0 snap-start whitespace-nowrap ${
              shopTab === "ledger" ? "text-emerald-400 font-black border-b-2 border-emerald-400" : "text-zinc-400 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2">
              <ArrowRightLeft className="w-3.5 h-3.5" /> Extrato / Ledger
            </span>
          </button>
          <button
            onClick={() => { setShopTab("auction"); setMessage(null); audio.playClick(); }}
            className={`pb-3.5 text-xs font-extrabold uppercase tracking-widest relative transition duration-200 cursor-pointer shrink-0 snap-start whitespace-nowrap ${
              shopTab === "auction" ? "text-yellow-400 font-black border-b-2 border-yellow-400" : "text-zinc-400 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" /> Leilão InstaFDM 🔨
            </span>
          </button>
        </div>

        {/* CATALOG VIEW - lists both system and user submitted products */}
        {shopTab === "catalog" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {combinedCatalog.map((product) => {
              const occurrences = ownedItems.filter(item => item.id === product.id).length;
              return (
                <div 
                  key={product.id}
                  className={`bg-zinc-900/60 border rounded-2xl overflow-hidden flex flex-col group transition duration-300 hover:scale-[1.01] ${
                    product.category === "Mercadoria" 
                      ? "border-purple-500/25 hover:border-purple-500/50" 
                      : "border-white/10 hover:border-emerald-500/30"
                  }`}
                >
                  {/* Image & Price banner */}
                  <div className="h-44 relative overflow-hidden bg-zinc-950">
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-zinc-950/85 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10">
                      <span className={`text-[10px] font-semibold uppercase font-mono ${
                        product.category === "Mercadoria" ? "text-purple-400" : "text-zinc-300"
                      }`}>{product.category}</span>
                    </div>

                    <div className="absolute bottom-3 right-3 bg-emerald-500 text-black px-3 py-1 rounded-xl font-bold font-mono text-sm shadow-lg">
                      R$ {product.price.toLocaleString("pt-BR")}
                    </div>

                    <div className="absolute top-3 right-3 flex items-center gap-1 text-[10px] bg-black/70 backdrop-blur-md px-2 py-1 rounded-md text-yellow-400">
                      ★ {product.rating} <span className="text-zinc-450 font-normal">({product.salesCount})</span>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-5 flex-1 flex flex-col gap-3 justify-between">
                    <div className="flex flex-col gap-1 text-left">
                      <h3 className={`text-sm font-bold transition ${
                        product.category === "Mercadoria" ? "text-purple-300 font-black" : "text-white group-hover:text-emerald-400"
                      }`}>
                        {product.name}
                      </h3>
                      <p className="text-[11px] text-zinc-400 leading-relaxed font-normal mt-1">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 text-left">
                      {/* Interactive benefits */}
                      <div className={`text-[10px] p-2.5 rounded-xl font-bold font-mono text-left flex items-center gap-1.5 self-start border ${
                        product.category === "Mercadoria"
                          ? "bg-purple-500/10 border-purple-500/20 text-purple-400"
                          : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                      }`}>
                        <TrendingUp className="w-3.5 h-3.5 shrink-0" /> {product.boostDesc}
                      </div>

                      {/* Buy action */}
                      <div className="flex items-center gap-3 justify-between border-t border-white/5 pt-3 mt-1">
                        <button
                          onClick={() => {
                            audio.playClick();
                            setShareModalConfig({
                              isOpen: true,
                              itemType: "product",
                              itemId: product.id,
                              itemTitle: `Produto "${product.name}"`
                            });
                          }}
                          className="bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-400 hover:text-white p-2.5 rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1.5"
                          title="Compartilhar com colegas"
                        >
                          <Share2 className="w-4 h-4" />
                          <span className="text-[10px] font-bold">Enviar</span>
                        </button>

                        <button
                          onClick={() => handleBuyItem(product)}
                          disabled={occurrences >= 5}
                          className={`hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:pointer-events-none text-black font-extrabold text-[11px] px-4 py-2.5 rounded-xl transition shadow-md uppercase tracking-wider cursor-pointer ${
                            occurrences >= 5
                              ? "bg-zinc-600 text-zinc-300"
                              : product.category === "Mercadoria"
                                ? "bg-purple-400 shadow-purple-500/15"
                                : "bg-emerald-400 shadow-emerald-500/10"
                          }`}
                        >
                          {occurrences >= 5 ? "Esgotado (5/5)" : `Adquirir ${occurrences > 0 ? `(${occurrences}/5)` : ""}`}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* INVENTORY VIEW */}
        {shopTab === "inventory" && (
          <div className="flex flex-col gap-4">
            {ownedItems.length === 0 ? (
              <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl py-12 px-6 text-center select-none flex flex-col items-center gap-4">
                <div className="bg-zinc-800/60 p-4 rounded-2xl">
                  <Package className="w-8 h-8 text-zinc-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-300">Inventário Vazio</h3>
                  <p className="text-xs text-zinc-450 max-w-sm mt-1 mx-auto leading-relaxed">
                    Você ainda não comprou boosters virtuais. Visite a aba "Equipamentos" para comprar câmeras, mics e roteiros virais e multiplicar suas visualizações!
                  </p>
                </div>
                <button
                  onClick={() => { setShopTab("catalog"); audio.playClick(); }}
                  className="bg-zinc-100 hover:bg-white text-black font-extrabold text-xs px-4 py-2 rounded-xl transition"
                >
                  Ver Equipamentos à Venda 🚀
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ownedItems.map((item) => {
                  const profit = item.currentOffer - item.purchasePrice;
                  const isProfit = profit >= 0;
                  const profitPct = ((profit / item.purchasePrice) * 100).toFixed(0);

                  return (
                    <div 
                      key={item.uid}
                      className="bg-zinc-900/60 border border-white/10 rounded-2xl p-4 flex gap-4 items-center group relative hover:border-white/15 transition pr-6"
                    >
                      {/* Image Thumbnail */}
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover bg-zinc-950 shrink-0" 
                      />

                      <div className="flex-1 min-w-0 flex flex-col gap-1 text-left">
                        <span className="text-[8px] uppercase tracking-wider text-zinc-500 font-bold font-mono block">{item.category}</span>
                        <h4 className="text-xs font-bold text-white truncate max-w-[200px]" title={item.name}>
                          {item.name}
                        </h4>

                        {/* Trade Ledger pricing */}
                        <div className="flex items-center gap-3 mt-1 text-[10px]">
                          <div>
                            <span className="text-zinc-500 block text-[8px] uppercase tracking-wider font-mono">Preço Pago</span>
                            <span className="text-zinc-350 font-mono font-bold">R$ {item.purchasePrice.toLocaleString("pt-BR")}</span>
                          </div>
                          <div>
                            <span className="text-emerald-400 block text-[8px] uppercase tracking-wider font-mono flex items-center gap-0.5">
                              Oferta Atual
                            </span>
                            <span className="text-emerald-400 font-mono font-black">R$ {item.currentOffer.toLocaleString("pt-BR")}</span>
                          </div>
                        </div>

                        {/* Market Fluctuating Profit indicator */}
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`${
                            isProfit 
                              ? "bg-emerald-500/10 text-emerald-400" 
                              : "bg-red-500/10 text-red-500"
                          } text-[9px] font-bold font-mono px-2 py-0.5 rounded-full flex items-center gap-0.5`}>
                            {isProfit ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {isProfit ? `+${profitPct}% Lucro` : `${profitPct}% Perda`}
                          </span>

                          <button 
                            type="button"
                            onClick={() => forceRefreshProposal(item.uid)}
                            className="text-[9px] text-zinc-400 hover:text-white border border-zinc-800 bg-zinc-950/40 hover:bg-zinc-950 px-2 py-0.5 rounded-lg font-mono transition cursor-pointer"
                            title="Obter nova oferta de outro distribuidor"
                          >
                            Re-negociar ⟳
                          </button>
                        </div>
                      </div>

                      {/* Sell Action */}
                      <button
                        onClick={() => handleSellItem(item.uid)}
                        className="bg-white/5 hover:bg-red-550 hover:bg-red-500 hover:text-black border border-white/10 hover:border-red-500 px-3 py-2 rounded-xl text-zinc-300 font-extrabold text-[10px] transition uppercase tracking-wider cursor-pointer font-mono shrink-0"
                        title="Vender item imediatamente"
                      >
                        Vender
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* CUSTOM SELLING VIEW (VENDER MEUS PRODUTOS) */}
        {shopTab === "sell_own" && (
          <div className="flex flex-col gap-6 font-sans">
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              
              {/* CREATION FORM CONTAINER */}
              <div className="lg:col-span-3 bg-zinc-900/60 border border-white/10 rounded-3xl p-5 flex flex-col gap-4 text-left">
                <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                  <Plus className="w-5 h-5 text-purple-400" />
                  <div>
                    <h2 className="text-sm font-bold text-white">Criar Novo Anúncio</h2>
                    <p className="text-[10px] text-zinc-400">Anuncie seus produtos oficiais e fature com sua audiência</p>
                  </div>
                </div>

                <form onSubmit={handlePublishOwnProduct} className="flex flex-col gap-4">
                  {/* Title */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider font-mono">Nome do Produto</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Caneca Cromada Oficial do Canal"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="bg-zinc-950 border border-white/10 p-3 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition"
                    />
                  </div>

                  {/* Price */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider font-mono">Preço de Venda (R$)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-3 text-xs font-bold text-zinc-500">R$</span>
                      <input 
                        type="number" 
                        placeholder="Ex: 150"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        className="bg-zinc-950 border border-white/10 p-3 pl-9 rounded-xl text-xs text-white placeholder-zinc-500 w-full focus:outline-none focus:border-purple-500 transition font-mono"
                      />
                    </div>
                  </div>

                  {/* Image input system (Accept both link and upload) */}
                  <div className="flex flex-col gap-2 bg-zinc-950 p-4 rounded-xl border border-white/5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider font-mono">Foto do Produto</label>
                      <span className="text-[9px] text-zinc-500">Preset, Link, ou Arquivo</span>
                    </div>

                    {/* Presets Grid */}
                    <div className="grid grid-cols-3 gap-2 my-1">
                      {IMAGE_PRESETS.map((p) => {
                        const isSelected = newImageUrl === p.url && !fileBase64;
                        return (
                          <button
                            key={p.name}
                            type="button"
                            onClick={() => {
                              audio.playClick();
                              setNewImageUrl(p.url);
                              setFileBase64("");
                              if(!newTitle) setNewTitle(p.name);
                            }}
                            className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border text-center transition ${
                              isSelected 
                                ? "bg-purple-500/10 border-purple-500/40 text-purple-300" 
                                : "bg-zinc-900 border-transparent hover:bg-zinc-800 text-zinc-400 hover:text-white"
                            }`}
                          >
                            <img src={p.url} className="w-8 h-8 rounded object-cover" referrerPolicy="no-referrer" alt={p.name} />
                            <span className="text-[8px] truncate max-w-[80px] leading-tight">{p.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Direct URL Input */}
                    <input 
                      type="text" 
                      placeholder="Ou cole uma URL da Imagem"
                      value={newImageUrl}
                      onChange={(e) => {
                        setNewImageUrl(e.target.value);
                        setFileBase64("");
                      }}
                      className="bg-zinc-900 border border-white/10 p-2.5 rounded-lg text-[11px] text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition w-full"
                    />

                    {/* Drag and Drop File Input */}
                    <div className="relative border border-dashed border-white/10 hover:border-purple-500/40 rounded-lg p-3 text-center transition duration-200 bg-zinc-900/40">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <div className="flex items-center justify-center gap-2 text-zinc-400">
                        <Upload className="w-4 h-4 text-purple-400" />
                        <span className="text-[10px] font-medium">
                          {fileBase64 ? "✓ Imagem carregada" : "Enviar Arquivo Local (Máx 2MB)"}
                        </span>
                      </div>
                    </div>

                    {fileError && <p className="text-[9px] text-red-400 font-mono italic mt-1">{fileError}</p>}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isUploading}
                    className="w-full bg-purple-500 hover:bg-purple-400 active:scale-95 disabled:opacity-50 text-black font-black text-xs py-3 rounded-xl transition shadow-lg shadow-purple-500/10 uppercase tracking-widest cursor-pointer text-center"
                  >
                    {isUploading ? "PROCESSANDO..." : "Publicar Produto na Loja 🚀"}
                  </button>
                </form>
              </div>

              {/* ACTIVE LISTINGS PREVIEW & SALES STATS LEDGER */}
              <div className="lg:col-span-2 flex flex-col gap-4 text-left">
                
                {/* Active Store Analytics header */}
                <div className="bg-zinc-900/60 border border-white/10 p-5 rounded-3xl flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-widest font-mono">
                    <Users className="w-4 h-4 text-purple-400" /> AUDIÊNCIA DE COMPRADORES
                  </div>
                  <div className="flex items-center justify-between text-zinc-400 text-xs border-b border-white/5 pb-2 mt-1">
                    <span>Fãs Ativos:</span>
                    <span className="text-white font-mono font-bold">
                      {(activeProfile?.followers || 0).toLocaleString("pt-BR")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-400 text-xs text-left">
                    <span>Multiplicador de Conversão:</span>
                    <span className="text-emerald-400 font-mono font-black">
                      {(activeProfile?.followers || 0) < 50 ? "0x (mínimo 50 fãs)" : (activeProfile?.followers || 0) < 5000 ? "1.0x" : "2.5x"}
                    </span>
                  </div>
                  {(activeProfile?.followers || 0) < 50 && (
                    <p className="text-[9px] text-red-400 bg-red-400/5 p-2 rounded-lg border border-red-500/10 leading-tight">
                      ⚠️ Você precisa de pelo menos 50 seguidores no seu perfil para começarem a ver vendas virtuais automáticas!
                    </p>
                  )}
                </div>

                {/* List of custom items */}
                <h3 className="text-xs uppercase font-extrabold tracking-widest text-zinc-400 px-1">Meus Produtos Expostos ({userListings.length})</h3>

                <div className="flex-1 max-h-[300px] overflow-y-auto flex flex-col gap-3 pr-1">
                  {userListings.length === 0 ? (
                    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl py-8 px-4 text-center text-zinc-550 flex flex-col items-center gap-3">
                      <ImageIcon className="w-8 h-8 text-zinc-700" />
                      <p className="text-[11px] leading-relaxed max-w-[180px]">Você ainda não registrou produtos personalizados.</p>
                    </div>
                  ) : (
                    userListings.map((item) => (
                      <div 
                        key={item.uid}
                        className="bg-zinc-900/60 border border-white/5 hover:border-white/10 rounded-2xl p-3.5 flex gap-3 items-center group relative transition"
                      >
                        <img 
                          src={item.imageUrl} 
                          alt={item.name} 
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-lg object-cover bg-zinc-950 shrink-0" 
                        />
                        
                        <div className="flex-1 min-w-0 text-left">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-xs font-bold text-white truncate max-w-[120px]" title={item.name}>
                              {item.name}
                            </h4>
                          </div>
                          <span className="text-[10px] text-emerald-400 font-mono font-extrabold block">
                            R$ {item.price.toLocaleString("pt-BR")}
                          </span>

                          <div className="flex gap-2.5 text-[9px] mt-1 text-zinc-400 font-medium font-mono">
                            <span>Vendas: <b className="text-white">{item.salesCount.toLocaleString("pt-BR")}</b></span>
                            <span>Faturado: <b className="text-emerald-400">R$ {item.totalEarned.toLocaleString("pt-BR")}</b></span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <button
                          onClick={() => handleDeleteListing(item.uid)}
                          className="text-zinc-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-white/5 transition cursor-pointer shrink-0"
                          title="Remover produto da Loja"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

              </div>

            </div>

            {/* LIVE FEED OF RECENT FAN SALES & DETAILED STAR REVIEWS (NOVO FEED DETALHADO) */}
            <div className="bg-zinc-900/60 border border-white/10 rounded-3xl p-6 text-left mt-4 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <div>
                    <h2 className="text-sm font-bold text-white uppercase tracking-tight">Feedbacks e Vendas Recentes de Fãs</h2>
                    <p className="text-[10px] text-zinc-400">Comentários, contas de compradores e notas das suas vendas em tempo real</p>
                  </div>
                </div>
                <div className="bg-zinc-950 border border-white/10 px-3 py-1 rounded-full text-[10px] text-zinc-300 font-mono">
                  Sua pontuação: <b className="text-yellow-400">★ 4.9/5.0</b>
                </div>
              </div>

              {recentReviews.length === 0 ? (
                <div className="py-12 text-center text-zinc-500 text-xs flex flex-col items-center gap-2">
                  <Star className="w-8 h-8 text-zinc-750 stroke-1" />
                  <p className="max-w-xs leading-relaxed text-zinc-500">
                    Nenhuma avaliação pendente dos compradores. Assim que seus produtos oficiais expostos começarem a vender para seus fãs, suas contas, lucros e reviews detalhados aparecerão instantaneamente aqui com estrelas!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-1">
                  {recentReviews.map((review) => (
                    <div 
                      key={review.id}
                      className="bg-zinc-950/75 border border-white/5 hover:border-white/15 p-4 rounded-2xl flex flex-col gap-2 transition"
                    >
                      {/* Buyer Account header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img 
                            src={review.buyerAvatar} 
                            alt={review.buyerUsername} 
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-full bg-zinc-800 object-cover border border-white/10 shrink-0"
                          />
                          <div className="text-left">
                            <span className="text-xs font-bold text-zinc-200 block">{review.buyerUsername}</span>
                            <span className="text-[8px] text-zinc-500 font-mono block">
                              {new Date(review.createdAt).toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' })} - Comprador verificado
                            </span>
                          </div>
                        </div>

                        {/* Money indicator */}
                        <span className="text-[11px] font-mono font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg shrink-0">
                          + R$ {review.amount.toLocaleString("pt-BR")}
                        </span>
                      </div>

                      {/* Purchased product and Star ratings */}
                      <div className="flex items-center justify-between bg-white/3 px-2 py-1 rounded-lg">
                        <span className="text-[9px] text-zinc-400 font-medium truncate max-w-[150px]">
                          Item: <b className="text-purple-300 font-mono">{review.productName}</b>
                        </span>
                        
                        {/* Rating stars rendering */}
                        <div className="flex items-center gap-0.5" title={`${review.rating} estrelas`}>
                          {Array.from({ length: 5 }).map((_, stIdx) => (
                            <Star 
                              key={stIdx} 
                              className={`w-3 h-3 ${
                                stIdx < review.rating 
                                  ? "text-yellow-400 fill-yellow-400" 
                                  : "text-zinc-700"
                              }`} 
                            />
                          ))}
                        </div>
                      </div>

                      {/* Comment text */}
                      <p className="text-[10px] text-zinc-300 italic leading-relaxed text-left pl-1">
                        "{review.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
        {shopTab === "ledger" && activeProfile && (
          <div className="flex flex-col gap-5 text-left bg-zinc-900/40 border border-white/5 p-6 rounded-3xl backdrop-blur-md">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <div>
                <h3 className="text-base font-black uppercase text-zinc-100 flex items-center gap-2 font-display">
                  <ArrowRightLeft className="w-4 h-4 text-emerald-400" /> Histórico Financeiro
                </h3>
                <p className="text-[10px] text-zinc-455 leading-relaxed font-sans mt-0.5">Extrato detalhado de transações da conta de criador @{activeProfile.username}</p>
              </div>
              <div className="bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1.5 rounded-xl flex items-center gap-1 shrink-0">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-black text-emerald-400 font-mono">
                  Saldo: R$ {currentBalance.toLocaleString("pt-BR")}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              {(() => {
                const txs = getTransactions(activeProfile.id);
                if (txs.length === 0) {
                  return (
                    <div className="py-12 text-center text-zinc-500">
                      <p className="text-xs font-bold text-zinc-400">Nenhuma transação registrada ainda</p>
                      <p className="text-[10px] text-zinc-500 max-w-[280px] mx-auto mt-1 leading-normal">
                        Suas compras de boosters, faturamento de vendas da loja virtual e bônus de engajamento do feed aparecerão documentados aqui.
                      </p>
                    </div>
                  );
                }

                return txs.map((tx) => {
                  const isIncome = tx.type === "venda" || tx.type === "recompensa";
                  return (
                    <div 
                      key={tx.id} 
                      className="p-3 bg-zinc-950/40 border border-white/5 rounded-2xl flex items-center justify-between transition hover:bg-zinc-950/70"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl border ${
                          isIncome 
                            ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400" 
                            : "bg-orange-500/10 border-orange-500/25 text-orange-400"
                        }`}>
                          {isIncome ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-black text-zinc-100 truncate max-w-[250px] leading-tight text-left">
                            {tx.title}
                          </h4>
                          <p className="text-[10px] text-zinc-400 leading-normal mt-0.5 max-w-[280px] break-words text-left">
                            {tx.description}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0 ml-4">
                        <p className={`text-xs font-black font-mono ${isIncome ? "text-emerald-400" : "text-orange-400"}`}>
                          {isIncome ? "+" : "-"} R$ {tx.amount.toLocaleString("pt-BR")}
                        </p>
                        <span className="text-[8px] text-zinc-500 font-mono leading-none mt-1 block">
                          {new Date(tx.timestamp).toLocaleString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit", day: "2-digit", month: "2-digit" })}
                        </span>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {/* INTERACTIVE AUCTION WINDOW */}
        {shopTab === "auction" && activeProfile && (
          <div className="flex flex-col gap-6 text-left selection:bg-yellow-400/30">
            
            {/* Header / Intro banner */}
            <div className="bg-gradient-to-r from-purple-900/40 to-yellow-950/30 border border-yellow-500/20 p-6 rounded-3xl backdrop-blur-md relative overflow-hidden">
              <div className="absolute top-0 right-0 w-36 h-36 bg-yellow-500/10 blur-3xl rounded-full" />
              <h3 className="text-base font-black uppercase text-yellow-400 flex items-center gap-2 font-display">
                <Sparkles className="w-5 h-5 text-yellow-400" /> Sala de Leilão InstaFDM (Sessão Ao Vivo)
              </h3>
              <p className="text-[11px] text-zinc-300 leading-relaxed mt-1">
                Dispute boosters lendários em tempo real dando lances de criador, ou coloque seus equipamentos de som e luz usados na mesa e assista a ofertas dispararem por parte de fãs virtuais e marcas parceiras!
              </p>
            </div>

            {/* Grid of System Auctions (Disputas Ativas) */}
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <h4 className="text-xs font-black uppercase tracking-widest text-zinc-400 font-mono">Disputar Equipamentos de Elite</h4>
                <span className="text-[9px] bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 px-2 py-0.5 rounded font-bold font-mono">
                  Lances Simulados Ativos
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {systemAuctions.map((auc) => {
                  return (
                    <div 
                      key={auc.id}
                      className={`relative bg-zinc-900/70 border rounded-2xl overflow-hidden flex flex-col justify-between transition duration-200 ${
                        auc.isUserHighest 
                          ? "border-emerald-500/50 shadow-lg shadow-emerald-500/5" 
                          : auc.completed 
                            ? "border-zinc-800 opacity-65" 
                            : "border-white/5 hover:border-yellow-500/20"
                      }`}
                    >
                      {/* Thumbnail frame with timers */}
                      <div className="h-32 relative bg-zinc-950">
                        <img 
                          src={auc.imageUrl} 
                          alt={auc.name} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-zinc-950 to-transparent p-2 text-left">
                          <span className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold">Líder Atual:</span>
                          <p className={`text-xs font-black truncate ${auc.isUserHighest ? "text-emerald-400" : "text-yellow-400"}`}>
                            {auc.highestBidder}
                          </p>
                        </div>

                        {/* Top corner Countdown overlay */}
                        <div className={`absolute top-2.5 right-2.5 px-2 py-1 rounded-lg border text-[10px] font-black font-mono flex items-center gap-1 ${
                          auc.timeLeft <= 4 && !auc.completed
                            ? "bg-red-500/20 text-red-400 border-red-500/30 animate-pulse"
                            : "bg-black/80 text-zinc-300 border-white/10"
                        }`}>
                          {auc.completed ? (
                            <span>Encerrado</span>
                          ) : (
                            <span>{auc.timeLeft}s restivos</span>
                          )}
                        </div>
                      </div>

                      {/* Info & bid control block */}
                      <div className="p-4 flex flex-col gap-3 text-left">
                        <div>
                          <h5 className="text-xs font-black text-white line-clamp-1">{auc.name}</h5>
                          <p className="text-[9px] text-zinc-400 leading-normal mt-1 h-12 overflow-hidden text-ellipsis line-clamp-3">
                            {auc.description}
                          </p>
                        </div>

                        <div className="bg-zinc-950/40 p-2.5 rounded-xl border border-white/5 flex items-center justify-between">
                          <div>
                            <span className="text-[8px] text-zinc-500 font-bold block uppercase leading-none">Oferta Atual</span>
                            <span className="text-sm font-black text-white font-mono mt-0.5 block">
                              R$ {auc.currentBid.toLocaleString("pt-BR")}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[8px] text-zinc-500 font-bold block uppercase leading-none">Incremento</span>
                            <span className="text-[10px] font-bold text-yellow-500 font-mono mt-0.5 block">
                              +R$ {auc.minIncrement.toLocaleString("pt-BR")}
                            </span>
                          </div>
                        </div>

                        {auc.completed ? (
                          <div className={`text-center py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                            auc.isUserHighest 
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/35"
                              : "bg-zinc-800 text-zinc-500"
                          }`}>
                            {auc.isUserHighest ? "Você Venceu! 🏆" : "Encerrado para Bot"}
                          </div>
                        ) : (
                          <button
                            onClick={() => placeBidOnSystemProduct(auc.id)}
                            className={`w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer transition active:scale-95 ${
                              auc.isUserHighest
                                ? "bg-emerald-500/10 border border-emerald-500 text-emerald-400"
                                : "bg-gradient-to-r from-yellow-500 to-amber-600 hover:brightness-110 text-black shadow"
                            }`}
                          >
                            {auc.isUserHighest ? "Você está vencendo! ✨" : "Cobrir Oferta (+incremento)"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Seller Auction section */}
            <div className="border-t border-white/10 pt-6">
              <div className="flex items-center justify-between mb-3.5">
                <h4 className="text-xs font-black uppercase tracking-widest text-zinc-400 font-mono">Leiloar Seus Equipamento</h4>
                <p className="text-[10px] text-zinc-450 font-sans">Fature alto vendendo equipamentos usados para fãs empolgados</p>
              </div>

              {!playerAuctionActive ? (
                <div className="bg-zinc-900/40 border border-white/10 p-6 rounded-3xl flex flex-col gap-6 text-left font-sans">
                  
                  {/* Mode Toggler */}
                  <div className="flex items-center justify-between border-b border-white/5 pb-4 flex-wrap gap-2">
                    <div>
                      <span className="text-[9px] bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-mono font-bold px-2 py-0.5 rounded">
                        MODO VENDEDOR REVOLUCIONÁRIO
                      </span>
                      <h5 className="text-sm font-black text-white uppercase mt-1">
                        Anunciar no Leilão InstaFDM
                      </h5>
                    </div>
                    
                    <div className="flex gap-1.5 bg-zinc-950 p-1.5 rounded-xl border border-white/5 font-mono text-[10px]">
                      <button
                        type="button"
                        onClick={() => {
                          audio.playClick();
                          setAuctionCreateMode("custom");
                        }}
                        className={`px-3 py-1.5 rounded-lg font-bold transition ${
                          auctionCreateMode === "custom"
                            ? "bg-yellow-500 text-black"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Criar Leilão Rápido
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          audio.playClick();
                          setAuctionCreateMode("inventory");
                        }}
                        className={`px-3 py-1.5 rounded-lg font-bold transition ${
                          auctionCreateMode === "inventory"
                            ? "bg-yellow-500 text-black"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Usar do meu Inventário
                      </button>
                    </div>
                  </div>

                  {auctionCreateMode === "inventory" ? (
                    <div className="flex flex-col md:flex-row gap-5 items-center justify-between">
                      <div className="flex-1">
                        <p className="text-xs text-zinc-300 leading-relaxed font-normal">
                          Selecione um dos equipamentos que você adquiriu para colocar no leilão.
                          Seus fãs virtuais e bots darão lances automáticos superiores ao preço inicial em 25 segundos!
                        </p>
                      </div>

                      <div className="flex flex-col md:flex-row gap-3 items-stretch w-full md:w-auto shrink-0 min-w-[280px]">
                        <select
                          value={selectedInventoryItemUid}
                          onChange={(e) => {
                            setSelectedInventoryItemUid(e.target.value);
                            audio.playClick();
                          }}
                          className="bg-zinc-950 text-xs border border-white/10 text-white rounded-xl px-3.5 py-3 outline-none focus:border-yellow-500"
                        >
                          <option value="">-- Selecionar Equipamento --</option>
                          {ownedItems.map((item) => (
                            <option key={item.uid} value={item.uid}>
                              {item.name} (Adquirido por R$ {item.purchasePrice.toLocaleString()})
                            </option>
                          ))}
                        </select>

                        <button
                          onClick={startPlayerAuction}
                          disabled={!selectedInventoryItemUid}
                          className="bg-gradient-to-r from-yellow-500 to-amber-600 hover:brightness-110 disabled:opacity-40 text-black px-5 py-3 rounded-xl text-xs font-extrabold uppercase tracking-widest transition shadow-md cursor-pointer shrink-0 font-mono"
                        >
                          Iniciar Leilão 🔨
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* DYNAMIC DIRECT UPLOAD & START AUCTION (COMO QUANDO VAMOS VENDER ALGO!) */
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        startCustomPlayerAuction();
                      }} 
                      className="flex flex-col gap-4 font-sans"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Title input */}
                        <div className="flex flex-col gap-1.5 text-left">
                          <label className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider font-mono">Nome do Item</label>
                          <input 
                            type="text" 
                            placeholder="Ex: Mixer Pro Pioneer usado do estúdio"
                            value={playerAuctionTitle}
                            onChange={(e) => setPlayerAuctionTitle(e.target.value)}
                            className="bg-zinc-950 border border-white/10 p-3 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-yellow-500 transition"
                          />
                        </div>

                        {/* Starting bid lance inicial */}
                        <div className="flex flex-col gap-1.5 text-left">
                          <label className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider font-mono">Lance/Preço Inicial (R$)</label>
                          <div className="relative">
                            <span className="absolute left-3.5 top-3 text-xs font-bold text-zinc-500">R$</span>
                            <input 
                              type="number" 
                              placeholder="Ex: 1200"
                              value={playerAuctionStartingBid}
                              onChange={(e) => setPlayerAuctionStartingBid(e.target.value)}
                              className="bg-zinc-950 border border-white/10 p-3 pl-9 rounded-xl text-xs text-white placeholder-zinc-500 w-full focus:outline-none focus:border-yellow-500 transition font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Image / custom photo upload box */}
                      <div className="flex flex-col gap-2.5 bg-zinc-950 p-4 rounded-xl border border-white/5">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider font-mono">Foto para o Leilão</label>
                          <span className="text-[9px] text-zinc-500">Preset, Link ou Carregar Arquivo local</span>
                        </div>

                        {/* Image Presets */}
                        <div className="grid grid-cols-3 gap-2 my-1">
                          {IMAGE_PRESETS.map((p) => {
                            const isSelected = playerAuctionImageUrl === p.url && !playerAuctionFileBase64;
                            return (
                              <button
                                key={p.name}
                                type="button"
                                onClick={() => {
                                  audio.playClick();
                                  setPlayerAuctionImageUrl(p.url);
                                  setPlayerAuctionFileBase64("");
                                  if (!playerAuctionTitle) setPlayerAuctionTitle(p.name);
                                }}
                                className={`flex flex-col items-center gap-1.5 p-1.5 rounded-lg border text-center transition ${
                                  isSelected 
                                    ? "bg-yellow-500/10 border-yellow-500/40 text-yellow-300" 
                                    : "bg-zinc-900 border-transparent hover:bg-zinc-800 text-zinc-400 hover:text-white"
                                }`}
                              >
                                <img src={p.url} className="w-8 h-8 rounded object-cover" referrerPolicy="no-referrer" alt={p.name} />
                                <span className="text-[8px] truncate max-w-[80px] leading-tight">{p.name}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Custom Direct URL link or File field */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1">
                          <input 
                            type="text" 
                            placeholder="Cole o Link da imagem (Opcional)"
                            value={playerAuctionImageUrl}
                            onChange={(e) => {
                              setPlayerAuctionImageUrl(e.target.value);
                              setPlayerAuctionFileBase64("");
                            }}
                            className="bg-zinc-900 border border-white/5 p-2.5 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-yellow-500 w-full"
                          />

                          <div className="flex items-center gap-2 bg-zinc-900 px-3 py-2 border border-white/5 rounded-lg w-full font-sans">
                            <input 
                              type="file" 
                              accept="image/*" 
                              id="auc-file-upload" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  if (file.size > 2 * 1024 * 1024) {
                                    setPlayerAuctionFileError("A imagem excede 2MB!");
                                    return;
                                  }
                                  setPlayerAuctionFileError("");
                                  const reader = new FileReader();
                                  reader.onload = () => {
                                    if (typeof reader.result === "string") {
                                      setPlayerAuctionFileBase64(reader.result);
                                      setPlayerAuctionImageUrl(""); // clear url string
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              className="hidden" 
                            />
                            <label 
                              htmlFor="auc-file-upload" 
                              className="bg-yellow-500 hover:bg-yellow-600 text-black px-3 py-1 rounded text-[10px] font-bold cursor-pointer transition uppercase font-mono whitespace-nowrap"
                            >
                              Fazer Upload 📷
                            </label>
                            <span className="text-[9px] text-zinc-400 truncate max-w-[120px]">
                              {playerAuctionFileBase64 ? "✓ Imagem base64 carregada!" : "Sem arquivo selecionado"}
                            </span>
                          </div>
                        </div>

                        {playerAuctionFileError && (
                          <p className="text-[10px] text-red-400 font-semibold text-left mt-1">{playerAuctionFileError}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-yellow-500 to-amber-600 hover:brightness-110 text-black py-3 rounded-xl text-xs font-black uppercase tracking-widest transition shadow duration-150 cursor-pointer text-center font-mono mt-2 animate-bounce-subtle"
                      >
                        Começar Leilão Oficial 🔨
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                /* Active user auction feed dashboard */
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-zinc-950/65 border border-yellow-500/20 p-5 rounded-3xl text-left">
                  
                  {/* Left item details container */}
                  <div className="md:col-span-5 flex flex-col gap-4">
                    <div className="relative h-44 rounded-2xl overflow-hidden bg-zinc-900">
                      <img 
                        src={playerAuctionItem.imageUrl} 
                        alt={playerAuctionItem.name} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3 bg-red-600 border border-red-500 px-2.5 py-1 rounded text-[10px] font-black uppercase text-white animate-pulse">
                        LEILÃO AO VIVO
                      </div>

                      {/* Big Circle timer inside item preview */}
                      <div className="absolute bottom-3 right-3 bg-black/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping shrink-0" />
                        <span className="text-xs font-black font-mono text-white">{playerAuctionTimeLeft}s restantes</span>
                      </div>
                    </div>

                    <div className="text-left">
                      <span className="text-[9px] text-zinc-500 font-mono font-bold">ITEM SENDO LEILOADO:</span>
                      <h4 className="text-sm font-black text-white leading-normal mt-0.5">{playerAuctionItem.name}</h4>
                      <p className="text-[10px] text-zinc-400 font-mono">Preço de Custo: R$ {playerAuctionItem.purchasePrice.toLocaleString("pt-BR")}</p>
                    </div>
                  </div>

                  {/* Right active bidding feed ticker */}
                  <div className="md:col-span-7 flex flex-col gap-4 justify-between">
                    
                    {/* Retro ledger display */}
                    <div className="bg-zinc-950 border border-white/5 p-4 rounded-2xl flex flex-col justify-center">
                      <span className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider block">Maior Proposta Recebida:</span>
                      <div className="flex items-center gap-3 mt-1 justify-between">
                        <p className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
                          R$ {playerAuctionCurrentBid.toLocaleString("pt-BR")}
                        </p>
                        <div className="text-right">
                          <span className="text-[8px] text-zinc-500 font-mono block">OFRECIDO POR:</span>
                          <span className="text-xs font-black text-yellow-400 font-mono">{playerAuctionHighestBidder}</span>
                        </div>
                      </div>
                    </div>

                    {/* Sim logs */}
                    <div className="flex-1 flex flex-col gap-2 bg-zinc-900/30 p-3 rounded-xl border border-white/5 max-h-[140px] overflow-y-auto">
                      <span className="text-[9px] text-zinc-500 font-bold tracking-widest font-mono uppercase mb-1">Mural de lances:</span>
                      {playerAuctionHistory.map((itemh, hidx) => (
                        <div key={hidx} className="flex justify-between items-center text-[10px] border-b border-white/5 pb-1 leading-tight">
                          <span className="font-bold text-zinc-300">
                            {itemh.bidder}: <span className="text-zinc-400 font-normal italic">"{itemh.message}"</span>
                          </span>
                          <span className="font-mono font-black text-emerald-400">R$ {itemh.amount.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>

                    {/* Accept Action Drawer button */}
                    <div className="flex gap-2.5">
                      <button
                        onClick={instantSellPlayerAuction}
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 hover:scale-[1.01] text-black py-3 rounded-xl text-xs font-black uppercase tracking-widest transition duration-150 cursor-pointer text-center"
                      >
                        🔨 Bater Martelo! (Vender por R$ {playerAuctionCurrentBid.toLocaleString()})
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* SHOP FOOTER INFORMATION DISCLAIMER */}
        <div className="bg-zinc-900/20 border border-zinc-900 p-4 rounded-3xl flex items-center gap-3 leading-relaxed">
          <Award className="w-8 h-8 text-purple-400 shrink-0" />
          <p className="text-[10px] text-zinc-400">
            <strong>Dica de Gameplay:</strong> O mercado do Instafdm Shop oscila dinamicamente a cada posts e de tempos em tempos. Ao "Re-negociar" ou atualizar a tela, os compradores virtuais podem oferecer valores diferentes. Jogue como um verdadeiro investidor de startups virtuais da Bolsa TikTok!
          </p>
        </div>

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
