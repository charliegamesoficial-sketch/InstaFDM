import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

import fs from "fs";

const DB_FILE = path.join(process.cwd(), "server_db.json");

interface DbSchema {
  profiles: any[];
  posts: any[];
  comments: any[];
  follows: Record<string, boolean>;
  notifications: any[];
  chats?: any[];
  messages?: any[];
  shopListings?: any[];
  footballTeams?: any[];
  footballSeason?: number;
  liveMatch?: any;
}

function readDb(): DbSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      const db = JSON.parse(data);
      
      // Filter out any leftover preset profiles/posts/comments from previous loads
      db.profiles = (db.profiles || []).filter((p: any) => p && p.id && !p.id.startsWith("user_preset_") && p.id !== "user_charlie_football_club" && p.username !== "charlie_fc");
      db.posts = (db.posts || []).filter((p: any) => p && p.id && !p.id.startsWith("post_preset_") && p.profileId && !p.profileId.startsWith("user_preset_") && p.profileId !== "user_charlie_football_club" && p.id !== "post_charlie_football_viral_18m" && p.authorUsername !== "charlie_fc");
      db.comments = (db.comments || []).filter((c: any) => c && c.id && !c.id.startsWith("comment_preset_") && c.postId && !c.postId.startsWith("post_preset_") && c.postId !== "post_charlie_football_viral_18m" && c.username !== "charlie_fc");
      if (!db.chats) db.chats = [];
      if (!db.messages) db.messages = [];
      if (!db.shopListings) db.shopListings = [];
      if (!db.footballTeams) db.footballTeams = [];
      if (!db.footballSeason) db.footballSeason = 1;
      
      return db;
    }
  } catch (e) {
    console.error("Error reading database file, using fallback:", e);
  }
  
  // Return default empty state
  const initialDb: DbSchema = {
    profiles: [],
    posts: [],
    comments: [],
    follows: {},
    notifications: [],
    chats: [],
    messages: [],
    shopListings: [],
    footballTeams: [],
    footballSeason: 1
  };
  
  writeDb(initialDb);
  return initialDb;
}

function writeDb(data: DbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing database file:", e);
  }
}

const PORT = 3000;

