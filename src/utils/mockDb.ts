import { Profile, Post, Comment, Notification, TrendingTopic, GrowthStats } from "../types";

// Default preset categories
export const CATEGORIES = [
  { id: "futebol", name: "Futebol & Neymar", icon: "⚽", placeholder: "Contratações, jogadas lendárias, Menino Ney" },
  { id: "paisagem", name: "Viagem & Paisagem", icon: "🏔️", placeholder: "Destinos paradisíacos, vlogs curtos de viagem, natureza" },
  { id: "culinaria", name: "Culinária & Comida", icon: "🍕", placeholder: "Receitas rápidas, provando comidas absurdas, doces" },
  { id: "gaming", name: "Games & Setup", icon: "🎮", placeholder: "Clipes de gameplay, setup gamer dos sonhos" },
  { id: "estilo", name: "Estilo & Moda", icon: "✨", placeholder: "Look do dia, transições de estilo, acessórios" },
  { id: "geral", name: "Estilo de Vida & Humor", icon: "🤩", placeholder: "Meme, dia a dia de influenciador, desabafos" }
];

const DEFAULT_TRENDS_POOL: TrendingTopic[] = [
  { tag: "#VemMeninoNey", volume: "1.2M posts", category: "futebol", growthRate: 310 },
  { tag: "#VibeDeViagem", volume: "840K posts", category: "paisagem", growthRate: 155 },
  { tag: "#FomeDeMadrugada", volume: "650K posts", category: "culinaria", growthRate: 280 },
  { tag: "#SetupGamer", volume: "920K posts", category: "gaming", growthRate: 410 },
  { tag: "#LookFino", volume: "510K posts", category: "estilo", growthRate: 120 },
  { tag: "#VidaDeFamoso", volume: "2.1M posts", category: "geral", growthRate: 640 },
  { tag: "#AbsolutelyCinema", volume: "1.4M posts", category: "geral", growthRate: 450 },
  { tag: "#Intankavel", volume: "890K posts", category: "geral", growthRate: 195 },
  { tag: "#CalmaCalabreso", volume: "1.1M posts", category: "geral", growthRate: 530 },
  { tag: "#PrimeDoNeymar", volume: "1.8M posts", category: "futebol", growthRate: 820 },
  { tag: "#ReceitaFacil", volume: "470K posts", category: "culinaria", growthRate: 140 },
  { tag: "#SetupDosDeuses", volume: "320K posts", category: "gaming", growthRate: 215 },
  { tag: "#LookDoDia", volume: "910K posts", category: "estilo", growthRate: 290 },
  { tag: "#ViajarFazBem", volume: "730K posts", category: "paisagem", growthRate: 165 },
  { tag: "#PrimeiraVezNoReels", volume: "610K posts", category: "geral", growthRate: 110 }
];

export function getDynamicTrends(): TrendingTopic[] {
  if (typeof window === "undefined") return DEFAULT_TRENDS_POOL;
  const stored = localStorage.getItem("fame_sim_dynamic_trends");
  let trends = DEFAULT_TRENDS_POOL;
  if (stored) {
    try {
      trends = JSON.parse(stored);
    } catch (e) {
      trends = DEFAULT_TRENDS_POOL;
    }
  } else {
    localStorage.setItem("fame_sim_dynamic_trends", JSON.stringify(DEFAULT_TRENDS_POOL));
  }

  // To support "more changes", let's slightly fluctuate growthRate and volume
  // randomly with a timestamp throttle so it changes dynamically!
  const lastFluctuateTimestamp = localStorage.getItem("fame_sim_trends_last_fluctuate") || "0";
  const now = Date.now();
  if (now - parseInt(lastFluctuateTimestamp, 10) > 8000) { // Every 8 seconds!
    localStorage.setItem("fame_sim_trends_last_fluctuate", now.toString());
    
    trends = trends.map(t => {
      let newGrowth = t.growthRate + Math.floor(Math.random() * 30) - 13;
      if (newGrowth < 10) newGrowth = 10;
      
      let volumeVal = 500;
      let suffix = "K";
      if (t.volume.includes("M")) {
        volumeVal = parseFloat(t.volume.replace("M", ""));
        suffix = "M";
        volumeVal += (Math.random() * 0.1 - 0.05);
        if (volumeVal < 0.1) volumeVal = 0.1;
      } else {
        volumeVal = parseInt(t.volume.replace("K", ""), 10);
        volumeVal += Math.floor(Math.random() * 40) - 20;
        if (volumeVal < 10) volumeVal = 10;
      }
      
      const newVolume = suffix === "M" 
        ? `${volumeVal.toFixed(1)}M posts` 
        : `${Math.floor(volumeVal)}K posts`;

      return {
        ...t,
        growthRate: newGrowth,
        volume: newVolume
      };
    });
    
    trends.sort((a, b) => b.growthRate - a.growthRate);
    localStorage.setItem("fame_sim_dynamic_trends", JSON.stringify(trends));
  }

  // Synchronize legacy exported TRENDS block
  TRENDS.length = 0;
  TRENDS.push(...trends);

  return trends;
}