// Initialize Gemini SDK with recommended user agent and safe fallback
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("⚠️ Warning: GEMINI_API_KEY is not defined. AI mock responses will be used.");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // --- MULTIPLAYER API ROUTES ---
  
  // Get full current multiplayer state
  app.get("/api/multidb", (req: Request, res: Response) => {
    const db = readDb();
    res.json(db);
  });

  // Create or add a profile to registration list
  app.post("/api/multidb/profile", (req: Request, res: Response) => {
    const db = readDb();
    const newProfile = req.body;
    
    const idx = db.profiles.findIndex(p => p.id === newProfile.id || p.username === newProfile.username);
    if (idx !== -1) {
      db.profiles[idx] = { ...db.profiles[idx], ...newProfile };
    } else {
      db.profiles.push(newProfile);
    }
    
    writeDb(db);
    res.json({ success: true, profile: newProfile });
  });

  // Update specific profile settings (like banner, avatar override)
  app.post("/api/multidb/profile/update", (req: Request, res: Response) => {
    const db = readDb();
    const { profileId, fullName, bio, avatar, banner } = req.body;

    const idx = db.profiles.findIndex(p => p.id === profileId);
    if (idx !== -1) {
      if (fullName !== undefined) db.profiles[idx].fullName = fullName;
      if (bio !== undefined) db.profiles[idx].bio = bio;
      if (avatar !== undefined) db.profiles[idx].avatar = avatar;
      if (banner !== undefined) db.profiles[idx].banner = banner;
      
      // Cascade avatar & fullName to their active posts
      db.posts.forEach((post: any) => {
        if (post.profileId === profileId) {
          if (fullName !== undefined) post.authorFullName = fullName;
          if (avatar !== undefined) post.authorAvatar = avatar;
        }
      });
      
      writeDb(db);
      res.json({ success: true, profile: db.profiles[idx] });
    } else {
      res.status(404).json({ error: "Profile not found" });
    }
  });

  // Delete profile helper cascades through everything
  app.delete("/api/multidb/profile/:id", (req: Request, res: Response) => {
    const db = readDb();
    const profileId = req.params.id;
    
    db.profiles = db.profiles.filter(p => p.id !== profileId);
    db.posts = db.posts.filter(p => p.profileId !== profileId);
    
    const remainingPostIds = new Set(db.posts.map(p => p.id));
    db.comments = db.comments.filter(c => remainingPostIds.has(c.postId));
    
    writeDb(db);
    res.json({ success: true });
  });

  // Save new post from user list
  app.post("/api/multidb/post", (req: Request, res: Response) => {
    const db = readDb();
    const newPost = req.body;
    
    // Check for duplicate to prevent concurrent upload from duplication in database
    const alreadyExists = db.posts.some(p => p.id === newPost.id);
    if (!alreadyExists) {
      db.posts.unshift(newPost);
      
      const pIdx = db.profiles.findIndex(p => p.id === newPost.profileId);
      if (pIdx !== -1) {
        db.profiles[pIdx].postsCount = (db.profiles[pIdx].postsCount || 0) + 1;
        db.profiles[pIdx].followers = newPost._followersCount || db.profiles[pIdx].followers;
        db.profiles[pIdx].totalLikes = (db.profiles[pIdx].totalLikes || 0) + newPost.likes;
        db.profiles[pIdx].totalViews = (db.profiles[pIdx].totalViews || 0) + newPost.views;
        if (newPost._growthHistory) {
          db.profiles[pIdx].growthHistory = newPost._growthHistory;
        }
      }
    }
    
    delete newPost._followersCount;
    delete newPost._growthHistory;
    
    writeDb(db);
    res.json({ success: true, post: newPost });
  });

  // Submit/sync custom shop merchandise globally
  app.post("/api/multidb/listings", (req: Request, res: Response) => {
    const db = readDb();
    const { profileId, listing } = req.body;
    
    if (!db.shopListings) db.shopListings = [];
    
    const extendedListing = {
      ...listing,
      _profileId: profileId
    };
    
    const idx = db.shopListings.findIndex((item: any) => item.uid === listing.uid);
    if (idx !== -1) {
      db.shopListings[idx] = extendedListing;
    } else {
      db.shopListings.unshift(extendedListing);
    }
    
    writeDb(db);
    res.json({ success: true, listing: extendedListing });
  });

  // Single post like action
  app.post("/api/multidb/like", (req: Request, res: Response) => {
    const db = readDb();
    const { postId, liked } = req.body;
    
    const pIdx = db.posts.findIndex(p => p.id === postId);
    if (pIdx !== -1) {
      const post = db.posts[pIdx];
      const difference = liked ? 1 : -1;
      post.likes = Math.max(0, post.likes + difference);
      
      const ownerIdx = db.profiles.findIndex(p => p.id === post.profileId);
      if (ownerIdx !== -1) {
        db.profiles[ownerIdx].totalLikes = Math.max(0, (db.profiles[ownerIdx].totalLikes || 0) + difference);
      }
      
      writeDb(db);
      res.json({ success: true, likes: post.likes });
    } else {
      res.status(404).json({ error: "Post not found" });
    }
  });

  // Add a new comment
  app.post("/api/multidb/comment", (req: Request, res: Response) => {
    const db = readDb();
    const comment = req.body;
    
    db.comments.push(comment);
    
    const pIdx = db.posts.findIndex(p => p.id === comment.postId);
    if (pIdx !== -1) {
      db.posts[pIdx].commentsCount = (db.posts[pIdx].commentsCount || 0) + 1;
    }
    
    writeDb(db);
    res.json({ success: true, comment });
  });

  // Update a comment's content
  app.post("/api/multidb/comment/update", (req: Request, res: Response) => {
    const db = readDb();
    const { commentId, text, replies } = req.body;
    
    const idx = db.comments.findIndex(c => c.id === commentId);
    if (idx !== -1) {
      if (text !== undefined) db.comments[idx].text = text;
      if (replies !== undefined) db.comments[idx].replies = replies;
      writeDb(db);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Comment not found" });
    }
  });

  // Follower connection handler
  app.post("/api/multidb/follow", (req: Request, res: Response) => {
    const db = readDb();
    const { followerId, followedId, isFollowing } = req.body;
    
    const key = `${followerId}->${followedId}`;
    if (isFollowing) {
      db.follows[key] = true;
    } else {
      delete db.follows[key];
    }
    
    const followerIdx = db.profiles.findIndex(p => p.id === followerId);
    const followedIdx = db.profiles.findIndex(p => p.id === followedId);
    const change = isFollowing ? 1 : -1;
    
    if (followerIdx !== -1) {
      db.profiles[followerIdx].following = Math.max(0, (db.profiles[followerIdx].following || 0) + change);
    }
    if (followedIdx !== -1) {
      db.profiles[followedIdx].followers = Math.max(0, (db.profiles[followedIdx].followers || 0) + change);
    }
    
    writeDb(db);
    res.json({ success: true, follows: db.follows });
  });

  // Load / push custom notifications
  app.post("/api/multidb/notification", (req: Request, res: Response) => {
    const db = readDb();
    const notif = req.body;
    
    db.notifications.unshift(notif);
    if (db.notifications.length > 200) {
      db.notifications = db.notifications.slice(0, 200);
    }
    
    writeDb(db);
    res.json({ success: true });
  });

  // Mark all alerts read
  app.post("/api/multidb/notifications/read", (req: Request, res: Response) => {
    const db = readDb();
    db.notifications.forEach((n: any) => n.read = true);
    
    writeDb(db);
    res.json({ success: true });
  });

  // DELETE a post cascades through comments and adjusts counts
  app.delete("/api/multidb/post/:id", (req: Request, res: Response) => {
    const db = readDb();
    const postId = req.params.id;
    
    const pIdx = db.posts.findIndex(p => p.id === postId);
    if (pIdx !== -1) {
      const post = db.posts[pIdx];
      const ownerIdx = db.profiles.findIndex(p => p.id === post.profileId);
      if (ownerIdx !== -1) {
        db.profiles[ownerIdx].postsCount = Math.max(0, (db.profiles[ownerIdx].postsCount || 1) - 1);
        db.profiles[ownerIdx].totalLikes = Math.max(0, (db.profiles[ownerIdx].totalLikes || 0) - post.likes);
        db.profiles[ownerIdx].totalViews = Math.max(0, (db.profiles[ownerIdx].totalViews || 0) - post.views);
      }
      db.posts.splice(pIdx, 1);
    }
    
    db.comments = db.comments.filter(c => c.postId !== postId);
    writeDb(db);
    res.json({ success: true });
  });

  // GET all chats for the active participant
  app.get("/api/multidb/chats", (req: Request, res: Response) => {
    const db = readDb();
    res.json(db.chats || []);
  });

  // GET messages for a specific chat
  app.get("/api/multidb/messages/:chatId", (req: Request, res: Response) => {
    const db = readDb();
    const { chatId } = req.params;
    const msgs = (db.messages || []).filter(m => m.chatId === chatId);
    res.json(msgs);
  });

  // POST a message
  app.post("/api/multidb/messages", async (req: Request, res: Response) => {
    const db = readDb();
    const { chatId, senderId, senderUsername, senderAvatar, text, receiverId } = req.body;
    
    const newMsg = {
      id: "msg_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      chatId,
      senderId,
      senderUsername,
      senderAvatar,
      text,
      createdAt: new Date().toISOString()
    };
    
    if (!db.messages) db.messages = [];
    db.messages.push(newMsg);
    
    // Update or create Chat metadata
    if (!db.chats) db.chats = [];
    const chatIdx = db.chats.findIndex(c => c.id === chatId);
    const lastMessageText = text;
    const lastMessageTime = newMsg.createdAt;
    
    if (chatIdx !== -1) {
      db.chats[chatIdx].lastMessageText = lastMessageText;
      db.chats[chatIdx].lastMessageTime = lastMessageTime;
    } else {
      db.chats.push({
        id: chatId,
        participants: [senderId, receiverId],
        lastMessageText,
        lastMessageTime
      });
    }
    
    writeDb(db);
    
    res.json({
      success: true,
      message: newMsg,
      reply: null
    });
  });

  // Global Football Team Rankings multiplayer sync
  app.get("/api/multidb/teams", (req: Request, res: Response) => {
    const db = readDb();
    res.json({
      teams: db.footballTeams || [],
      season: db.footballSeason || 1
    });
  });

  app.post("/api/multidb/teams", (req: Request, res: Response) => {
    const db = readDb();
    const { teams, season } = req.body;
    if (teams !== undefined) db.footballTeams = teams;
    if (season !== undefined) db.footballSeason = season;
    writeDb(db);
    res.json({ success: true });
  });

  // Global Football Live Match sync
  app.get("/api/multidb/live-match", (req: Request, res: Response) => {
    const db = readDb();
    res.json({
      liveMatch: db.liveMatch || null
    });
  });

  app.post("/api/multidb/live-match", (req: Request, res: Response) => {
    const db = readDb();
    const { liveMatch } = req.body;
    db.liveMatch = liveMatch;
    writeDb(db);
    res.json({ success: true });
  });

  // API Route: Generate AI comments for a post based on details
  app.post("/api/gemini/generate-comments", async (req: Request, res: Response) => {
    try {
      const { category, caption, authorName, count = 10 } = req.body;

      if (!ai) {
        // Fallback natural comments in Portuguese when API Key is missing
        const mockComments = getFallbackComments(category || "geral", caption || "");
        return res.json({ comments: mockComments.slice(0, count) });
      }

      const prompt = `Você é um gerador de comentários de rede social (Instagram Reel / TikTok / Reels) focado em simular engajamento viral de alto impacto, ultra divertido e super engajador de fãs e haters em português do Brasil.
Post do Usuário:
- Autor: ${authorName || "Influenciador"}
- Categoria: ${category || "geral"}
- Legenda do Post: "${caption || ""}"

Gere exatamente ${count} comentários curtos, naturais, criativos e super autênticos da nossa geração de meme brasileira.
Instruções obrigatórias para os comentários:
- Use as maiores e melhores gírias e expressões engraçadas da internet atual brasileira: "Absolutely cinema! 🎬🍿", "Receba!", "Simplesmente intankável kkkkk", "O brabo tem nome!", "Calma calabreso", "Fake natty ou genética pura?", "Alugou um triplex na minha cabeça 🧠🤯", "Que vibe absurda!", "Vou espalhar a palavra", "Meu cérebro às 3 da manhã curtindo esse Reels", "Parece que o algoritmo me conhece melhor que minha mãe 😂", "Mano do céu, passei mal kkkkk", "Bota pra subir!", "Mita demais!", "Minha fyp tá elite pura hj".
- Varie os formatos: alguns apenas com emojis modernos (ex: '🔥⚡', '🤖🛹', '💀💀💀', '🤡🤡', '🍷🗿'), outros super curtos inflamados de hype, outros fazendo perguntas provocativas, e outros sendo piadas ou teorias absurdas.
- Adapte ao tema do Post:
  * Futebol/Esporte: use frases icônicas como "Mano, joga de terno!", "Prime do Neymar tá de volta?", "Siiiiuuu! 🤖", "Que gol/lance absurdo", "Esse cara merece bola de ouro".
  * Paisagem/Viagem/Estilo de vida: "Lindo demais, se me chamar eu vou de mala pronta", "Que paz esse lugar!", "Minha meta de vida agora é ir aí", "O enquadramento tá elite pura!".
  * Comida/Culinária: "Me deu fome até pelo celular kkk", "Um crime postar isso nessa hora", "Passa a receita completa ou vou aí comer", "Minha boca virou uma cachoeira agora 🤤".
  * Gaming/Tech: "Setup dos deuses!", "Esse setup roda Minecraft a 2000 fps?", "O review salvou meu bolso", "Giga chad do conteúdo!!".
- Varie os nomes de usuário para serem nomes de brasileiros modernos e engraçados com números ou termos gamers (ex: xandao_gamer, gabriela.reels, dezin_do_grau, duduzinho.ofc, mestre_das_receitas, bia_curiosa, ruan.status).
- Misture fãs de carteirinha surtando de felicidade com comentários de amigos íntimos e humoristas.

Retorne obrigatoriamente um objeto JSON contendo um array "comments" onde cada item possui "username" (nome do usuário fictício da rede), "text" (texto do comentário) e "likes" (quantidade aleatória de curtidas no comentário de 10 a 5000).`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              comments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    username: { type: Type.STRING },
                    text: { type: Type.STRING },
                    likes: { type: Type.INTEGER }
                  },
                  required: ["username", "text", "likes"]
                }
              }
            },
            required: ["comments"]
          }
        }
      });

      const text = response.text || "{}";
      const data = JSON.parse(text);
      res.json({ comments: data.comments || [] });

    } catch (error: any) {
      console.error("Error calling Gemini API:", error);
      // Fail gracefully with high quality fallback comments
      const category = req.body?.category || "geral";
      const fallback = getFallbackComments(category, req.body?.caption || "");
      res.json({ comments: fallback, warning: "Using fallback due to backend error" });
    }
  });

  // API Route: Generate AI suggestions/tips for next post or trending algorithm analysis
  app.post("/api/gemini/generate-tips", async (req: Request, res: Response) => {
    try {
      const { username, followerCount, postCount } = req.body;

      if (!ai) {
        return res.json({
          tips: [
            "Poste vídeos na categoria 'Tendências' para tentar viralizar no algoritmo hoje!",
            "Comentários com engajamento geram um efeito bola de neve. Responda seus seguidores fictícios!",
            "Seus posts de 'Futebol' e 'Humor' estão em alta no simulador neste momento."
          ]
        });
      }

      const prompt = `Analise o perfil de influenciador fictício no simulador de fama e dê 3 dicas personalizadas e engraçadas em português para crescer ainda mais.
Nome de perfil: @${username}
Seguidores: ${followerCount}
Posts criados: ${postCount}

As dicas devem ser amigáveis, criativas, cheias de gírias do mundo de criadores de conteúdo atuais.
Retorne um JSON contendo um array de strings chamado "tips".`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["tips"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      res.json({ tips: data.tips || [] });
    } catch (err) {
      res.json({
        tips: [
          "DICA DE HOJE: Use hashtags populares como #FYP e #Viral para acelerar as visualizações automáticas!",
          "ANALÍTICAS DE ALGORITMO: Posts com legenda contendo perguntas aumentam em 45% a taxa de comentários da IA.",
          "ESTRATEGIA: Crie posts variados nas categorias para atrair diferentes públicos fictícios!"
        ]
      });
    }
  });

  // Vite development vs production serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Simulador App running on http://localhost:${PORT}`);
  });
}