export function saveDynamicTrends(trends: TrendingTopic[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("fame_sim_dynamic_trends", JSON.stringify(trends));
  
  TRENDS.length = 0;
  TRENDS.push(...trends);
  
  window.dispatchEvent(new Event("fame_sim_db_sync"));
}

export const TRENDS: TrendingTopic[] = [...DEFAULT_TRENDS_POOL];

// Helper to generate a lovely random avatar displaying the initial letter with vibrant gradients
export function getRandomAvatar(username: string): string {
  const cleanName = (username || "C").trim().replace(/^@/, "");
  const letter = cleanName.charAt(0).toUpperCase() || "C";
  
  // Custom styled premium gradients
  const colors = [
    { bgStart: "#EC4899", bgEnd: "#8B5CF6", text: "#FFFFFF" }, // Pink to Violet
    { bgStart: "#3B82F6", bgEnd: "#1D4ED8", text: "#FFFFFF" }, // Royal Blue
    { bgStart: "#10B981", bgEnd: "#047857", text: "#FFFFFF" }, // Emerald Green
    { bgStart: "#F59E0B", bgEnd: "#D97706", text: "#FFFFFF" }, // Amber
    { bgStart: "#EF4444", bgEnd: "#B91C1C", text: "#FFFFFF" }, // Red
    { bgStart: "#8B5CF6", bgEnd: "#6D28D9", text: "#FFFFFF" }, // Violet
    { bgStart: "#06B6D4", bgEnd: "#0891B2", text: "#FFFFFF" }, // Cyan
    { bgStart: "#F43F5E", bgEnd: "#BE123C", text: "#FFFFFF" }, // Rose
    { bgStart: "#10B981", bgEnd: "#059669", text: "#FFFFFF" }  // Green
  ];
  
  // Calculate stable hash to always return the same gradient for a user
  let hash = 0;
  for (let i = 0; i < cleanName.length; i++) {
    hash += cleanName.charCodeAt(i);
  }
  const pair = colors[hash % colors.length];
  
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
    <defs>
      <linearGradient id="grad-${hash}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${pair.bgStart}" />
        <stop offset="100%" stop-color="${pair.bgEnd}" />
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="50" fill="url(#grad-${hash})" />
    <text x="50" y="50" font-family="system-ui, -apple-system, sans-serif" font-size="46" font-weight="900" fill="${pair.text}" text-anchor="middle" dominant-baseline="central" style="alignment-baseline: middle; text-anchor: middle;">${letter}</text>
  </svg>`.trim().replace(/[\r\n\t]/g, " ").replace(/\s+/g, " ");

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Generate realistic Unsplash content photos
export function getCategoryPhoto(category: string, seedId: string): string {
  const images: Record<string, string[]> = {
    futebol: [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=800"
    ],
    paisagem: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=800"
    ],
    culinaria: [
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&q=80&w=800"
    ],
    gaming: [
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1603481588273-2f908a9a7a1b?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&q=80&w=800"
    ],
    estilo: [
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1496345875659-11f7dd282d1d?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800"
    ],
    geral: [
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&q=80&w=800"
    ]
  };

  const pool = images[category] || images.geral;
  const hash = seedId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return pool[hash % pool.length];
}

const STORAGE_KEYS = {
  PROFILES: "fame_sim_profiles",
  POSTS: "fame_sim_posts",
  COMMENTS: "fame_sim_comments",
  NOTIFICATIONS: "fame_sim_notifications",
  FOLLOWS: "fame_sim_follows", 
  ACTIVE_PROFILE_ID: "fame_sim_active_profile_id"
};

// Start background syncing loop with our Express endpoint for true real-time multiplayer!
let isSyncing = false;

export async function syncWithServer() {
  if (typeof window === "undefined" || isSyncing) return;
  isSyncing = true;
  try {
    const res = await fetch("/api/multidb");
    if (res.ok) {
      const data = await res.json();
      
      // Safety Backup BEFORE updating local storage to preserve accounts across container refreshes
      const localProfilesRaw = localStorage.getItem(STORAGE_KEYS.PROFILES);
      let localProfiles: Profile[] = [];
      try {
        if (localProfilesRaw) localProfiles = JSON.parse(localProfilesRaw);
      } catch (e) {}

      // Keep user profiles safe and merge to prevent accidental empty state override!
      if (data.profiles && Array.isArray(data.profiles)) {
        const serverProfiles: Profile[] = data.profiles;
        const mergedProfiles = [...serverProfiles];
        
        let needsBackupSave = false;
        // Restore local real user profiles that aren't on server yet
        const ownedIds = getOwnedProfileIds();
        localProfiles.forEach(localP => {
          if (localP && localP.id && ownedIds.includes(localP.id)) {
            const existsOnServer = serverProfiles.some(sp => sp.id === localP.id);
            if (!existsOnServer) {
              mergedProfiles.push(localP);
              needsBackupSave = true;
              
              // Proactively push the local profile to the server so it's persist-saved!
              fetch("/api/multidb/profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(localP)
              }).catch(e => console.error("Proactive backup profile upload failed:", e));
            }
          }
        });
        
        localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(mergedProfiles));
        
        // Save to resilient offline redundancy key as well
        localStorage.setItem("fame_sim_offline_backup_profiles_v1", JSON.stringify(mergedProfiles));
        const activeProfileId = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
        if (activeProfileId) {
          localStorage.setItem("fame_sim_offline_backup_active_id", activeProfileId);
        }
      }
      
      // Keep user custom posts safe by merging
      if (data.posts && Array.isArray(data.posts)) {
        const localPostsRaw = localStorage.getItem(STORAGE_KEYS.POSTS) || "[]";
        let localPosts: Post[] = [];
        try { localPosts = JSON.parse(localPostsRaw); } catch (e) {}
        
        const serverPosts: Post[] = data.posts;
        const mergedPosts = [...serverPosts];
        
        const ownedIds = getOwnedProfileIds();
        localPosts.forEach(lp => {
          if (lp && lp.id && lp.profileId && ownedIds.includes(lp.profileId)) {
            if (!serverPosts.some(sp => sp.id === lp.id)) {
              mergedPosts.push(lp);
              // Push post back to server!
              fetch("/api/multidb/post", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(lp)
              }).catch(err => console.error("Post rescue sync failed:", err));
            }
          }
        });

        localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(mergedPosts));
      }

      if (data.comments) localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(data.comments));
      if (data.follows) localStorage.setItem(STORAGE_KEYS.FOLLOWS, JSON.stringify(data.follows));
      if (data.notifications) localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(data.notifications));
      if (data.shopListings) localStorage.setItem("fame_sim_global_custom_listings", JSON.stringify(data.shopListings));

      // Dispatch global database sync trigger
      window.dispatchEvent(new Event("fame_sim_db_sync"));
    }
  } catch (e) {
    console.error("Multiplayer Sync failed:", e);
  } finally {
    isSyncing = false;
  }
}

// Start periodic syncing every 3.5 seconds
if (typeof window !== "undefined") {
  syncWithServer();
  setInterval(() => {
    syncWithServer();
  }, 3500);
}

// Database Initializer (starts clean with pre-created posts/comments, no predetermined user active profile)
export function initializeDb() {
  if (typeof window === "undefined") return;

  const CURRENT_DB_RESET_VERSION = "v6";
  if (localStorage.getItem("fame_sim_db_version_reset") !== CURRENT_DB_RESET_VERSION) {
    localStorage.removeItem(STORAGE_KEYS.PROFILES);
    localStorage.removeItem(STORAGE_KEYS.POSTS);
    localStorage.removeItem(STORAGE_KEYS.COMMENTS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.FOLLOWS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
    localStorage.removeItem("fame_sim_guest_mode");
    localStorage.removeItem("fame_sim_owned_profile_ids");
    localStorage.removeItem("fame_sim_offline_backup_profiles_v1");
    localStorage.removeItem("fame_sim_offline_backup_active_id");
    localStorage.setItem("fame_sim_db_version_reset", CURRENT_DB_RESET_VERSION);
    localStorage.setItem("fame_sim_guest_mode", "true");
  }

  // Let local storage populate first, but look at backup key before initializing empty!
  if (!localStorage.getItem(STORAGE_KEYS.PROFILES)) {
    const backupProfiles = localStorage.getItem("fame_sim_offline_backup_profiles_v1");
    if (backupProfiles) {
      try {
        const parsedBackup = JSON.parse(backupProfiles);
        if (Array.isArray(parsedBackup) && parsedBackup.length > 0) {
          localStorage.setItem(STORAGE_KEYS.PROFILES, backupProfiles);
          const activeBackupId = localStorage.getItem("fame_sim_offline_backup_active_id") || parsedBackup[0].id;
          localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, activeBackupId);
          
          parsedBackup.forEach(p => {
            fetch("/api/multidb/profile", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(p)
            }).catch(e => console.error("Emergency profile restoration failed:", e));
          });
          
          window.dispatchEvent(new Event("fame_sim_db_sync"));
          return;
        }
      } catch (err) {}
    }

    // No backup exists: start clean as guest user!
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify([]));
    localStorage.setItem("fame_sim_guest_mode", "true");
  }

  // Migrate old generic profiles from previous sessions to a unique profile to avoid sharing the same PC identity on mobile
  let currentProfiles: any[] = [];
  try {
    currentProfiles = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILES) || "[]");
  } catch (e) {
    currentProfiles = [];
  }
  
  let needsMigration = false;
  if (Array.isArray(currentProfiles)) {
    currentProfiles = currentProfiles.map((p: any) => {
      if (p && (p.id === "user_default_main" || p.username === "meu_perfil")) {
        needsMigration = true;
        const suffix = Math.floor(Math.random() * 900 + 100);
        const newUsername = `influenciador_${suffix}`;
        const startingFollower = Math.floor(Math.random() * (1000000 - 100000 + 1)) + 100000;
        const randomId = "user_" + Date.now() + "_" + Math.floor(Math.random() * 1000000);
        
        return {
          ...p,
          id: randomId,
          username: newUsername,
          fullName: `Influenciador ${suffix}`,
          followers: startingFollower,
          verified: startingFollower >= 10000000,
          avatar: getRandomAvatar(newUsername),
          isRealUser: true,
          growthHistory: [
            { date: "Início", followers: startingFollower, views: p.totalViews || 0, likes: p.totalLikes || 0 }
          ]
        };
      }
      return p;
    });
  }

  if (needsMigration && currentProfiles.length > 0) {
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(currentProfiles));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, currentProfiles[0].id);
    localStorage.setItem("fame_sim_owned_profile_ids", JSON.stringify([currentProfiles[0].id]));
    
    // Send to server
    fetch("/api/multidb/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(currentProfiles[0])
    }).catch(err => console.error(err));
  }

  if (!localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID)) {
    const isGuest = localStorage.getItem("fame_sim_guest_mode") === "true";
    if (!isGuest) {
      let profiles: any[] = [];
      try {
        profiles = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILES) || "[]");
      } catch (e) {}
      if (profiles.length > 0) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, profiles[0].id);
      }
    }
  }

  if (!localStorage.getItem("fame_sim_owned_profile_ids")) {
    let existing: Profile[] = [];
    try {
      existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILES) || "[]") as Profile[];
    } catch (e) {}
    const nonPresetsOwned = existing.filter(p => p && p.id && !p.id.startsWith("user_preset_")).map(p => p.id);
    if (nonPresetsOwned.length > 0) {
      localStorage.setItem("fame_sim_owned_profile_ids", JSON.stringify(nonPresetsOwned));
    }
  }

  if (!localStorage.getItem(STORAGE_KEYS.POSTS)) {
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.COMMENTS)) {
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.FOLLOWS)) {
    localStorage.setItem(STORAGE_KEYS.FOLLOWS, JSON.stringify({}));
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([]));
  }
}

// Database Read / Writes
export function getOwnedProfileIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const list = JSON.parse(localStorage.getItem("fame_sim_owned_profile_ids") || "[]");
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

export function addOwnedProfileId(id: string) {
  if (typeof window === "undefined") return;
  const list = getOwnedProfileIds();
  if (!list.includes(id)) {
    list.push(id);
    localStorage.setItem("fame_sim_owned_profile_ids", JSON.stringify(list));
  }
}

export function getOwnedProfiles(): Profile[] {
  const profiles = getProfiles();
  const ownedIds = getOwnedProfileIds();
  return profiles.filter(p => p && p.id && ownedIds.includes(p.id));
}

export function getProfiles(): Profile[] {
  initializeDb();
  let profiles: Profile[] = [];
  try {
    profiles = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILES) || "[]") as Profile[];
  } catch (e) {
    profiles = [];
  }
  
  // Immediately cleanse charlie_fc/user_charlie_football_club to satisfy removal requirement
  const hasCharlie = profiles.some(p => p && (p.id === "user_charlie_football_club" || p.username === "charlie_fc"));
  if (hasCharlie) {
    profiles = profiles.filter(p => p && p.id !== "user_charlie_football_club" && p.username !== "charlie_fc");
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
    try {
      const owned = JSON.parse(localStorage.getItem("fame_sim_owned_profile_ids") || "[]");
      if (Array.isArray(owned)) {
        localStorage.setItem("fame_sim_owned_profile_ids", JSON.stringify(owned.filter(id => id !== "user_charlie_football_club")));
      }
    } catch (err) {}
    const active = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
    if (active === "user_charlie_football_club") {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
      localStorage.setItem("fame_sim_guest_mode", "true");
    }
  }

  return (profiles || []).filter(p => p && p.id && !p.id.startsWith("user_preset_") && p.id !== "user_charlie_football_club" && p.username !== "charlie_fc");
}

export function saveProfiles(profiles: Profile[]) {
  localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
}

export function getActiveProfileId(): string | null {
  initializeDb();
  return localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
}

export function setActiveProfileId(id: string) {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, id);
  window.dispatchEvent(new Event("fame_sim_db_sync"));
}

export function getActiveProfile(): Profile | null {
  const profiles = getProfiles();
  const id = getActiveProfileId();
  if (!id) return null;
  return profiles.find(p => p.id === id) || null;
}

// Create a brand-new custom user profile from scratch with random followers between 100,000 and 1,000,000 (100k to 1M)
export function createNewProfile(
  username: string, 
  fullName: string, 
  bio: string, 
  customAvatar?: string,
  password?: string,
  realName?: string
): Profile {
  const ownedList = getOwnedProfileIds();
  if (ownedList.length >= 3) {
    throw new Error("Limite máximo de contas atingido.");
  }

  const profiles = getProfiles();
  const rawUsername = username.replaceAll("@", "").toLowerCase().trim();
  
  const startingFollowers = Math.floor(Math.random() * (1000000 - 100000 + 1)) + 100000; // Between 100,000 and 1,000,000 (100k to 1M)
  
  const newProf: Profile = {
    id: "user_" + Date.now() + "_" + Math.floor(Math.random() * 100000),
    username: rawUsername,
    fullName: fullName.trim() || username,
    bio: bio.trim() || `Olá, este é meu espaço oficial! ✨📽️`,
    avatar: customAvatar || getRandomAvatar(rawUsername),
    banner: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800",
    followers: startingFollowers,
    following: 0,
    postsCount: 0,
    verified: startingFollowers >= 10000000,
    totalLikes: 0,
    totalViews: 0,
    isRealUser: true,
    createdAt: new Date().toISOString(),
    password: password || "",
    realName: realName || fullName,
    balance: 15000,
    growthHistory: [
      { date: "Início", followers: startingFollowers, views: 0, likes: 0 }
    ]
  };

  profiles.push(newProf);
  saveProfiles(profiles);
  setActiveProfileId(newProf.id);
  addOwnedProfileId(newProf.id);

  // Sync to database
  fetch("/api/multidb/profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newProf)
  }).then(() => syncWithServer()).catch(err => console.error(err));

  return newProf;
}

export function loginToProfile(username: string, passwordString: string): { success: boolean; message: string; profile?: Profile } {
  const profiles = getProfiles();
  const cleanUsername = username.replace("@", "").trim().toLowerCase();
  
  // Find accounts matching username, real name, email-like fields or loose matches
  let found = profiles.find(p => p.username === cleanUsername);
  
  if (!found) {
    // Smart loose mappings for Oakly/ockl based on developer email or ockl
    if (
      cleanUsername === "ockl" || 
      cleanUsername === "oakly" || 
      cleanUsername === "oakley" || 
      cleanUsername === "o" ||
      cleanUsername === "charliegamesoficial@gmail.com" || 
      cleanUsername === "charliegamesoficial" || 
      cleanUsername === "charlie"
    ) {
      found = profiles.find(p => p.username === "ockl");
    }
  }
  
  if (!found) {
    found = profiles.find(p => 
      (p.realName && p.realName.toLowerCase().trim() === cleanUsername) ||
      (p.fullName && p.fullName.toLowerCase().trim() === cleanUsername) ||
      (cleanUsername.includes("charlie") && p.password === "Charlie1503")
    );
  }
  
  if (!found) {
    return { success: false, message: "Nome de usuário ou login não encontrado." };
  }
  
  const matchesPassword = found.password && (
    found.password === passwordString || 
    found.password.toLowerCase() === passwordString.toLowerCase() ||
    found.password.replace(/\s+/g, "") === passwordString.replace(/\s+/g, "")
  );
  
  if (found.password && !matchesPassword) {
    return { success: false, message: "Senha incorreta para esta conta." };
  }
  
  // Set as active profile and add to owned profiles list
  setActiveProfileId(found.id);
  addOwnedProfileId(found.id);
  return { success: true, message: "Login realizado com sucesso!", profile: found };
}

// Edit Profile function including Name, Bio, Cover Banner and Avatar URL parameters
export async function updateProfileDetails(profileId: string, fullName: string, bio: string, avatar?: string, banner?: string) {
  try {
    const res = await fetch("/api/multidb/profile/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, fullName, bio, avatar, banner })
    });
    if (res.ok) {
      await syncWithServer();
    } else {
      // Local fallback in case server fails
      const profiles = getProfiles();
      const idx = profiles.findIndex(p => p.id === profileId);
      if (idx !== -1) {
        profiles[idx].fullName = fullName;
        profiles[idx].bio = bio;
        if (avatar) profiles[idx].avatar = avatar;
        if (banner) profiles[idx].banner = banner;
        saveProfiles(profiles);
        window.dispatchEvent(new Event("fame_sim_db_sync"));
      }
    }
  } catch (e) {
    console.error(e);
  }
}

export function updateProfileBalance(profileId: string, newBalance: number) {
  try {
    const profiles = getProfiles();
    const idx = profiles.findIndex(p => p.id === profileId);
    if (idx !== -1) {
      profiles[idx].balance = newBalance;
      saveProfiles(profiles);
      
      // Sync complete profile with updated balance to server so other users and periodic sync keep it.
      fetch("/api/multidb/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profiles[idx])
      }).then(() => syncWithServer()).catch(err => console.error(err));

      window.dispatchEvent(new Event("fame_sim_db_sync"));
    }
  } catch (e) {
    console.error("Failed to update profile balance:", e);
  }
}

// Delete Profile helper - fully robust
export function deleteProfile(id: string) {
  const profiles = getProfiles().filter(p => p.id !== id);
  saveProfiles(profiles);

  try {
    const owned = getOwnedProfileIds().filter(oid => oid !== id);
    localStorage.setItem("fame_sim_owned_profile_ids", JSON.stringify(owned));
  } catch (e) {}

  // Delete posts associated with this profile
  try {
    const posts = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS) || "[]") as Post[];
    const remainingPosts = posts.filter(p => p.profileId !== id);
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(remainingPosts));
  } catch (e) {}

  // Call API to delete
  fetch(`/api/multidb/profile/${id}`, { method: "DELETE" })
    .then(() => syncWithServer())
    .catch(err => console.error(err));
  
  // ALWAYS force guest mode when deleting any account, so you never land on a friend's account!
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
  localStorage.setItem("fame_sim_guest_mode", "true");
  
  window.dispatchEvent(new Event("fame_sim_db_sync"));
}

// Delete all accounts at once, clear everything, and make the user a guest!
export function deleteAllAccounts() {
  const ownedIds = getOwnedProfileIds();
  
  // 1. Delete all owned profiles via API
  for (const id of ownedIds) {
    fetch(`/api/multidb/profile/${id}`, { method: "DELETE" }).catch(err => console.error(err));
  }

  // 2. Filter from local profiles
  const profiles = getProfiles().filter(p => !ownedIds.includes(p.id));
  saveProfiles(profiles);

  // 3. Delete posts associated with any of these owned profiles
  try {
    const posts = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS) || "[]") as Post[];
    const remainingPosts = posts.filter(p => !ownedIds.includes(p.profileId));
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(remainingPosts));
  } catch (e) {}

  // 4. Reset owned list
  localStorage.setItem("fame_sim_owned_profile_ids", JSON.stringify([]));

  // 5. Force guest mode state
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
  localStorage.setItem("fame_sim_guest_mode", "true");

  // 6. Complete synchronizing and notify UI
  syncWithServer().then(() => {
    window.dispatchEvent(new Event("fame_sim_db_sync"));
  }).catch(() => {
    window.dispatchEvent(new Event("fame_sim_db_sync"));
  });
}

export function getPosts(): Post[] {
  initializeDb();
  const posts = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS) || "[]") as Post[];
  return posts.filter(p => p && p.id && !p.id.startsWith("post_preset_") && p.profileId && !p.profileId.startsWith("user_preset_") && p.profileId !== "user_charlie_football_club" && p.authorUsername !== "charlie_fc" && p.id !== "post_charlie_football_viral_18m");
}

export function savePosts(posts: Post[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
  } catch (e) {
    console.warn("Storage Quota Exceeded! Pruning custom posts with heavy imagery and retrying...", e);
    try {
      // Keep only latest 12 custom user posts to prevent crash
      const userPosts = posts.filter(p => p.profileId && p.profileId.startsWith("user_"));
      const presetPosts = posts.filter(p => !p.profileId || !p.profileId.startsWith("user_"));
      const combined = [...userPosts.slice(0, 12), ...presetPosts];
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(combined));
    } catch (err) {
      // Direct emergency fallback: remove huge base64 fields
      const pruned = posts.map(p => {
        if (p.imageUrl && p.imageUrl.startsWith("data:image")) {
          return { ...p, imageUrl: "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&q=80&w=800" };
        }
        return p;
      });
      try {
        localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(pruned));
      } catch (lastErr) {}
    }
  }
}

export function getComments(postId: string): Comment[] {
  initializeDb();
  const comments: Comment[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || "[]");
  // Sort comments newest first so player/new comments appear at the very top!
  return comments
    .filter(c => c.postId === postId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function addComment(comment: Comment) {
  try {
    const comments: Comment[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || "[]");
    comments.unshift(comment); // Unshift newly added comment so it appears at top
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
  } catch (e) {
    console.warn("Pruning comments cache to free space...", e);
    try {
      const comments: Comment[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || "[]");
      localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments.slice(-120)));
    } catch (err) {}
  }

  // Sync comment to server
  fetch("/api/multidb/comment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(comment)
  }).then(() => syncWithServer()).catch(err => console.error(err));

  // Increment comments count on post locally
  const posts = getPosts();
  const idx = posts.findIndex(p => p.id === comment.postId);
  if (idx !== -1) {
    posts[idx].commentsCount += 1;
    savePosts(posts);
  }
  
  window.dispatchEvent(new Event("fame_sim_db_sync"));
}

export function addCommentReply(commentId: string, reply: Comment) {
  const comments: Comment[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || "[]") as Comment[];
  const parentIdx = comments.findIndex(c => c.id === commentId);
  if (parentIdx !== -1) {
    if (!comments[parentIdx].replies) {
      comments[parentIdx].replies = [];
    }
    comments[parentIdx].replies!.push(reply);

    try {
      localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
    } catch (e) {
      console.warn("Pruning comments to save replies...", e);
      try {
        const pruned = comments.filter(c => c.id !== commentId || c.replies);
        localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(pruned.slice(-100)));
      } catch (err) {}
    }

    // Sync replies update to server
    fetch("/api/multidb/comment/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commentId, replies: comments[parentIdx].replies })
    }).then(() => syncWithServer()).catch(err => console.error(err));

    // Increment comments count on post
    const posts = getPosts();
    const idx = posts.findIndex(p => p.id === reply.postId);
    if (idx !== -1) {
      posts[idx].commentsCount += 1;
      savePosts(posts);
    }

    window.dispatchEvent(new Event("fame_sim_db_sync"));
  }
}

export function updateComment(commentId: string, newText: string) {
  const comments: Comment[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || "[]") as Comment[];
  const idx = comments.findIndex(c => c.id === commentId);
  if (idx !== -1) {
    comments[idx].text = newText;
    try {
      localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
    } catch (e) {}
    
    // Sync update to server
    fetch("/api/multidb/comment/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commentId, text: newText })
    }).then(() => syncWithServer()).catch(err => console.error(err));
    
    window.dispatchEvent(new Event("fame_sim_db_sync"));
  }
}

// Follow/unfollow mechanism
export function getFollows(): Record<string, boolean> {
  initializeDb();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.FOLLOWS) || "{}");
}

export function saveFollows(follows: Record<string, boolean>) {
  localStorage.setItem(STORAGE_KEYS.FOLLOWS, JSON.stringify(follows));
}

export function isFollowing(followerId: string, followedId: string): boolean {
  const key = `${followerId}->${followedId}`;
  return !!getFollows()[key];
}

export function toggleFollow(followerId: string, followedId: string): boolean {
  const follows = getFollows();
  const key = `${followerId}->${followedId}`;
  const currentlyFollowing = !!follows[key];
  
  if (currentlyFollowing) {
    delete follows[key];
  } else {
    follows[key] = true;
  }
  saveFollows(follows);

  // Sync to backend
  fetch("/api/multidb/follow", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ followerId, followedId, isFollowing: !currentlyFollowing })
  }).then(() => syncWithServer()).catch(e => console.error(e));

  // Update follow counts in profiles locally
  const profiles = getProfiles();
  const followerIdx = profiles.findIndex(p => p.id === followerId);
  const followedIdx = profiles.findIndex(p => p.id === followedId);

  const change = currentlyFollowing ? -1 : 1;

  if (followerIdx !== -1) {
    profiles[followerIdx].following = Math.max(0, profiles[followerIdx].following + change);
  }
  if (followedIdx !== -1) {
    profiles[followedIdx].followers = Math.max(0, profiles[followedIdx].followers + change);
  }
  saveProfiles(profiles);

  // Trigger check and verification badge calculations
  if (followedIdx !== -1) {
    checkProfileVerification(profiles[followedIdx].id);
  }
  if (followerIdx !== -1) {
    checkProfileVerification(profiles[followerIdx].id);
  }

  // If follow started, push notification!
  if (!currentlyFollowing) {
    const follower = profiles.find(p => p.id === followerId);
    if (follower && followedIdx !== -1 && profiles[followedIdx].isRealUser) {
      addNotification({
        id: "notif_" + Date.now(),
        type: "follow",
        username: follower.username,
        avatar: follower.avatar,
        text: `começou a seguir você.`,
        time: "Agora",
        read: false
      });
    }
  }

  window.dispatchEvent(new Event("fame_sim_db_sync"));
  return !currentlyFollowing;
}

// Get notification list
export function getNotifications(): Notification[] {
  initializeDb();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || "[]");
}

export function addNotification(notification: Notification) {
  // Post alert to server
  fetch("/api/multidb/notification", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(notification)
  }).then(() => syncWithServer()).catch(err => console.error(err));

  const notifications = getNotifications();
  notifications.unshift(notification);
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications.slice(0, 100)));
  
  window.dispatchEvent(new Event("fame_sim_db_sync"));
}

export function markNotificationsAsRead() {
  fetch("/api/multidb/notifications/read", { method: "POST" })
    .then(() => syncWithServer())
    .catch(err => console.error(err));

  const notifications = getNotifications();
  const updated = notifications.map(n => ({ ...n, read: true }));
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(updated));
  
  window.dispatchEvent(new Event("fame_sim_db_sync"));
}

// Like/Unlike post action
export function toggleLikePost(postId: string, activeProfileId: string): { liked: boolean; lCount: number } {
  const posts = getPosts();
  const idx = posts.findIndex(p => p.id === postId);
  if (idx === -1) return { liked: false, lCount: 0 };

  const post = posts[idx];
  const originallyLiked = post.likedByActiveProfile;
  const change = originallyLiked ? -1 : 1;
  
  post.likedByActiveProfile = !originallyLiked;
  post.likes = Math.max(0, post.likes + change);
  savePosts(posts);

  // Sync like to server
  fetch("/api/multidb/like", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, liked: !originallyLiked })
  }).then(() => syncWithServer()).catch(err => console.error(err));

  // If newly liked and post belongs to active user, create visual notification
  if (!originallyLiked) {
    const profiles = getProfiles();
    const activeProf = profiles.find(p => p.id === activeProfileId);
    const postOwner = profiles.find(p => p.id === post.profileId);
    
    if (activeProf && postOwner && postOwner.isRealUser && activeProf.id !== postOwner.id) {
       addNotification({
         id: "notif_like_" + Date.now(),
         type: "like",
         username: activeProf.username,
         avatar: activeProf.avatar,
         text: `curtiu sua publicação de ${post.category}.`,
         time: "Agora",
         postId: post.id,
         read: false
       });
    }
  }

  // Recalculate verification badge if needed
  checkProfileVerification(activeProfileId);

  window.dispatchEvent(new Event("fame_sim_db_sync"));
  return { liked: !originallyLiked, lCount: post.likes };
}

// FAME GROWTH & NEW POST LOGIC (Automatic followers growth simulation)
export function createNewPost(
  profileId: string, 
  caption: string, 
  category: string, 
  customImageUrl?: string,
  viralCheckOption: "normal" | "viral" | "super-viral" = "normal",
  isTextOnly: boolean = false,
  music?: string
): { post: Post; followersGained: number; isExpode: boolean } {
  
  const profiles = getProfiles();
  const profileIdx = profiles.findIndex(p => p.id === profileId);
  if (profileIdx === -1) throw new Error("Profile not found");
  
  const profile = profiles[profileIdx];
  const postId = "post_user_" + Date.now();
  const finalImage = isTextOnly ? "" : (customImageUrl || "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&q=80&w=800");

  // Random roll to determine the viral success tier based on realistic algorithm elements:
  const roll = Math.random() * 100;
  let views = 0;
  let finalLikes = 0;
  let commentsCount = 0;
  let followersGained = 0;
  let algorithmTextSnippet = "";
  let isExpode = false;

  // 1. Post frequency cooldown penalty
  let frequencyMultiplier = 1.0;
  let viralChance = 10; // 10% base chance of virality
  const lastPostStr = localStorage.getItem(`fame_sim_last_post_time_${profileId}`);
  if (lastPostStr) {
    const elapsedMs = Date.now() - parseInt(lastPostStr, 10);
    if (elapsedMs < 15000) {
      frequencyMultiplier = 0.5; // -50% views for rapid posting
      viralChance = 1;
      algorithmTextSnippet = "⚠️ REGULAMENTO DE FLUXO INFINITO: Você postou muito seguido sem tempo de retenção! O algoritmo cortou 50% do alcance.";
    } else if (elapsedMs < 60000) {
      frequencyMultiplier = 0.75; // -25% views
      viralChance = 4;
      algorithmTextSnippet = "⚠️ ENTREGABILIDADE RETIDA: Menos de 1 minuto de intervalo. Publique com mais calma para melhor posicionamento.";
    } else {
      frequencyMultiplier = 1.2; // Consistency bonus!
      viralChance = 15;
    }
  }

  // 2. Trending music bonus
  let musicMultiplier = 1.0;
  if (music && !music.startsWith("Som Original")) {
    musicMultiplier = 1.3; // +30% views boost
    viralChance += 8;
  }

  // 3. Boosting accessories multiplier
  let boostFactor = 1.0;
  try {
    const ownedItemsStr = localStorage.getItem(`fame_sim_owned_items_${profile.id}`);
    if (ownedItemsStr) {
      const ownedItems = JSON.parse(ownedItemsStr);
      ownedItems.forEach((item: any) => {
        if (item.id === "ring_light") { boostFactor += 0.10; viralChance += 1; }
        if (item.id === "mic") { boostFactor += 0.20; viralChance += 2; }
        if (item.id === "led") { boostFactor += 0.30; viralChance += 3; }
        if (item.id === "smartphone") { boostFactor += 0.50; viralChance += 5; }
        if (item.id === "writer_ia") { boostFactor += 0.75; viralChance += 8; }
      });
    }
  } catch (e) {
    console.error(e);
  }

  // --- DYNAMIC HASHTAG & VIRAL ENGINE ---
  const hashtags: { original: string; lower: string }[] = [];
  const hashtagRegex = /#([a-zA-Z0-9áéíóúâêôãõç\-_]+)/g;
  let match;
  while ((match = hashtagRegex.exec(caption)) !== null) {
    hashtags.push({
      original: match[0],
      lower: match[0].toLowerCase()
    });
  }

  const currentDynamicTrends = getDynamicTrends();
  const matchedFamousTags = hashtags.filter(h => 
    currentDynamicTrends.some(trend => trend.tag.toLowerCase() === h.lower)
  );

  let hashtagViralBonus = 0;
  let hashtagBoostFactor = 1.0;
  if (matchedFamousTags.length > 0) {
    // 45% extra viral chance! Perfect for "it would go viral again"
    hashtagViralBonus = 45;
    hashtagBoostFactor = 1.6;
    algorithmTextSnippet = `🔥 ALGORITMO ACELERADO: O uso da hashtag famosa (${matchedFamousTags[0].original}) impulsionou seu Reels no feed de tendências!`;
  }

  viralChance += hashtagViralBonus;
  boostFactor *= hashtagBoostFactor;

  // Determine if this post viralizes
  const finalViralRoll = Math.random() * 100;
  const doesViralize = (viralCheckOption === "viral" || viralCheckOption === "super-viral") || (finalViralRoll < viralChance);

  // Baseline views based on followers count
  const followersBaseline = Math.floor(profile.followers * (0.03 + Math.random() * 0.05));

  if (doesViralize) {
    isExpode = true;

    // Make any used hashtags "famous" inside our dynamic trends
    if (hashtags.length > 0) {
      let updatedTrends = [...currentDynamicTrends];
      let trendsChanged = false;
      
      hashtags.forEach(h => {
        const idx = updatedTrends.findIndex(t => t.tag.toLowerCase() === h.lower);
        if (idx !== -1) {
          // Already famous, let's bump its stats
          updatedTrends[idx].growthRate = Math.min(999, updatedTrends[idx].growthRate + 150);
          
          let currentVol = 400;
          if (updatedTrends[idx].volume.includes("M")) {
            currentVol = parseFloat(updatedTrends[idx].volume.replace("M", "")) * 1000;
          } else {
            currentVol = parseFloat(updatedTrends[idx].volume.replace("K", ""));
          }
          const newVolK = currentVol + 300;
          updatedTrends[idx].volume = newVolK >= 1000 
            ? `${(newVolK / 1000).toFixed(1)}M posts` 
            : `${Math.floor(newVolK)}K posts`;
            
          trendsChanged = true;
        } else {
          // Brand new hashtag! "If I posted a video with a certain hashtag I just created, and that hashtag went viral, then that hashtag would become famous."
          const newTrend: TrendingTopic = {
            tag: h.original,
            volume: "500K posts",
            category: category || "geral",
            growthRate: Math.floor(Math.random() * 200) + 350
          };
          updatedTrends.unshift(newTrend);
          trendsChanged = true;
        }
      });
      
      if (trendsChanged) {
        if (updatedTrends.length > 22) {
          updatedTrends = updatedTrends.slice(0, 22);
        }
        saveDynamicTrends(updatedTrends);
      }
    }

    const isMega = (viralCheckOption === "super-viral") || (Math.random() < 0.22);
    if (isMega) {
      // Mega Viral: 10,000,000 to 25,000,000 views
      views = Math.floor(Math.random() * (25000000 - 10000000) + 10000000);
      algorithmTextSnippet = algorithmTextSnippet || "🚀 MEGA FILTRAGEM ALGORÍTMICA! Seu Reels disparou no Explorar e quebrou barreiras de entrega!";
    } else {
      // Standard Viral: 5,000,000 to 10,000,000 views
      views = Math.floor(Math.random() * (10000000 - 5000000) + 5000000);
      algorithmTextSnippet = algorithmTextSnippet || "📈 RECONHECIMENTO DE FEED: O algoritmo viralizou sua publicação, atraindo multidões de novos fãs!";
    }
    views += followersBaseline;

    finalLikes = Math.floor(views * (0.10 + Math.random() * 0.05)); // 10-15% likes
    commentsCount = Math.floor(views * (0.01 + Math.random() * 0.015)); // 1-2.5% comments
    followersGained = Math.floor(views * (0.02 + Math.random() * 0.03)); // 2-5% followers
  } else {
    // Normal video
    const normalRoll = Math.random() * 100;
    if (normalRoll < 45) {
      // Small niche: 1,000,000 to 1,500,000 views
      views = Math.floor(Math.random() * (1500000 - 1000000) + 1000000);
      algorithmTextSnippet = algorithmTextSnippet || "🎬 ALCANÇANDO SEGUIDORES: Entrega regular focada primariamente nos seus seguidores íntimos.";
    } else if (normalRoll < 88) {
      // Decent reach: 1,500,000 to 3,000,000 views
      views = Math.floor(Math.random() * (3000000 - 1500000) + 1500000);
      algorithmTextSnippet = algorithmTextSnippet || "✨ CONTEÚDO ENGAJADO: Retenção estável gerou engajamento constante nos nichos de recomendação.";
    } else {
      // Great feed push: 3,000,000 to 5,000,000 views
      views = Math.floor(Math.random() * (5000000 - 3000000) + 3000000);
      algorithmTextSnippet = algorithmTextSnippet || "🔥 SINALIZADO PELO FEEDS: Grande consistência inicial acelerou a entrega padrão para novos públicos.";
    }
    views += Math.min(followersBaseline, 60000);

    finalLikes = Math.floor(views * (0.05 + Math.random() * 0.07)); // 5-12% likes
    commentsCount = Math.floor(views * (0.005 + Math.random() * 0.01)); // 0.5-1.5% comments
    followersGained = Math.floor(views * (0.01 + Math.random() * 0.02)); // 1-2% followers
  }

  // Multiplier adjustments
  views = Math.floor(views * frequencyMultiplier * musicMultiplier * boostFactor);
  finalLikes = Math.floor(finalLikes * frequencyMultiplier * musicMultiplier * boostFactor);
  followersGained = Math.floor(followersGained * frequencyMultiplier * musicMultiplier * boostFactor);

  if (views < 1000000) views = Math.floor(1000000 + Math.random() * 150000);
  if (finalLikes < 1500) finalLikes = Math.floor(views * 0.08) || 1500;
  if (commentsCount <= 50) commentsCount = Math.floor(views * 0.003) || 50;
  if (followersGained < 0) followersGained = 0;

  // Monetization Formula: Creator Fund virtual cash update
  const creatorEarnings = Math.floor(views * 0.00015) + Math.floor(finalLikes * 0.001); 
  const currentBalance = profile.balance !== undefined ? profile.balance : 15000;
  profile.balance = currentBalance + creatorEarnings;

  // 1 BILLION limit Check for followers count
  const oldFollowers = profile.followers;
  profile.followers = Math.min(1000000000, profile.followers + followersGained);
  const actualFollowersGained = profile.followers - oldFollowers;

  profile.postsCount += 1;
  profile.totalLikes += finalLikes;
  profile.totalViews += views;

  // Record stats in transaction statement!
  addTransaction(profile.id, {
    type: "recompensa",
    title: "Monetização do Reels",
    amount: creatorEarnings,
    description: `Ganhos de monetização por +${views.toLocaleString("pt-BR")} views e +${finalLikes.toLocaleString("pt-BR")} curtidas.`
  });

  // Update growth history
  if (profile.growthHistory.length > 7) {
    profile.growthHistory.shift();
  }
  profile.growthHistory.push({
    date: `Post ${profile.postsCount}`,
    followers: profile.followers,
    views: profile.totalViews,
    likes: profile.totalLikes
  });

  saveProfiles(profiles);

  // Create post object
  const newPost: Post = {
    id: postId,
    profileId: profile.id,
    authorUsername: profile.username,
    authorFullName: profile.fullName,
    authorAvatar: profile.avatar,
    authorVerified: profile.verified,
    caption: caption,
    imageUrl: finalImage,
    isTextOnly: isTextOnly,
    category: category,
    likes: finalLikes,
    views: views,
    commentsCount: commentsCount,
    createdAt: new Date().toISOString(),
    isViral: isExpode,
    engagementRate: parseFloat(((finalLikes / Math.max(1, profile.followers)) * 100).toFixed(1)) || 14.5,
    music: music || undefined,
    reachDetails: {
      explore: isExpode ? Math.floor(Math.random() * 10 + 88) : Math.floor(Math.random() * 15 + 55),
      home: isExpode ? Math.floor(Math.random() * 5 + 3) : Math.floor(Math.random() * 15 + 25),
      shares: isExpode ? Math.floor(Math.random() * 4 + 5) : Math.floor(Math.random() * 6 + 2),
      hashtags: isExpode ? Math.floor(Math.random() * 2 + 3) : Math.floor(Math.random() * 10 + 5)
    },
    likedByActiveProfile: false
  };

  const allPosts = getPosts();
  allPosts.unshift(newPost);
  savePosts(allPosts);

  // Send to server
  const serverPayload = {
    ...newPost,
    _followersCount: profile.followers,
    _growthHistory: profile.growthHistory
  };

  fetch("/api/multidb/post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(serverPayload)
  }).then(() => {
    // Generate and insert AI/Fallback comments in the background so they are ready when they open comments!
    fetch("/api/gemini/generate-comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: category,
        caption: caption,
        authorName: profile.fullName,
        count: 12
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data && data.comments && data.comments.length > 0) {
        // Create comment structures
        const commentsArray: Comment[] = data.comments.map((c: any, index: number) => ({
          id: `comment_gen_${Date.now()}_${index}`,
          postId: postId,
          username: c.username,
          avatar: getRandomAvatar(c.username),
          text: c.text,
          likes: c.likes || 0,
          createdAt: new Date(Date.now() - (index * 60000)).toISOString()
        }));

        // Post them to local memory first
        const existingComments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || "[]") as Comment[];
        existingComments.push(...commentsArray);
        localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(existingComments));

        // Post each to server
        commentsArray.forEach(comment => {
          fetch("/api/multidb/comment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(comment)
          }).catch(err => console.error(err));
        });

        // Dispatch sync
        window.dispatchEvent(new Event("fame_sim_db_sync"));
      }
    })
    .catch(err => console.error("Error fetching preset comments:", err));

    syncWithServer();
  }).catch(err => console.error(err));

  // Push notifications
  if (profile.isRealUser) {
    addNotification({
      id: "notif_growth_" + Date.now(),
      type: isExpode ? "viral" : "follow",
      username: "algoritmo_ia",
      avatar: getRandomAvatar("algoritmo_ia"),
      text: `${algorithmTextSnippet} +${views.toLocaleString()} views e te rendeu +${followersGained.toLocaleString()} seguidores!`,
      time: "Agora",
      postId: postId,
      read: false
    });
  }

  // Recalculate verification badge eligibility automatically
  checkProfileVerification(profile.id);

  window.dispatchEvent(new Event("fame_sim_db_sync"));
  return { post: newPost, followersGained, isExpode };
}

// PERIODIC PROFILE GROWTH AND ENGAGEMENT SIMULATOR FOR DYNAMIC RANKINGS
// This updates non-user profiles to simulate active accounts growing in real-time, changing rankings periodically!
export function simulateOtherProfilesPeriodicGrowth(): Profile[] {
  let profiles = getProfiles();
  const activeId = getActiveProfileId();

  profiles = profiles.map(p => {
    if (p.id === activeId || p.isRealUser) {
      return p; // Keep user profile static until they make posts
    }

    // Small organic follower tick
    const baseGain = Math.floor(Math.random() * 80) + 15;
    const isMajorSurge = Math.random() < 0.08; // 8% chance of viral post commented by them
    const followersGain = isMajorSurge ? Math.floor(Math.random() * 4500) + 800 : baseGain;

    const previousFollowers = p.followers;
    const newFollowers = previousFollowers + followersGain;

    // Engagement score between 4% and 21%
    const currentEngagement = p.engagementRate || parseFloat((Math.random() * 12 + 5).toFixed(1));

    // Calculate simulated growth percentage
    const growthRate = parseFloat(((followersGain / previousFollowers) * 100 * 8).toFixed(2)) || parseFloat((Math.random() * 3 + 0.1).toFixed(1));

    const updatedProfile = {
      ...p,
      followers: newFollowers,
      totalLikes: p.totalLikes + Math.floor(followersGain * (currentEngagement / 100)),
      totalViews: p.totalViews + Math.floor(followersGain * (currentEngagement / 100) * 15),
      growthRate: isMajorSurge ? parseFloat((growthRate * 2.5).toFixed(1)) : parseFloat(growthRate.toFixed(1)),
      engagementRate: currentEngagement,
      isViral: isMajorSurge
    };

    // Auto-verify if they crossed the 500k followers mark during growth
    if (updatedProfile.followers >= 500000 && !updatedProfile.verified) {
      updatedProfile.verified = true;
    }

    return updatedProfile;
  });

  saveProfiles(profiles);
  return profiles;
}

// REAL-TIME AUTO VERIFICATION SYSTEM
// Handles instant verification update once profile reaches 10,000,000 followers as requested!
export function checkProfileVerification(profileId: string): { verified: boolean; newlyVerified: boolean } {
  const profiles = getProfiles();
  const idx = profiles.findIndex(p => p.id === profileId);
  if (idx === -1) return { verified: false, newlyVerified: false };

  const p = profiles[idx];
  
  // Criteria: 10M+ Followers as requested
  const isEligibleByFollowers = p.followers >= 10000000;

  let newlyVerified = false;

  if (isEligibleByFollowers && !p.verified) {
    p.verified = true;
    newlyVerified = true;

    // Set temporary flag to display congratulations alert in frontend
    (p as any).newlyVerified = true;

    // Safe trigger verification achievement in notifications center
    addNotification({
      id: "notif_verified_" + Date.now(),
      type: "viral",
      username: "algoritmo_ia",
      avatar: getRandomAvatar("algoritmo_ia"),
      text: `🎉 PARABÉNS! Seu canal cruzou 10 milhões de seguidores e conquistou o Selo Azul de Verificação Oficial! 🔵`,
      time: "Agora",
      read: false
    });

    saveProfiles(profiles);
    
    // sync to backend
    fetch("/api/multidb/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p)
    }).then(() => syncWithServer()).catch(err => console.error(err));
  }

  return { verified: p.verified, newlyVerified };
}

export function repostPost(postId: string, activeProfileId: string): { success: boolean; message: string; isReposted: boolean } {
  const posts = getPosts();
  const index = posts.findIndex(p => p.id === postId);
  if (index === -1) return { success: false, message: "Post não encontrado", isReposted: false };
  const originalPost = posts[index];

  // Already reposted by this user?
  const existingRepostIndex = posts.findIndex(p => p.isRepost && p.repostId === postId && p.profileId === activeProfileId);
  
  if (existingRepostIndex !== -1) {
    const deletedPostId = posts[existingRepostIndex].id;
    posts.splice(existingRepostIndex, 1);
    
    // Decrement original shares count
    originalPost.reachDetails.shares = Math.max(0, originalPost.reachDetails.shares - 1);
    savePosts(posts);

    // Call server to delete post
    fetch(`/api/multidb/post/${deletedPostId}`, { method: "DELETE" })
      .then(() => syncWithServer())
      .catch(err => console.error(err));

    return { success: true, message: "Republicação desfeita com sucesso!", isReposted: false };
  }

  const profiles = getProfiles();
  const activeProfile = profiles.find(p => p.id === activeProfileId);
  if (!activeProfile) return { success: false, message: "Perfil ativo inválido", isReposted: false };

  const repId = "repost_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
  const repostedPost: Post = {
    ...originalPost,
    id: repId,
    profileId: activeProfileId,
    // Add markers
    isRepost: true,
    repostedBy: activeProfileId,
    repostedByUsername: activeProfile.username,
    repostId: originalPost.id,
    originalAuthorUsername: originalPost.authorUsername,
    createdAt: new Date().toISOString(),
    likedByActiveProfile: false
  };

  posts.unshift(repostedPost);
  originalPost.reachDetails.shares += 1;
  savePosts(posts);

  // Sync to database server
  fetch("/api/multidb/post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(repostedPost)
  })
  .then(() => {
    syncWithServer();
  })
  .catch(err => console.error(err));

  return { success: true, message: "Vídeo/Post republicado no seu feed com sucesso!", isReposted: true };
}

export async function fetchServerChats(): Promise<any[]> {
  try {
    const res = await fetch("/api/multidb/chats");
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.error("fetchServerChats failed:", e);
  }
  return [];
}

export async function fetchServerMessages(chatId: string): Promise<any[]> {
  try {
    const res = await fetch(`/api/multidb/messages/${chatId}`);
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.error("fetchServerMessages failed:", e);
  }
  return [];
}

export async function sendChatMessage(senderId: string, senderUsername: string, senderAvatar: string, receiverId: string, text: string, dateOffset?: number) {
  const chatId = [senderId, receiverId].sort().join("_");
  const queryParam = dateOffset ? `?dateOffset=${dateOffset}` : "";
  try {
    const res = await fetch(`/api/multidb/messages${queryParam}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chatId,
        senderId,
        senderUsername,
        senderAvatar,
        text,
        receiverId
      })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.error("sendChatMessage failed:", e);
  }
  return null;
}

export function deletePost(postId: string): { success: boolean; message: string } {
  const posts = getPosts();
  const index = posts.findIndex(p => p.id === postId);
  if (index === -1) return { success: false, message: "Post não encontrado" };
  
  const post = posts[index];
  posts.splice(index, 1);
  savePosts(posts);

  // Sync / Delete on server
  fetch(`/api/multidb/post/${postId}`, { method: "DELETE" })
    .then(() => syncWithServer())
    .catch(err => console.error(err));

  return { success: true, message: "Post excluído com sucesso!" };
}

export interface Transaction {
  id: string;
  type: "venda" | "compra" | "recompensa" | "ajuste";
  title: string;
  amount: number;
  timestamp: string;
  description: string;
}

export function addTransaction(profileId: string, tx: Omit<Transaction, "id" | "timestamp">) {
  const STORAGE_KEY = `fame_sim_transactions_${profileId}`;
  let txs: Transaction[] = [];
  try {
    txs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {}

  const newTx: Transaction = {
    ...tx,
    id: "tx_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    timestamp: new Date().toISOString()
  };

  txs.unshift(newTx);
  // Keep only last 100 transactions to save storage space
  if (txs.length > 100) txs = txs.slice(0, 100);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(txs));
}

export function getTransactions(profileId: string): Transaction[] {
  const STORAGE_KEY = `fame_sim_transactions_${profileId}`;
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

export function getFriends(profileId: string): Profile[] {
  const profiles = getProfiles();
  const follows = getFollows();
  return profiles.filter(p => {
    if (p.id === profileId) return false;
    const keyAB = `${profileId}->${p.id}`;
    const keyBA = `${p.id}->${profileId}`;
    return !!follows[keyAB] && !!follows[keyBA];
  });
}

export function getChatContacts(profileId: string): Profile[] {
  const profiles = getProfiles();
  const follows = getFollows();
  return profiles.filter(p => {
    if (p.id === profileId) return false;
    const keyAB = `${profileId}->${p.id}`; // we follow them
    const keyBA = `${p.id}->${profileId}`; // they follow us
    
    const isMutual = !!follows[keyAB] && !!follows[keyBA];
    const theyFollowUs = !!follows[keyBA];
    
    return isMutual || theyFollowUs;
  });
}

export function formatCompactNumber(num: number): string {
  if (num >= 1000000000) {
    const val = num / 1000000000;
    return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}B`;
  }
  if (num >= 1000000) {
    const val = num / 1000000;
    return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}M`;
  }
  if (num >= 1000) {
    const val = num / 1000;
    return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}k`;
  }
  return num.toString();
}