// Fallback high-quality comments when Gemini API call fails or is not configured
function getFallbackComments(category: string, caption: string): Array<{ username: string; text: string; likes: number }> {
  const normalized = category.toLowerCase();
  const cap = caption || "";
  
  // Clean punctuation and extract words
  const words = cap.split(/[\s,#.!?]+/g)
    .map(w => w.trim())
    .filter(w => w.length > 3 && !["para", "como", "com", "uma", "uns", "pelo", "pela", "toda", "todo", "mais", "esse", "essa", "este", "esta", "você", "onde", "aqui", "tudo", "nada", "quem", "quando"].includes(w.toLowerCase()));

  // Extract top keywords or use parts of caption
  const mainWord = words.length > 0 ? words[0] : "este post";
  const secondWord = words.length > 1 ? words[1] : (words.length > 0 ? words[0] + "!" : "isso");
  const shortSnippet = cap.length > 32 ? cap.slice(0, 30) + "..." : cap;

  const names = [
    "xandao_gamer", "dezin_do_grau", "giovanna.reels", "duduzinho.ofcars", "mestre_dos_memes",
    "calabreso_oficial", "ruan_status", "aninha_hype", "bruno_melo99", "felipe.lima91",
    "gabriela_vibe", "davi_giga", "re_santos_s2", "thiago_vlogs", "mari_influencer"
  ];

  // Dynamic comments strictly in-sync with the caption keywords
  const customTemplates = [
    `Absolutely cinema! 🎬🍿 Especialmente essa parte sobre ${mainWord}`,
    `Simplesmente intankável kkkkk o final me quebrou falando de ${secondWord} 😂`,
    `Alugou um triplex na minha cabeça com esse papo sobre ${mainWord} ... real demais! 🧠🤯`,
    `O brabo tem nome! Só quem acompanha sabe que ${mainWord} é diferenciado ✨`,
    `Fake natty ou genética pura de criador de conteúdo? Brabo demais ${secondWord}! 💪🚀`,
    `Meu cérebro às 3 da manhã recapitulando essa fala sobre "${shortSnippet}" total de lei kkk`,
    `A fyp tá elite pura hoje entregando essa reflexão de ${mainWord} 😍🙌`,
    `Vou espalhar a palavra! Utilidade pública falar de ${secondWord} desse jeito! ⚡💎`,
    `Amei dms, parece o algoritmo lendo meus pensamentos sobre ${mainWord}`,
    `Que vibe perfeita kkkk rachei o bico com "${shortSnippet}"`
  ];

  let categoryPool: Array<{ text: string }> = [];
  if (normalized.includes("paisagem") || normalized.includes("natureza") || normalized.includes("viagem") || cap.toLowerCase().includes("viagem") || cap.toLowerCase().includes("lugar")) {
    categoryPool = [
      { text: `Vista espetacular cara! Se me chamar eu vou de mala pronta ver ${mainWord}! 😍✈️` },
      { text: `Que vibe indescritível... meta de vida total viajar para ver ${secondWord} 🏝️` },
      { text: "Lugar de cinema! Passa a localização completa nos stories pfvr!!" },
      { text: "Fiquei com vontade de largar a CLT e viver nesse paraíso agora kkk 😂" },
      { text: "Enquadramento profissional, esse Reels ficou elite pura!" }
    ];
  } else if (normalized.includes("futebol") || normalized.includes("neymar") || normalized.includes("esporte") || cap.toLowerCase().includes("futebol") || cap.toLowerCase().includes("ney")) {
    categoryPool = [
      { text: `Receba! O maior de todos os tempos 🇧🇷⚽ com ${mainWord}` },
      { text: `O cara joga de terno e gravata! Futebol respira com ${secondWord} 🎩` },
      { text: "Prime do homem tá de volta kkkkk joga fácil demais" },
      { text: "Esse time aí ficou apelão demais com essa tática!" },
      { text: "Simplesmente genial, merece ir direto pro topo dos recomendados! ⚡" }
    ];
  } else if (normalized.includes("comida") || normalized.includes("culinaria") || normalized.includes("receita") || cap.toLowerCase().includes("comida") || cap.toLowerCase().includes("receita")) {
    categoryPool = [
      { text: `Passando mal de vontade kkk minha boca virou uma cachoeira com ${mainWord} 🤤` },
      { text: `Que apresentação giga de ${secondWord}! Um crime ver isso de madrugada` },
      { text: "Passa a receita completa ou vou ter que invadir sua cozinha kkkk" },
      { text: "Nossa, isso quebra qualquer dieta com estilo absoluto! Amei ✨" },
      { text: "Uma obra de arte culinária, o mestre supremo da comida!" }
    ];
  } else if (normalized.includes("gaming") || normalized.includes("jogos") || normalized.includes("tech") || cap.toLowerCase().includes("jogo") || cap.toLowerCase().includes("tech")) {
    categoryPool = [
      { text: `Setup ultra giga chad dos deuses! Quanto custou esse foco em ${mainWord}? 😮🔥` },
      { text: `Esse review de ${secondWord} salvou meu bolso! Didático demais` },
      { text: "Chama na gameplay de cria, jogou o fino do fino!" },
      { text: "Roda Minecraft e Cyberpunk ao mesmo tempo a 2000 fps? kkkk" }
    ];
  }

  // Combine templates with category comments
  const combined = [...customTemplates.map(t => ({ text: t }))];
  categoryPool.forEach(item => {
    combined.push(item);
  });

  const result: Array<{ username: string; text: string; likes: number }> = [];
  const selectedNames = [...names].sort(() => Math.random() - 0.5);
  const selectedComments = [...combined].sort(() => Math.random() - 0.5);

  const total = Math.min(selectedNames.length, selectedComments.length, 12);
  for (let i = 0; i < total; i++) {
    result.push({
      username: selectedNames[i],
      text: selectedComments[i].text,
      likes: Math.floor(Math.random() * 450) + 15
    });
  }

  return result;
}

startServer();
