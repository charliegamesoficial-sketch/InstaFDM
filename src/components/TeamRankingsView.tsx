import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, 
  Plus, 
  Trash2, 
  Search, 
  Globe, 
  Calendar, 
  Sparkles, 
  RotateCcw, 
  PlusCircle, 
  Award, 
  X,
  Upload,
  TrendingUp,
  Check,
  ChevronRight,
  ShieldAlert,
  ArrowUpDown,
  BookOpen
} from "lucide-react";
import { audio } from "../utils/audioHelper";

// Types
export interface TeamTitle {
  id: string;
  name: string;
  pointsAdded: number;
  year: number;
  achievedAt: string;
  season: number;
}

export interface FootballTeam {
  id: string;
  name: string;
  logo: string;
  continent: string;
  points: number;
  titlesCount: number;
  isDefault: boolean;
  titlesHistory: TeamTitle[];
}

const TITLE_OPTIONS = [
  { name: "Mundial de Clubes", points: 1000, icon: "👑" },
  { name: "Libertadores", points: 700, icon: "🏆" },
  { name: "Brasileirão", points: 500, icon: "🎖️" },
  { name: "Copa do Brasil", points: 350, icon: "🔥" },
  { name: "Sul-Americana", points: 250, icon: "⭐" },
  { name: "Recopa", points: 180, icon: "⚡" },
  { name: "Supercopa", points: 120, icon: "✨" },
  { name: "Carioca", points: 80, icon: "🍃" },
  { name: "Paulista", points: 80, icon: "💥" },
];

const PRESET_LOGOS = [
  "⚽", "🛡️", "🦁", "🦅", "⚔️", "🐉", "🔱", "⭐", "🔥"
];

const DEFAULT_TEAMS: FootballTeam[] = [
  { id: "def_flamengo", name: "Flamengo", logo: "🔥", continent: "América do Sul", points: 1540, titlesCount: 3, isDefault: true, titlesHistory: [
    { id: "t_def_1", name: "Libertadores", pointsAdded: 700, year: 2024, achievedAt: new Date().toISOString(), season: 1 },
    { id: "t_def_2", name: "Brasileirão", pointsAdded: 500, year: 2024, achievedAt: new Date().toISOString(), season: 1 },
    { id: "t_def_3", name: "Copa do Brasil", pointsAdded: 340, year: 2024, achievedAt: new Date().toISOString(), season: 1 }
  ] },
  { id: "def_realmadrid", name: "Real Madrid", logo: "👑", continent: "Europa", points: 2200, titlesCount: 2, isDefault: true, titlesHistory: [
    { id: "t_def_4", name: "Mundial de Clubes", pointsAdded: 1000, year: 2024, achievedAt: new Date().toISOString(), season: 1 },
    { id: "t_def_5", name: "Champions League (Libertadores)", pointsAdded: 1200, year: 2024, achievedAt: new Date().toISOString(), season: 1 }
  ] },
  { id: "def_palmeiras", name: "Palmeiras", logo: "🛡️", continent: "América do Sul", points: 1000, titlesCount: 2, isDefault: true, titlesHistory: [
    { id: "t_def_6", name: "Brasileirão", pointsAdded: 500, year: 2023, achievedAt: new Date().toISOString(), season: 1 },
    { id: "t_def_7", name: "Paulista", pointsAdded: 500, year: 2024, achievedAt: new Date().toISOString(), season: 1 }
  ] },
  { id: "def_barcelona", name: "Barcelona", logo: "🔱", continent: "Europa", points: 700, titlesCount: 1, isDefault: true, titlesHistory: [
    { id: "t_def_8", name: "Champions League (Libertadores)", pointsAdded: 700, year: 2023, achievedAt: new Date().toISOString(), season: 1 }
  ] },
  { id: "def_corinthians", name: "Corinthians", logo: "🦅", continent: "América do Sul", points: 350, titlesCount: 1, isDefault: true, titlesHistory: [
    { id: "t_def_9", name: "Copa do Brasil", pointsAdded: 350, year: 2023, achievedAt: new Date().toISOString(), season: 1 }
  ] },
  { id: "def_saopaulo", name: "São Paulo", logo: "⭐", continent: "América do Sul", points: 430, titlesCount: 2, isDefault: true, titlesHistory: [
    { id: "t_def_10", name: "Copa do Brasil", pointsAdded: 350, year: 2024, achievedAt: new Date().toISOString(), season: 1 },
    { id: "t_def_11", name: "Paulista", pointsAdded: 80, year: 2024, achievedAt: new Date().toISOString(), season: 1 }
  ] }
];

export default function TeamRankingsView() {
  const [teams, setTeams] = React.useState<FootballTeam[]>([]);
  const [currentSeason, setCurrentSeason] = React.useState<number>(1);
  const [activeContinent, setActiveContinent] = React.useState<string>("Todos");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [compareList, setCompareList] = React.useState<FootballTeam[]>([]);
  const [showCompareModal, setShowCompareModal] = React.useState(false);

  // Modal controls
  const [isNewTeamOpen, setIsNewTeamOpen] = React.useState(false);
  const [isAddTitleOpen, setIsAddTitleOpen] = React.useState(false);
  const [selectedTeamForTitle, setSelectedTeamForTitle] = React.useState<FootballTeam | null>(null);
  const [titleQuantity, setTitleQuantity] = React.useState<number>(1);

  // Custom visual safety confirmations instead of blocked native dialogs
  const [teamToDelete, setTeamToDelete] = React.useState<FootballTeam | null>(null);
  const [showResetConfirm, setShowResetConfirm] = React.useState(false);
  const [newSeasonNotification, setNewSeasonNotification] = React.useState<number | null>(null);
  const [titleToRemove, setTitleToRemove] = React.useState<{ teamId: string; teamName: string; titleId: string; pointsAdded: number; titleName: string } | null>(null);
  const [customAlert, setCustomAlert] = React.useState<string | null>(null);

  // Match Simulator state variables
  const [isMatchSimOpen, setIsMatchSimOpen] = React.useState(false);
  const [simTeamA, setSimTeamA] = React.useState<FootballTeam | null>(null);
  const [simTeamB, setSimTeamB] = React.useState<FootballTeam | null>(null);
  const [simStatus, setSimStatus] = React.useState<"idle" | "simulating" | "finished">("idle");
  const [simEvents, setSimEvents] = React.useState<any[]>([]);
  const [displayedEvents, setDisplayedEvents] = React.useState<any[]>([]);
  const [simGoalsA, setSimGoalsA] = React.useState(0);
  const [simGoalsB, setSimGoalsB] = React.useState(0);
  const [simClock, setSimClock] = React.useState(0);
  const [activeSimIndex, setActiveSimIndex] = React.useState(0);
  const [ptsApplied, setPtsApplied] = React.useState(false);

  // Multiplayer live match synchronization states
  const [simVisibility, setSimVisibility] = React.useState<"public" | "private">("public");
  const [liveServerMatch, setLiveServerMatch] = React.useState<any | null>(null);
  const [isSpectatorMode, setIsSpectatorMode] = React.useState(false);
  const [matchHour, setMatchHour] = React.useState<string>("");

  // New Team Form fields
  const [formName, setFormName] = React.useState("");
  const [formContinent, setFormContinent] = React.useState("América do Sul");
  const [formLogoUrl, setFormLogoUrl] = React.useState("");
  const [formLogoPreset, setFormLogoPreset] = React.useState("⚽");
  const [formLogoType, setFormLogoType] = React.useState<"preset" | "url" | "upload">("preset");
  const [formBase64, setFormBase64] = React.useState("");
  const [formError, setFormError] = React.useState("");

  // Search filter options
  const continents = ["Todos", "América do Sul", "Europa", "Ásia", "África", "América do Norte", "Oceania"];

  // Load database from Server with localStorage fallback and 5s polling
  React.useEffect(() => {
    const fetchTeamsFromServer = async (isFirstLoad = false) => {
      try {
        const res = await fetch("/api/multidb/teams");
        if (res.ok) {
          const data = await res.json();
          const serverTeams = data.teams || [];
          const serverSeason = data.season || 1;

          if (serverTeams.length > 0) {
            setTeams(serverTeams);
            setCurrentSeason(serverSeason);
            localStorage.setItem("fame_sim_football_teams_v2", JSON.stringify(serverTeams));
            localStorage.setItem("fame_sim_football_season_v2", serverSeason.toString());
          } else if (isFirstLoad) {
            // Seed server with DEFAULT_TEAMS if both server and local storage are empty
            const savedT = localStorage.getItem("fame_sim_football_teams_v2");
            const savedS = localStorage.getItem("fame_sim_football_season_v2");
            const initialTeams = savedT ? JSON.parse(savedT) : DEFAULT_TEAMS;
            const initialSeason = savedS ? Number(savedS) : 1;

            setTeams(initialTeams);
            setCurrentSeason(initialSeason);
            
            // Post to seed server
            await fetch("/api/multidb/teams", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ teams: initialTeams, season: initialSeason })
            });

            localStorage.setItem("fame_sim_football_teams_v2", JSON.stringify(initialTeams));
            localStorage.setItem("fame_sim_football_season_v2", initialSeason.toString());
          }
        }
      } catch (err) {
        console.warn("Could not sync with multiplayer team server", err);
        if (isFirstLoad) {
          // Off-line local fallback
          const savedTeams = localStorage.getItem("fame_sim_football_teams_v2");
          const savedSeason = localStorage.getItem("fame_sim_football_season_v2");
          
          if (savedTeams) {
            setTeams(JSON.parse(savedTeams));
          } else {
            setTeams(DEFAULT_TEAMS);
            localStorage.setItem("fame_sim_football_teams_v2", JSON.stringify(DEFAULT_TEAMS));
          }

          if (savedSeason) {
            setCurrentSeason(Number(savedSeason));
          } else {
            setCurrentSeason(1);
            localStorage.setItem("fame_sim_football_season_v2", "1");
          }
        }
      }
    };

    fetchTeamsFromServer(true);

    const syncInterval = setInterval(() => {
      fetchTeamsFromServer(false);
    }, 5000);

    return () => clearInterval(syncInterval);
  }, []);

  // Poll server for active live matches in multiplayer sync
  React.useEffect(() => {
    const checkLiveMatch = async () => {
      try {
        const res = await fetch("/api/multidb/live-match");
        if (res.ok) {
          const data = await res.json();
          const serverMatch = data.liveMatch || null;
          setLiveServerMatch(serverMatch);
          
          // If in spectator mode, update user view state directly from server match progress
          if (isSpectatorMode && serverMatch) {
            setSimGoalsA(serverMatch.goalsA);
            setSimGoalsB(serverMatch.goalsB);
            setSimClock(serverMatch.clock);
            setDisplayedEvents(serverMatch.events || []);
            setSimStatus(serverMatch.status);
            setMatchHour(serverMatch.matchHour || "");
            
            // Resolve teams from the active rosters in case they changed points
            if (serverMatch.teamA) {
              const freshA = teams.find(t => t.id === serverMatch.teamA.id);
              if (freshA) setSimTeamA(freshA);
              else setSimTeamA(serverMatch.teamA);
            }
            if (serverMatch.teamB) {
              const freshB = teams.find(t => t.id === serverMatch.teamB.id);
              if (freshB) setSimTeamB(freshB);
              else setSimTeamB(serverMatch.teamB);
            }
          } else if (isSpectatorMode && !serverMatch) {
            // Server match was closed or reset, close modal
            setIsMatchSimOpen(false);
            setIsSpectatorMode(false);
            setSimStatus("idle");
          }
        }
      } catch (err) {
        console.warn("Could not fetch live match simulation from server", err);
      }
    };

    checkLiveMatch();
    const interval = setInterval(checkLiveMatch, 2500); // 2.5s polling loop
    return () => clearInterval(interval);
  }, [isSpectatorMode, teams]);

  // Save database change
  const saveDb = (updatedTeams: FootballTeam[], updatedSeason?: number) => {
    const nextSeason = updatedSeason !== undefined ? updatedSeason : currentSeason;
    setTeams(updatedTeams);
    localStorage.setItem("fame_sim_football_teams_v2", JSON.stringify(updatedTeams));
    if (updatedSeason !== undefined) {
      setCurrentSeason(updatedSeason);
      localStorage.setItem("fame_sim_football_season_v2", updatedSeason.toString());
    }

    // Post to server for multiplayer sync
    fetch("/api/multidb/teams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teams: updatedTeams, season: nextSeason })
    }).catch(err => console.error("Error posting teams to multiplayer server", err));
  };

  // Base64 File Uploader handler
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1500000) {
      setFormError("O arquivo do escudo é muito grande! Escolha um de até 1.5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle Add custom team submission
  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError("Insira o nome do clube!");
      return;
    }

    let finalLogo = formLogoPreset;
    if (formLogoType === "url") {
      finalLogo = formLogoUrl.trim() || "⚽";
    } else if (formLogoType === "upload") {
      finalLogo = formBase64 || "⚽";
    }

    const newTeam: FootballTeam = {
      id: "manual_" + Date.now().toString(),
      name: formName.trim(),
      logo: finalLogo,
      continent: formContinent,
      points: 0,
      titlesCount: 0,
      isDefault: false,
      titlesHistory: []
    };

    const updated = [newTeam, ...teams];
    saveDb(updated);
    
    // Reset Form
    setFormName("");
    setFormLogoUrl("");
    setFormBase64("");
    setFormLogoPreset("⚽");
    setIsNewTeamOpen(false);
    audio.playClick();
  };

  // Delete manual team
  const handleDeleteTeam = (team: FootballTeam) => {
    setTeamToDelete(team);
    audio.playClick();
  };

  const confirmDeleteTeamAction = () => {
    if (!teamToDelete) return;
    const filtered = teams.filter(t => t.id !== teamToDelete.id);
    setCompareList(compareList.filter(t => t.id !== teamToDelete.id));
    saveDb(filtered);
    setTeamToDelete(null);
    audio.playClick();
  };

  // Reset entire standing to baseline default values
  const handleResetRanking = () => {
    setShowResetConfirm(true);
    audio.playClick();
  };

  const confirmResetAction = () => {
    saveDb(DEFAULT_TEAMS, 1);
    setCompareList([]);
    setShowResetConfirm(false);
    audio.playClick();
  };

  // Advance Season counter
  const handleAdvanceSeason = () => {
    const nextS = currentSeason + 1;
    saveDb(teams, nextS);
    audio.playClick();
    setNewSeasonNotification(nextS);
  };

  // Add selected championship title to team
  const handleAddTitleToTeam = (titleName: string, pointsAdded: number) => {
    if (!selectedTeamForTitle) return;

    const qty = Math.min(10, Math.max(1, titleQuantity));
    const newTitles: TeamTitle[] = [];
    const nowTime = Date.now();
    
    for (let i = 0; i < qty; i++) {
      newTitles.push({
        id: "title_" + nowTime + "_" + i + "_" + Math.random().toString(36).substr(2, 5),
        name: titleName,
        pointsAdded,
        year: new Date().getFullYear(),
        achievedAt: new Date().toISOString(),
        season: currentSeason
      });
    }

    const updated = teams.map(t => {
      if (t.id === selectedTeamForTitle.id) {
        const nextHist = [...newTitles, ...t.titlesHistory];
        return {
          ...t,
          points: t.points + (pointsAdded * qty),
          titlesCount: nextHist.length,
          titlesHistory: nextHist
        };
      }
      return t;
    });

    saveDb(updated);
    setIsAddTitleOpen(false);
    setSelectedTeamForTitle(null);
    setTitleQuantity(1); // Reset back to default
    audio.playClick();
  };

  // Remove individual title from history with undo calculation
  const handleRemoveTitleRecord = (teamId: string, teamName: string, titleId: string, points: number, titleName: string) => {
    setTitleToRemove({ teamId, teamName, titleId, pointsAdded: points, titleName });
    audio.playClick();
  };

  const confirmRemoveTitleAction = () => {
    if (!titleToRemove) return;
    const updated = teams.map(t => {
      if (t.id === titleToRemove.teamId) {
        const nextHist = t.titlesHistory.filter(h => h.id !== titleToRemove.titleId);
        return {
          ...t,
          points: Math.max(0, t.points - titleToRemove.pointsAdded),
          titlesCount: nextHist.length,
          titlesHistory: nextHist
        };
      }
      return t;
    });
    saveDb(updated);
    setTitleToRemove(null);
    audio.playClick();
  };

  // Toggle club in compare mechanism
  const handleToggleCompare = (team: FootballTeam) => {
    const isAlready = compareList.some(c => c.id === team.id);
    if (isAlready) {
      setCompareList(compareList.filter(c => c.id !== team.id));
    } else {
      if (compareList.length >= 3) {
        setCustomAlert("Você pode comparar no máximo 3 times ao mesmo tempo!");
        return;
      }
      setCompareList([...compareList, team]);
    }
    audio.playClick();
  };

  // --- MATCH SIMULATOR LOGIC AND GENERATION ---

  // Pre-generate full match events
  const startFootballMatchSimulation = () => {
    if (!simTeamA || !simTeamB) {
      setCustomAlert("Selecione os dois times para realizar o confronto!");
      return;
    }
    if (simTeamA.id === simTeamB.id) {
      setCustomAlert("Um time não pode enfrentar ele mesmo! Escolha dois adversários diferentes.");
      return;
    }

    const localHour = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + " BRT";
    setMatchHour(localHour);
    setIsSpectatorMode(false);
    setSimStatus("simulating");
    setSimGoalsA(0);
    setSimGoalsB(0);
    setSimClock(0);
    setPtsApplied(false);
    setDisplayedEvents([]);

    const rawEvents: any[] = [];
    
    // Add kick-off event
    rawEvents.push({
      minute: 0,
      type: "start",
      commentary: `⏱️ Apita o árbitro! Começa o grande clássico entre ${simTeamA.name} e ${simTeamB.name}! A torcida de ambas as equipes faz um barulho ensurdecedor nas arquibancadas!`
    });

    // Realistic pools for dynamic Brazilian player names
    const playersA = ["Pedrinho", "Gabigol", "Arrascaeta0", "Lucas Silva", "Marquinhos", "G. Barbosa", "Dudu", "Veiga", "Chico Bento", "Roni", "Juninho Paulista", "Tche Tche"];
    const playersB = ["Betinho", "Tico", "Cano", "Ganso", "Hulk", "Paulinho", "Soteldo", "Calleri", "Everton", "Yuri Alberto", "P. Henrique", "Pikachu"];

    const getRandomPlayer = (isTeamA: boolean) => {
      const pool = isTeamA ? playersA : playersB;
      return pool[Math.floor(Math.random() * pool.length)];
    };

    // Increased event count from 7-12 to 10-16 for longer, richer and more interactive matches
    const countEvents = 10 + Math.floor(Math.random() * 7); 
    const eventMinutes: number[] = [];
    while (eventMinutes.length < countEvents) {
      const m = Math.floor(Math.random() * 88) + 1;
      if (!eventMinutes.includes(m)) eventMinutes.push(m);
    }
    eventMinutes.sort((a, b) => a - b);

    let currentGoalsA = 0;
    let currentGoalsB = 0;

    eventMinutes.forEach((min, idx) => {
      const roll = Math.random() * 100;
      const isTeamA = Math.random() > 0.5;
      const actingTeamName = isTeamA ? simTeamA.name : simTeamB.name;
      const player = getRandomPlayer(isTeamA);

      if (roll < 30) {
        // Goal scored!
        const goalCommentaries = [
          `GOL de ${actingTeamName}! ${player} domina com extrema categoria, gira batendo no ângulo esquerdo! Placar alterado! ⚽`,
          `GOL de ${actingTeamName}! ${player} ganha por cima da zaga e cabeceia certeiro para estufar a rede! Festa incrível da torcida! ⚽`,
          `GOL de ${actingTeamName}! Após contra-ataque rápido brilhante e passe milimétrico, ${player} fica cara a cara e só rola pro fundo do gol! ⚽`,
          `GOL do ${actingTeamName}! ${player} cobra pênalti espetacular cobrindo o goleiro com cavadinha estilosa! ⚽`,
          `GOL do ${actingTeamName}! ${player} pega rebote limpo na grande área e dispara um chute fulminante rasteiro no cantinho! ⚽`
        ];
        const text = goalCommentaries[Math.floor(Math.random() * goalCommentaries.length)];
        
        if (isTeamA) currentGoalsA++;
        else currentGoalsB++;

        rawEvents.push({
          minute: min,
          type: isTeamA ? "goal_A" : "goal_B",
          scoreA: currentGoalsA,
          scoreB: currentGoalsB,
          commentary: `[${min}'] ${text}`,
          player
        });
      } else if (roll < 55) {
        // Foul / Falta
        const foulCommentaries = [
          `Falta marcada! ${player} do ${actingTeamName} apela com empurrão no peito impedindo avanço adversário. ⚠️`,
          `Entrada faltosa grosseira! ${player} do ${actingTeamName} chega atrasado na dividida e derruba o adversário com força. ⚠️`,
          `Falta marcada pelo juiz! ${player} (${actingTeamName}) atropela no meio-campo para travar a jogada aérea. ⚠️`
        ];
        rawEvents.push({
          minute: min,
          type: isTeamA ? "foul_A" : "foul_B",
          commentary: `[${min}'] ${foulCommentaries[Math.floor(Math.random() * foulCommentaries.length)]}`,
          player
        });
      } else if (roll < 80) {
        // Almost goal / Quase Gol
        const almostCommentaries = [
          `Quase marcou o ${actingTeamName}! ${player} acerta um foguete espetacular de fora da área e a bola choca-se contra a trave! 😱`,
          `Que defesa salvadora! ${player} do ${actingTeamName} cabeceia com selo de gol, mas o goleiro faz um verdadeiro milagre na linha! 😱`,
          `Uuuuh, por muito pouco! ${player} do ${actingTeamName} tenta o remate rasteiro cruzado e ela tira tinta do poste! 😱`,
          `O chute beijou a trave! ${player} sai cara a cara com o goleiro, chuta tirando do arqueiro mas passa raspando por cima do gol! 😱`
        ];
        rawEvents.push({
          minute: min,
          type: isTeamA ? "miss_A" : "miss_B",
          commentary: `[${min}'] ${almostCommentaries[Math.floor(Math.random() * almostCommentaries.length)]}`,
          player
        });
      } else if (roll < 93) {
        // Yellow card
        const yellowCommentaries = [
          `Cartão Amarelo para ${player} do ${actingTeamName}! Advertido fisicamente por falta violenta reiterada. 🟨`,
          `Cartão Amarelo! ${player} (${actingTeamName}) puxa a camisa do ponta pela lateral parando o ataque perigoso. 🟨`,
          `O juiz puniu! Amarelo para ${player} do ${actingTeamName} por falta boba e reclamação desnecessária. 🟨`
        ];
        rawEvents.push({
          minute: min,
          type: isTeamA ? "yellow_A" : "yellow_B",
          commentary: `[${min}'] ${yellowCommentaries[Math.floor(Math.random() * yellowCommentaries.length)]}`,
          player
        });
      } else {
        // Red card
        const redCommentaries = [
          `CARTÃO VERMELHO DIRETO! ${player} do ${actingTeamName} dá uma voadora desmedida e é sumariamente expulso! 🟥`,
          `Expulsão de campo! ${player} (${actingTeamName}) se desentende furiosamente com o zagueiro e leva o vermelho direto! Estreia de confusão! 🟥`
        ];
        rawEvents.push({
          minute: min,
          type: isTeamA ? "red_A" : "red_B",
          commentary: `[${min}'] ${redCommentaries[Math.floor(Math.random() * redCommentaries.length)]}`,
          player
        });
      }

      // Add half time near index midpoint
      if (idx === Math.floor(countEvents / 2)) {
        rawEvents.push({
          minute: 45,
          type: "half",
          commentary: `⏱️ Fim do 1º Tempo! Placar parcial no intervalo: ${simTeamA.name} ${currentGoalsA} x ${currentGoalsB} ${simTeamB.name}. Os técnicos orientam seus jogadores para a etapa complementar.`
        });
      }
    });

    // Add final end of match event
    rawEvents.push({
      minute: 90,
      type: "end",
      scoreA: currentGoalsA,
      scoreB: currentGoalsB,
      commentary: `🏁 Apita o árbitro, fim de jogo dramático e espetacular! Placar final: ${simTeamA.name} ${currentGoalsA} x ${currentGoalsB} ${simTeamB.name}! Que partida memorável vimos hoje!`
    });

    // Post starting match state to server database (multiplayer broadcast)
    const initialLiveMatch = {
      teamA: simTeamA,
      teamB: simTeamB,
      goalsA: 0,
      goalsB: 0,
      clock: 0,
      events: [rawEvents[0]],
      status: "simulating" as const,
      visibility: simVisibility,
      matchHour: localHour
    };

    fetch("/api/multidb/live-match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ liveMatch: initialLiveMatch })
    }).catch(err => console.error("Error broadcast match kickoff", err));

    setSimEvents(rawEvents);
    setActiveSimIndex(0);
    audio.playClick();
  };

  // Skip simulation straight to the final score and populate all events
  const skipSimulationToEnd = () => {
    if (simEvents.length === 0 || isSpectatorMode) return;
    const finalEvt = simEvents[simEvents.length - 1];
    const finalGoalsA = finalEvt.scoreA ?? 0;
    const finalGoalsB = finalEvt.scoreB ?? 0;
    setSimGoalsA(finalGoalsA);
    setSimGoalsB(finalGoalsB);
    setSimClock(90);
    const allEventsDesc = [...simEvents].reverse();
    setDisplayedEvents(allEventsDesc);
    setActiveSimIndex(simEvents.length);
    setSimStatus("finished");
    audio.playClick();

    // Broadcast skipped final scoreboard state to server for active spectators
    const updatedLiveMatch = {
      teamA: simTeamA,
      teamB: simTeamB,
      goalsA: finalGoalsA,
      goalsB: finalGoalsB,
      clock: 90,
      events: allEventsDesc,
      status: "finished" as const,
      visibility: simVisibility,
      matchHour: matchHour
    };

    fetch("/api/multidb/live-match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ liveMatch: updatedLiveMatch })
    }).catch(err => console.error("Error broadcast match skipping", err));
  };

  // Auto tick simulation interval (3-second ticks as requested by user)
  React.useEffect(() => {
    let interval: any = null;
    
    // Ticking is run only by the simulator host, not spectator views
    if (simStatus === "simulating" && simEvents.length > 0 && !isSpectatorMode) {
      interval = setInterval(() => {
        if (activeSimIndex < simEvents.length) {
          const nextEvt = simEvents[activeSimIndex];
          const newClock = nextEvt.minute;
          setSimClock(newClock);
          
          let nextGoalsA = simGoalsA;
          let nextGoalsB = simGoalsB;

          if (nextEvt.scoreA !== undefined) {
            nextGoalsA = nextEvt.scoreA;
            setSimGoalsA(nextGoalsA);
          }
          if (nextEvt.scoreB !== undefined) {
            nextGoalsB = nextEvt.scoreB;
            setSimGoalsB(nextGoalsB);
          }

          audio.playClick();

          const updatedList = [nextEvt, ...displayedEvents];
          setDisplayedEvents(updatedList);
          
          const isFinished = activeSimIndex + 1 >= simEvents.length;
          const nextIndex = activeSimIndex + 1;
          setActiveSimIndex(nextIndex);

          if (isFinished) {
            setSimStatus("finished");
          }

          // Broadcast state update to the multiplayer database for real-time spectators
          const updatedLiveMatch = {
            teamA: simTeamA,
            teamB: simTeamB,
            goalsA: nextGoalsA,
            goalsB: nextGoalsB,
            clock: newClock,
            events: updatedList,
            status: isFinished ? ("finished" as const) : ("simulating" as const),
            visibility: simVisibility,
            matchHour: matchHour
          };

          fetch("/api/multidb/live-match", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ liveMatch: updatedLiveMatch })
          }).catch(err => console.error("Error broadcast simulation tick", err));

        } else {
          setSimStatus("finished");
        }
      }, 3000); // 3s delay as requested, making it slower and more readable
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [simStatus, simEvents, activeSimIndex, isSpectatorMode, simGoalsA, simGoalsB, displayedEvents, simTeamA, simTeamB, simVisibility, matchHour]);

  // Apply simulated result points to the live FIFA ranking
  const applyMatchPointsToDb = () => {
    if (!simTeamA || !simTeamB || ptsApplied) return;

    let pointsAToAdd = 0;
    let pointsBToAdd = 0;
    
    if (simGoalsA > simGoalsB) {
      pointsAToAdd = 100; // Winner gains 100 pts
      pointsBToAdd = 10;  // Loser gets 10 participation points
    } else if (simGoalsB > simGoalsA) {
      pointsBToAdd = 100; // Winner gains 100 pts
      pointsAToAdd = 10;  // Loser gets 10 pts
    } else {
      pointsAToAdd = 30; // 30 pts for a hard-fought draw
      pointsBToAdd = 30;
    }

    const updated = teams.map(t => {
      if (t.id === simTeamA.id) {
        const titleRecord = {
          id: "sim_match_" + Date.now() + "_A",
          name: simGoalsA > simGoalsB ? "Vitória no Clássico" : simGoalsA === simGoalsB ? "Empate Consagrado" : "Confronto Simulado",
          pointsAdded: pointsAToAdd,
          year: new Date().getFullYear(),
          achievedAt: new Date().toISOString(),
          season: currentSeason
        };
        const nextHist = [titleRecord, ...t.titlesHistory];
        return {
          ...t,
          points: t.points + pointsAToAdd,
          titlesCount: nextHist.length,
          titlesHistory: nextHist
        };
      }
      if (t.id === simTeamB.id) {
        const titleRecord = {
          id: "sim_match_" + Date.now() + "_B",
          name: simGoalsB > simGoalsA ? "Vitória no Clássico" : simGoalsA === simGoalsB ? "Empate Consagrado" : "Confronto Simulado",
          pointsAdded: pointsBToAdd,
          year: new Date().getFullYear(),
          achievedAt: new Date().toISOString(),
          season: currentSeason
        };
        const nextHist = [titleRecord, ...t.titlesHistory];
        return {
          ...t,
          points: t.points + pointsBToAdd,
          titlesCount: nextHist.length,
          titlesHistory: nextHist
        };
      }
      return t;
    });

    saveDb(updated);
    setPtsApplied(true);
    audio.playClick();
    
    let alertMsg = "";
    if (simGoalsA > simGoalsB) {
      alertMsg = `Pontos Atualizados! Vitória do ${simTeamA.name} (+100 PTS). Derrota honrosa do ${simTeamB.name} (+10 PTS).`;
    } else if (simGoalsB > simGoalsA) {
      alertMsg = `Pontos Atualizados! Vitória do ${simTeamB.name} (+100 PTS). Derrota honrosa do ${simTeamA.name} (+10 PTS).`;
    } else {
      alertMsg = `Placar Empatado! Ambos os times somam +30 PTS históricos.`;
    }
    setCustomAlert(alertMsg);
  };

  // Filter & sort logic
  const filteredTeams = teams.filter(t => {
    const matchesContinent = activeContinent === "Todos" || t.continent === activeContinent;
    const matchesSearch = t.name.toLowerCase().includes(searchQuery);
    return matchesContinent && matchesSearch;
  });

  // Sorting rule:
  // 1. Highest points
  // 2. Highest total titlesCount
  // 3. Alphabetical order
  const sortedTeams = [...filteredTeams].sort((a, b) => {
    if (b.points !== a.points) {
      return b.points - a.points;
    }
    if (b.titlesCount !== a.titlesCount) {
      return b.titlesCount - a.titlesCount;
    }
    return a.name.localeCompare(b.name);
  });

  // Global top score to calculate progress bar percentages
  const maxScoreOverall = Math.max(...teams.map(t => t.points), 1);

  return (
    <div id="team_rankings_dashboard" className="p-4 md:p-8 pb-28 md:pb-12 max-w-7xl mx-auto flex flex-col gap-8 w-full select-none text-white font-sans mt-16 md:mt-0">
      
      {/* HEADER SECTION WITH TITLE & OVERVIEW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 border border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none scale-150">
          <Trophy className="w-48 h-48 text-yellow-500 animate-pulse" />
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-tr from-yellow-500 via-amber-600 to-red-600 p-3.5 rounded-xl shadow-lg ring-1 ring-white/20">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black bg-gradient-to-r from-white via-zinc-200 to-yellow-400 bg-clip-text text-transparent uppercase tracking-wider font-display flex items-center gap-2">
              Ranking de Times <span className="text-xs bg-yellow-450/20 border border-yellow-400/40 text-yellow-350 px-2 py-0.5 rounded font-mono">FIFA STYLE</span>
            </h1>
            <p className="text-xs text-zinc-400 font-medium">Acumule pontos históricos conquistando ligas, copas, continentais e mundiais!</p>
          </div>
        </div>

        {/* Action Controls */}
        <div id="ranking_header_actions" className="flex items-center flex-wrap gap-2.5">
          {/* Season controls */}
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl text-xs">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-zinc-300">Temporada <strong className="text-white text-sm ml-1 font-mono">{currentSeason}</strong></span>
            <button 
              onClick={handleAdvanceSeason}
              title="Avançar Temporada para novos títulos"
              className="ml-2 px-1.5 py-0.5 bg-emerald-500 hover:bg-emerald-600 text-black font-extrabold text-[10px] rounded hover:scale-105 active:scale-95 transition"
            >
              Próxima
            </button>
          </div>

          <button
            onClick={() => { setIsNewTeamOpen(true); audio.playClick(); }}
            className="flex items-center gap-2 bg-gradient-to-tr from-yellow-500 to-amber-600 hover:from-yellow-450 hover:to-amber-550 text-black font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-lg hover:shadow-yellow-500/10 active:scale-95 transition"
          >
            <Plus className="w-4 h-4 text-black strike-2" />
            <span>Adicionar Time</span>
          </button>

          <button
            onClick={() => { setIsMatchSimOpen(true); audio.playClick(); }}
            className="flex items-center gap-2 bg-gradient-to-tr from-purple-600 to-pink-600 hover:from-purple-550 hover:to-pink-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-lg hover:shadow-pink-500/15 active:scale-95 transition"
          >
            <span className="text-sm">⚔️</span>
            <span>Simular Confronto</span>
          </button>

          <button
            onClick={handleResetRanking}
            title="Resetar dados para fábrica"
            className="p-2.5 bg-zinc-900 border border-white/10 hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/5 text-zinc-400 rounded-xl transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MULTIPLAYER BROADCAST LIVE MATCH BANNER */}
      {liveServerMatch && (liveServerMatch.status === "simulating" || liveServerMatch.status === "finished") && (
        <div className="bg-gradient-to-r from-purple-950/60 via-zinc-950 to-pink-950/60 border border-purple-500/20 p-4.5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl ring-1 ring-pink-500/10">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <span className="text-xl animate-bounce select-none">
              {liveServerMatch.visibility === "private" ? "🔐" : "⚽"}
            </span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-purple-400 font-mono flex items-center gap-1.5">
                {liveServerMatch.visibility === "private" ? (
                  <>
                    <span>🔐 Partida Privada Ocorrendo</span>
                    <span className="bg-zinc-900 border border-white/10 text-[8px] text-zinc-500 px-1 py-0.5 rounded uppercase font-bold">Oculto</span>
                  </>
                ) : (
                  <>
                    <span>⚽ Partida Pública Ao Vivo</span>
                    <span className="bg-red-500/15 border border-red-500/30 text-[8px] text-red-400 px-1 py-0.5 rounded uppercase font-bold animate-pulse">LIVERADIO</span>
                  </>
                )}
              </p>
              <h4 className="text-xs font-black text-white mt-1">
                {liveServerMatch.teamA?.logo} {liveServerMatch.teamA?.name} 
                <span className="px-2 font-mono text-zinc-650 text-[11px]">x</span> 
                {liveServerMatch.teamB?.logo} {liveServerMatch.teamB?.name}
              </h4>
              <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                {liveServerMatch.visibility === "private" 
                  ? `Está acontecendo partida! Iniciada às ${liveServerMatch.matchHour}. Clique no botão ao lado para espiar e ver o time!`
                  : `Placar do jogo: ${liveServerMatch.goalsA} x ${liveServerMatch.goalsB} (${liveServerMatch.clock}') • Hora do início: ${liveServerMatch.matchHour}`
                }
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setIsSpectatorMode(true);
              setSimTeamA(liveServerMatch.teamA);
              setSimTeamB(liveServerMatch.teamB);
              setSimGoalsA(liveServerMatch.goalsA);
              setSimGoalsB(liveServerMatch.goalsB);
              setSimClock(liveServerMatch.clock);
              setDisplayedEvents(liveServerMatch.events || []);
              setSimStatus(liveServerMatch.status);
              setMatchHour(liveServerMatch.matchHour || "");
              setIsMatchSimOpen(true);
              audio.playClick();
            }}
            className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-550 hover:to-pink-450 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl shadow-md transition active:scale-95 cursor-pointer whitespace-nowrap"
          >
            👉 Ir Assistir
          </button>
        </div>
      )}

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col gap-4 bg-zinc-950 p-4 rounded-xl border border-white/5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text"
              placeholder="Pesquisar clube escolar ou profissional..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value.toLowerCase())}
              className="bg-zinc-900 border border-white/10 py-2.5 pl-10 pr-4 rounded-xl text-xs text-white placeholder-zinc-500 w-full focus:outline-none focus:border-yellow-500 transition font-mono"
            />
          </div>

          {/* Compare Selector Prompt Display if active */}
          {compareList.length > 0 && (
            <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/15 p-1 rounded-xl pr-3 text-xs">
              <span className="bg-yellow-550 text-black px-2 py-1 rounded-lg text-[10px] font-black uppercase font-mono">{compareList.length}</span>
              <span className="text-zinc-300 text-[11px]">Times para comparar</span>
              <button
                onClick={() => { setShowCompareModal(true); audio.playClick(); }}
                className="ml-2.5 text-xs text-yellow-400 font-bold hover:underline"
              >
                Comparar Agora ➔
              </button>
              <button 
                onClick={() => setCompareList([])}
                className="text-[10px] text-zinc-400 hover:text-white ml-2"
                title="Limpar seleção"
              >
                ✕
              </button>
            </div>
          )}

          {/* Reset / Standard info badge */}
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
            <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full animate-ping"></span>
            <span>Estabilidade FIFA: Atualizações automáticas</span>
          </div>

        </div>

        {/* Continents Filter buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none whitespace-nowrap">
          <span className="text-[10px] font-bold text-zinc-405 uppercase tracking-wider font-mono mr-2 flex items-center gap-1">
            <Globe className="w-3 h-3 text-blue-400" /> Categoria:
          </span>
          {continents.map((continent) => (
            <button
              key={continent}
              onClick={() => { setActiveContinent(continent); audio.playClick(); }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition cursor-pointer ${
                activeContinent === continent 
                  ? "bg-yellow-500 text-black font-extrabold shadow-md shadow-yellow-500/10" 
                  : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white border border-white/5"
              }`}
            >
              {continent}
            </button>
          ))}
        </div>
      </div>

      {/* SHINY TOP 3 PODIUM HERO BANNER CARDS */}
      {sortedTeams.length >= 3 && activeContinent === "Todos" && searchQuery === "" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* #2 Silver Podium Card */}
          {sortedTeams[1] && (
            <div className="relative group overflow-hidden bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-700 rounded-2xl p-6 flex flex-col justify-between items-center text-center shadow-lg hover:shadow-zinc-500/5 transition duration-300">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-zinc-400"></div>
              <div className="absolute right-4 top-4 text-xs font-mono font-black text-zinc-400 bg-white/5 border border-zinc-700/50 px-2 py-1 rounded-md">
                🥈 2º LUGAR
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="w-20 h-20 bg-zinc-800 border-2 border-zinc-405 hover:scale-105 transition rounded-2xl flex items-center justify-center overflow-hidden relative shadow-md">
                  {sortedTeams[1].logo.startsWith("http") ? (
                    <img src={sortedTeams[1].logo} alt={sortedTeams[1].name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl">{sortedTeams[1].logo}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-black tracking-tight text-zinc-200">{sortedTeams[1].name}</h3>
                  <p className="text-[10px] text-zinc-400 uppercase font-mono tracking-wider">{sortedTeams[1].continent}</p>
                </div>
              </div>
              
              <div className="w-full mt-4 bg-zinc-900 border border-zinc-800/80 p-2.5 rounded-xl flex items-center justify-around font-mono">
                <div>
                  <span className="text-[10px] block text-zinc-500">PONTOS</span>
                  <span className="text-md font-bold text-zinc-300">{sortedTeams[1].points}</span>
                </div>
                <div className="border-l border-zinc-800 h-6"></div>
                <div>
                  <span className="text-[10px] block text-zinc-500">TÍTULOS</span>
                  <span className="text-md font-bold text-zinc-100">{sortedTeams[1].titlesCount}</span>
                </div>
              </div>
            </div>
          )}

          {/* #1 Gold Podium Card with glowing animations */}
          {sortedTeams[0] && (
            <div className="relative group overflow-hidden bg-gradient-to-b from-yellow-950/20 via-zinc-950 to-zinc-950 border-2 border-yellow-500/50 rounded-2xl p-6 flex flex-col justify-between items-center text-center shadow-2xl hover:shadow-yellow-500/10 transition duration-300 animate-pulse relative scale-102">
              <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500"></div>
              <div className="absolute right-4 top-4 text-xs font-mono font-black text-yellow-405 bg-yellow-500/20 border border-yellow-500/40 px-2 py-1 rounded-md">
                🥇 TOP #1 CLUB
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="w-24 h-24 bg-yellow-500/10 border-2 border-yellow-400 hover:scale-105 transition rounded-2xl flex items-center justify-center overflow-hidden relative shadow-lg shadow-yellow-500/10">
                  {sortedTeams[0].logo.startsWith("http") ? (
                    <img src={sortedTeams[0].logo} alt={sortedTeams[0].name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-5xl">{sortedTeams[0].logo}</span>
                  )}
                  <div className="absolute bottom-1 right-1 bg-yellow-400 text-black text-[9px] font-black px-1 rounded">
                    #1
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-black tracking-tight text-yellow-350">{sortedTeams[0].name}</h3>
                  <p className="text-[10px] text-zinc-300 uppercase font-mono tracking-wider">{sortedTeams[0].continent}</p>
                </div>
              </div>
              
              <div className="w-full mt-4 bg-yellow-500/5 border border-yellow-500/20 p-2.5 rounded-xl flex items-center justify-around font-mono">
                <div>
                  <span className="text-[10px] block text-yellow-450">PONTOS</span>
                  <span className="text-lg font-black text-yellow-455">{sortedTeams[0].points}</span>
                </div>
                <div className="border-l border-yellow-500/20 h-6"></div>
                <div>
                  <span className="text-[10px] block text-zinc-400">TÍTULOS</span>
                  <span className="text-lg font-black text-white">{sortedTeams[0].titlesCount}</span>
                </div>
              </div>
            </div>
          )}

          {/* #3 Bronze Podium Card */}
          {sortedTeams[2] && (
            <div className="relative group overflow-hidden bg-gradient-to-b from-zinc-900 to-zinc-950 border border-amber-800/80 rounded-2xl p-6 flex flex-col justify-between items-center text-center shadow-lg hover:shadow-amber-700/5 transition duration-300">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-amber-600"></div>
              <div className="absolute right-4 top-4 text-xs font-mono font-black text-amber-500 bg-white/5 border border-amber-805/30 px-2 py-1 rounded-md">
                🥉 3º LUGAR
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="w-20 h-20 bg-zinc-800 border-2 border-amber-700 rounded-2xl flex items-center justify-center overflow-hidden relative shadow-md">
                  {sortedTeams[2].logo.startsWith("http") ? (
                    <img src={sortedTeams[2].logo} alt={sortedTeams[2].name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl">{sortedTeams[2].logo}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-black tracking-tight text-zinc-250">{sortedTeams[2].name}</h3>
                  <p className="text-[10px] text-zinc-400 uppercase font-mono tracking-wider">{sortedTeams[2].continent}</p>
                </div>
              </div>
              
              <div className="w-full mt-4 bg-zinc-900 border border-zinc-800/80 p-2.5 rounded-xl flex items-center justify-around font-mono">
                <div>
                  <span className="text-[10px] block text-zinc-500">PONTOS</span>
                  <span className="text-md font-bold text-zinc-300">{sortedTeams[2].points}</span>
                </div>
                <div className="border-l border-zinc-800 h-6"></div>
                <div>
                  <span className="text-[10px] block text-zinc-500">TÍTULOS</span>
                  <span className="text-md font-bold text-zinc-100">{sortedTeams[2].titlesCount}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MAIN RANKINGS LIST */}
      <div className="flex flex-col gap-4">
        
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-zinc-405 font-mono flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-yellow-500" /> Classificação de Clubes ({sortedTeams.length})
          </h2>
          <span className="text-[10px] font-bold text-zinc-400 font-mono">Critério: Pontos &gt; Títulos &gt; Alfabética</span>
        </div>

        {teams.length === 0 ? (
          <div className="bg-zinc-950/60 border border-white/10 rounded-2xl p-10 md:p-16 text-center text-zinc-400 flex flex-col items-center gap-4 max-w-lg mx-auto shadow-xl">
            <div className="w-16 h-16 bg-yellow-500/10 rounded-full flex items-center justify-center border border-yellow-500/20 text-yellow-400">
              <Trophy className="w-8 h-8 animate-pulse" />
            </div>
            <h3 className="text-md sm:text-lg font-black uppercase text-white tracking-wider font-display">Tabela Vazia</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-mono">
              Não há nenhum clube cadastrado no seu simulador. Adicione um time para começar a registrar títulos e subir no ranking!
            </p>
            <button 
              onClick={() => { setIsNewTeamOpen(true); audio.playClick(); }}
              className="mt-2 flex items-center gap-2 bg-gradient-to-tr from-yellow-500 to-amber-600 hover:from-yellow-450 hover:to-amber-550 text-black font-extrabold text-xs px-5 py-3 rounded-xl shadow-lg hover:shadow-yellow-500/15 transition active:scale-95 font-mono cursor-pointer uppercase"
            >
              <Plus className="w-4 h-4 text-black" />
              <span>Criar Meu Primeiro Time</span>
            </button>
          </div>
        ) : sortedTeams.length === 0 ? (
          <div className="bg-zinc-950 border border-white/5 rounded-2xl p-12 text-center text-zinc-500 flex flex-col items-center gap-3">
            <ShieldAlert className="w-12 h-12 text-zinc-600 animate-bounce" />
            <p className="text-sm">Nenhum clube encontrado com esses filtros de busca.</p>
            <button 
              onClick={() => { setSearchQuery(""); setActiveContinent("Todos"); audio.playClick(); }}
              className="text-xs text-yellow-400 font-semibold hover:underline"
            >
              Limpar filtros ativos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            <AnimatePresence mode="popLayout">
              {sortedTeams.map((team, index) => {
                const globalRankIdx = teams.findIndex(t => t.id === team.id);
                // Position calculation matching correct overall values
                const sortedRankIdx = sortedTeams.findIndex(t => t.id === team.id) + 1;
                
                let badgePrefix = "";
                let cardRingColor = "border-white/5";
                let indexBg = "bg-zinc-900";
                let indexTextColor = "text-zinc-400";

                if (sortedRankIdx === 1) {
                  badgePrefix = "🥇";
                  cardRingColor = "border-yellow-500/30 bg-yellow-500/2 bg-gradient-to-r";
                  indexBg = "bg-yellow-500 text-black";
                  indexTextColor = "text-black";
                } else if (sortedRankIdx === 2) {
                  badgePrefix = "🥈";
                  cardRingColor = "border-zinc-550/30 bg-zinc-500/2";
                  indexBg = "bg-zinc-400 text-black";
                  indexTextColor = "text-black";
                } else if (sortedRankIdx === 3) {
                  badgePrefix = "🥉";
                  cardRingColor = "border-amber-700/30 bg-amber-750/2";
                  indexBg = "bg-amber-700 text-white";
                  indexTextColor = "text-white";
                }

                // Bar width representation progress toward maximum point score
                const pointsProgressPercent = Math.min((team.points / maxScoreOverall) * 100, 100);

                const isComparing = compareList.some(c => c.id === team.id);

                return (
                  <motion.div
                    key={team.id}
                    layoutId={`team_card_${team.id}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    id={`team_card_${team.id}`}
                    className={`bg-zinc-950 border rounded-2xl p-4 md:p-6 flex flex-col gap-4 relative transition duration-200 group hover:border-white/10 ${cardRingColor}`}
                  >
                    {/* Top Row: Rank, Logo, Info, Points & Trash Delete Button */}
                    <div className="flex items-center justify-between gap-3">
                      
                      {/* Left: Position, Shield Logo & Name */}
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Position Indicator */}
                        <div className={`w-7 h-7 md:w-8 md:h-8 rounded-lg flex items-center justify-center font-black font-mono text-xs md:text-sm shadow-md shrink-0 ${indexBg} ${indexTextColor}`}>
                          {sortedRankIdx}
                        </div>

                        {/* Shield Logo container */}
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-zinc-900 border border-white/10 rounded-xl flex items-center justify-center overflow-hidden shrink-0">
                          {team.logo.startsWith("http") ? (
                            <img src={team.logo} alt={team.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-xl md:text-2xl">{team.logo}</span>
                          )}
                        </div>

                        <div className="overflow-hidden">
                          <h3 className="font-extrabold text-sm md:text-md text-white flex items-center gap-1 truncate">
                            {team.name}
                            {team.isDefault && (
                              <span className="text-[9px] font-bold tracking-tight bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1 py-0.5 rounded font-mono uppercase">OFICIAL</span>
                            )}
                          </h3>
                          <p className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider flex items-center gap-1 mt-0.5">
                            <Globe className="w-2.5 h-2.5 text-zinc-600" /> {team.continent}
                          </p>
                        </div>
                      </div>

                      {/* Right: Points counter & Delete button is always visible next to the score */}
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="font-mono bg-white/5 border border-white/10 px-2.5 py-1 md:px-3.5 md:py-1.5 rounded-xl text-right">
                          <span className="text-[8px] md:text-[10px] text-yellow-450 uppercase block font-black leading-none mb-0.5 font-sans">PTS</span>
                          <span className="text-xs md:text-sm font-black text-white">{team.points} pts</span>
                        </div>
                        
                        <button
                          onClick={() => handleDeleteTeam(team)}
                          title="Excluir clube do ranking"
                          className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-405 rounded-xl transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>

                    {/* Middle Row: Titles count & primary add Actions (stretching well on mobile) */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2.5 border-t border-white/5">
                      <div className="flex items-center gap-4 text-xs font-mono text-zinc-400 justify-between sm:justify-start">
                        <div>
                          <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-bold block leading-none mb-1">TOTAL DE TÍTULOS</span>
                          <span className="font-bold text-white block text-xs">{team.titlesCount} conquistas</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Compare Trigger */}
                        <button
                          onClick={() => handleToggleCompare(team)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition flex-1 sm:flex-initial justify-center ${
                            isComparing 
                              ? "bg-yellow-500 text-black border-yellow-550" 
                              : "bg-zinc-900 text-zinc-400 hover:text-white border-white/5 hover:border-white/10"
                          }`}
                        >
                          <PlusCircle className={`w-3.5 h-3.5 ${isComparing ? "rotate-45" : ""} transition duration-150`} />
                          <span className="text-[10px] md:text-xs">Comparar</span>
                        </button>

                        {/* Add Title Button */}
                        <button
                          onClick={() => {
                            setSelectedTeamForTitle(team);
                            setIsAddTitleOpen(true);
                            audio.playClick();
                          }}
                          className="flex items-center gap-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 text-yellow-400 font-extrabold text-[10px] md:text-xs px-3.5 py-1.5 rounded-lg cursor-pointer transition flex-1 sm:flex-initial justify-center"
                        >
                          <Trophy className="w-3.5 h-3.5 text-yellow-505" />
                          <span>+ Título</span>
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar of overall maximum points representer */}
                    <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden relative">
                      <div 
                        className={`absolute left-0 top-0 h-full rounded-full transition duration-500 ${
                          sortedRankIdx === 1 
                            ? "bg-gradient-to-r from-yellow-500 to-amber-500" 
                            : sortedRankIdx === 2 
                            ? "bg-gradient-to-r from-zinc-400 to-zinc-200" 
                            : sortedRankIdx === 3 
                            ? "bg-gradient-to-r from-amber-700 to-amber-500" 
                            : "bg-gradient-to-r from-teal-500 to-emerald-400"
                        }`}
                        style={{ width: `${pointsProgressPercent}%` }}
                      ></div>
                    </div>

                    {/* Titles History Showcase Tray */}
                    <div className="bg-zinc-900/60 p-3 rounded-xl border border-white/5">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Award className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider font-mono">Sala de Troféus do Campeão ({team.titlesHistory.length})</span>
                      </div>
                      
                      {team.titlesHistory.length === 0 ? (
                        <p className="text-[10px] filter saturate-50 text-zinc-550 font-mono italic">Ainda sem títulos conquistados neste simulador. Clique no botão de conquista acima para adicionar!</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {team.titlesHistory.map((title) => {
                            const optSelected = TITLE_OPTIONS.find(op => op.name === title.name);
                            const iconEmoji = optSelected ? optSelected.icon : "🏆";
                            return (
                              <div 
                                key={title.id}
                                className="group/item flex items-center gap-1.5 bg-zinc-950/80 border border-white/5 px-2 py-1 rounded-lg text-[10px] font-mono shadow-sm"
                              >
                                <span>{iconEmoji}</span>
                                <span className="font-bold text-zinc-100">{title.name}</span>
                                <span className="text-zinc-500 text-[9px] bg-white/5 px-1 rounded-sm">T{title.season} ({title.year})</span>
                                <span className="text-yellow-450 text-[9px] font-black">+{title.pointsAdded}</span>
                                
                                {/* Quick remove button within list */}
                                <button
                                  onClick={() => handleRemoveTitleRecord(team.id, team.name, title.id, title.pointsAdded, title.name)}
                                  className="opacity-100 md:opacity-0 md:group-hover/item:opacity-100 w-3.5 h-3.5 flex items-center justify-center text-red-400 hover:text-red-300 ml-1.5 leading-none text-center bg-red-500/10 md:bg-transparent rounded-full px-0.5"
                                  title="Remover título"
                                >
                                  ✕
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

      </div>

      {/* COMPARISON SLIDE DRAWER / MODAL DIALOG */}
      {showCompareModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-zinc-950 border border-white/10 rounded-2xl w-full max-w-4xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <h3 className="font-black text-md md:text-lg uppercase tracking-wider bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent font-display">Tabela de Comparação Direta</h3>
              </div>
              <button 
                onClick={() => setShowCompareModal(false)}
                className="p-1.5 bg-zinc-900 hover:bg-zinc-805 text-zinc-400 hover:text-white rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Comparison grid */}
            <div className={`grid grid-cols-1 md:grid-cols-${compareList.length} gap-4`}>
              {compareList.map((team) => (
                <div key={team.id} className="bg-zinc-900 border border-white/5 rounded-xl p-4 flex flex-col gap-4 text-center">
                  <div className="w-16 h-16 mx-auto bg-zinc-950 border border-white/10 rounded-full flex items-center justify-center overflow-hidden">
                    {team.logo.startsWith("http") ? (
                      <img src={team.logo} alt={team.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl">{team.logo}</span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-md">{team.name}</h4>
                    <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono block">{team.continent}</span>
                  </div>

                  {/* Highlights statistics comparing values */}
                  <div className="grid grid-cols-2 gap-2 font-mono">
                    <div className="bg-zinc-950 p-2 rounded-lg">
                      <span className="text-[9px] text-zinc-500 uppercase block">Pontuação</span>
                      <strong className="text-yellow-450 text-sm block">{team.points} pts</strong>
                    </div>
                    <div className="bg-zinc-950 p-2 rounded-lg">
                      <span className="text-[9px] text-zinc-500 uppercase block">Títulos</span>
                      <strong className="text-white text-sm block">{team.titlesCount} taças</strong>
                    </div>
                  </div>

                  {/* Trophies breakdown statistics count */}
                  <div className="bg-zinc-950 p-3 rounded-lg flex flex-col gap-1 text-left font-mono text-[10px]">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase block tracking-wider mb-1.5 border-b border-white/5 pb-1">Divisão de Conquistas</span>
                    {TITLE_OPTIONS.map(opt => {
                      const count = team.titlesHistory.filter(h => h.name === opt.name).length;
                      return (
                        <div key={opt.name} className="flex justify-between items-center text-[10px] leading-relaxed py-0.5">
                          <span className="text-zinc-300 font-medium">{opt.icon} {opt.name}</span>
                          <span className="text-white font-extrabold">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-end">
              <button
                onClick={() => { setCompareList([]); setShowCompareModal(false); }}
                className="text-xs text-red-400 font-bold hover:underline"
              >
                Limpar toda comparação
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD CUSTOM TEAM */}
      {isNewTeamOpen && (
        <div className="fixed inset-0 bg-black/85 z-[100] flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto">
          <div className="bg-zinc-950 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto my-auto">
            <button
              onClick={() => setIsNewTeamOpen(false)}
              className="absolute right-4 top-4 p-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="bg-yellow-500/10 p-2 rounded-xl border border-yellow-500/20">
                <Plus className="w-5 h-5 text-yellow-555" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm md:text-md uppercase tracking-wide font-display text-white">Criar Novo Clube Personalizado</h3>
                <p className="text-[11px] text-zinc-400">Adicione seu time favorito, de várzea ou fictício!</p>
              </div>
            </div>

            <form onSubmit={handleCreateTeam} className="flex flex-col gap-4">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-zinc-405 uppercase tracking-wider font-mono">Nome do Time</label>
                <input 
                   type="text"
                  required
                  placeholder="Ex: Santos FC, Real Madrid, Chelsea..."
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="bg-zinc-900 border border-white/10 p-3 rounded-xl text-xs text-white placeholder-zinc-500 w-full focus:outline-none focus:border-yellow-500 transition font-mono"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-zinc-405 uppercase tracking-wider font-mono">Continente / Região</label>
                <select
                  value={formContinent}
                  onChange={(e) => setFormContinent(e.target.value)}
                  className="bg-zinc-900 border border-white/10 p-3 rounded-xl text-xs text-white w-full focus:outline-none focus:border-yellow-500 font-mono"
                >
                  {continents.filter(c => c !== "Todos").map(cont => (
                    <option key={cont} value={cont}>{cont}</option>
                  ))}
                </select>
              </div>

              {/* Logo Select type selection tab */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-zinc-405 uppercase tracking-wider font-mono">Tipo de Escudo</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFormLogoType("preset")}
                    className={`p-2 rounded-lg text-[10px] font-bold tracking-mono text-center border font-mono ${formLogoType === "preset" ? "bg-yellow-500 text-black border-yellow-550" : "bg-zinc-900 text-zinc-400 border-white/5"}`}
                  >
                    Preset / Emoji
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormLogoType("url")}
                    className={`p-2 rounded-lg text-[10px] font-bold tracking-mono text-center border font-mono ${formLogoType === "url" ? "bg-yellow-500 text-black border-yellow-550" : "bg-zinc-900 text-zinc-400 border-white/5"}`}
                  >
                    Imagem Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormLogoType("upload")}
                    className={`p-2 rounded-lg text-[10px] font-bold tracking-mono text-center border font-mono ${formLogoType === "upload" ? "bg-yellow-500 text-black border-yellow-550" : "bg-zinc-900 text-zinc-400 border-white/5"}`}
                  >
                    Fazer Upload
                  </button>
                </div>
              </div>

              {/* Conditional Logo type renders */}
              {formLogoType === "preset" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-zinc-505 uppercase tracking-wider font-mono">Selecione um ícone padrão</label>
                  <div className="flex items-center gap-2 flex-wrap">
                    {PRESET_LOGOS.map(logo => (
                      <button
                        key={logo}
                        type="button"
                        onClick={() => { setFormLogoPreset(logo); audio.playClick(); }}
                        className={`w-10 h-10 rounded-xl bg-zinc-900 border text-xl flex items-center justify-center transition hover:scale-105 hover:bg-zinc-550/10 ${formLogoPreset === logo ? "border-yellow-500 ring-2 ring-yellow-500/20" : "border-white/5"}`}
                      >
                        {logo}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {formLogoType === "url" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-zinc-505 uppercase tracking-wider font-mono">Link URL do Brasão Oficial</label>
                  <input 
                    type="url"
                    placeholder="Ex: https://dominio.com/logo-time.png"
                    value={formLogoUrl}
                    onChange={(e) => setFormLogoUrl(e.target.value)}
                    className="bg-zinc-900 border border-white/10 p-3 rounded-xl text-xs text-white placeholder-zinc-500 w-full focus:outline-none focus:border-yellow-500 transition font-mono"
                  />
                </div>
              )}

              {formLogoType === "upload" && (
                <div className="bg-zinc-900/60 p-4 rounded-xl border border-white/5 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white font-mono">Carregar Escudo do Dispositivo</p>
                      <p className="text-[10px] text-zinc-505 font-mono">Imagens PNG ou JPG quadradas</p>
                    </div>
                    <Upload className="w-5 h-5 text-zinc-400" />
                  </div>
                  
                  <input 
                    type="file" 
                    onChange={handleLogoUpload}
                    accept="image/*"
                    className="text-xs text-zinc-400 bg-zinc-950 p-2 rounded-lg w-full border border-white/5 font-mono file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-yellow-500 file:text-black cursor-pointer"
                  />

                  {formBase64 && (
                    <div className="flex items-center gap-3 mt-1.5 p-2 bg-zinc-950 border border-white/5 rounded-lg">
                      <img src={formBase64} alt="Pre-visualização" className="w-10 h-10 object-cover rounded-lg border border-white/10 bg-zinc-900" />
                      <span className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Escudo carregado com sucesso
                      </span>
                    </div>
                  )}
                </div>
              )}

              {formError && (
                <p className="text-[11px] font-bold text-red-400 font-mono bg-red-500/10 p-2.5 rounded-lg border border-red-500/20">{formError}</p>
              )}

              <button
                type="submit"
                className="bg-yellow-500 hover:bg-yellow-455 text-black font-extrabold text-xs py-3 rounded-xl cursor-pointer shadow-lg active:scale-95 transition mt-2 font-mono uppercase tracking-wider"
              >
                Criar Time (Inicia com 0 Pontos)
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD CHAMPIONSHIP TITLE */}
      {isAddTitleOpen && selectedTeamForTitle && (
        <div className="fixed inset-0 bg-black/85 z-[100] flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto">
          <div className="bg-zinc-950 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto my-auto">
            <button
              onClick={() => {
                setIsAddTitleOpen(false);
                setSelectedTeamForTitle(null);
                audio.playClick();
              }}
              className="absolute right-4 top-4 p-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-zinc-900 border border-white/15 rounded-xl flex items-center justify-center overflow-hidden">
                {selectedTeamForTitle.logo.startsWith("http") ? (
                  <img src={selectedTeamForTitle.logo} alt={selectedTeamForTitle.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl">{selectedTeamForTitle.logo}</span>
                )}
              </div>
              <div>
                <h3 className="font-extrabold text-sm md:text-md uppercase tracking-wide font-display text-white">Adicionar Título Oficial</h3>
                <p className="text-[11px] text-zinc-450 truncate">Clube: {selectedTeamForTitle.name}</p>
              </div>
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-xl mb-4 text-xs flex justify-between items-center font-mono text-zinc-200">
              <span>Registrar na Temporada {currentSeason}</span>
              <span className="bg-yellow-500 text-black px-2 py-0.5 rounded text-[10px] font-black">ACTIVE</span>
            </div>

            {/* Sitema de Quantidade de Títulos */}
            <div className="bg-zinc-900 border border-white/5 p-3.5 rounded-xl mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest font-mono">Quantidade a Adicionar</span>
                <span className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 px-2.5 py-0.5 rounded-lg text-xs font-mono font-black">{titleQuantity}x</span>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTitleQuantity(prev => Math.max(1, prev - 1));
                    audio.playClick();
                  }}
                  className="w-10 h-10 shrink-0 bg-zinc-950 hover:bg-zinc-800 rounded-xl border border-white/10 flex items-center justify-center font-bold text-white transition active:scale-90 cursor-pointer text-lg"
                >
                  -
                </button>
                
                <div className="flex-1 flex gap-1.5 overflow-x-auto py-1 scrollbar-thin">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        setTitleQuantity(num);
                        audio.playClick();
                      }}
                      className={`w-8 h-8 rounded-lg text-xs font-black shrink-0 transition cursor-pointer ${
                        titleQuantity === num 
                          ? "bg-yellow-500 text-black shadow-lg shadow-yellow-500/20" 
                          : "bg-zinc-950 hover:bg-zinc-800 text-zinc-400 border border-white/5 hover:border-white/10"
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                
                <button
                  type="button"
                  onClick={() => {
                    setTitleQuantity(prev => Math.min(10, prev + 1));
                    audio.playClick();
                  }}
                  className="w-10 h-10 shrink-0 bg-zinc-950 hover:bg-zinc-800 rounded-xl border border-white/10 flex items-center justify-center font-bold text-white transition active:scale-90 cursor-pointer text-lg"
                >
                  +
                </button>
              </div>
              <p className="text-[9px] text-zinc-500 font-mono mt-2 text-center">
                Multiplica os pontos por {titleQuantity} e adicionará {titleQuantity} {titleQuantity === 1 ? 'conquista' : 'conquistas'} ao histórico.
              </p>
            </div>

            {/* List options */}
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest font-mono mb-2">Selecione o Campeonato conquistado:</p>
            
            <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
              {TITLE_OPTIONS.map((championship) => (
                <button
                  key={championship.name}
                  onClick={() => handleAddTitleToTeam(championship.name, championship.points)}
                  className="flex items-center justify-between p-3 bg-zinc-900 border border-white/5 hover:border-yellow-500/40 hover:bg-yellow-500/5 hover:-translate-y-0.5 rounded-xl transition text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl group-hover:scale-110 transition">{championship.icon}</span>
                    <div>
                      <span className="text-xs font-bold text-white block">{championship.name}</span>
                      <span className="text-[9px] text-zinc-500 font-mono">Ranking de Importância</span>
                    </div>
                  </div>
                  <strong className="text-yellow-450 font-mono text-xs font-black font-sans">+{championship.points} pts</strong>
                </button>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
              <span>* Os pontos sobem na classificação imediata</span>
              <span>Animações Ativas</span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: INTERACTIVE MATCH SIMULATOR */}
      {isMatchSimOpen && (
        <div className="fixed inset-0 bg-black/85 z-[100] flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto">
          <div className="bg-zinc-950 border border-white/10 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative my-auto max-h-[95vh] flex flex-col overflow-hidden">
            
            <button
              onClick={() => {
                setIsMatchSimOpen(false);
                if (!isSpectatorMode) {
                  setSimStatus("idle");
                  setSimTeamA(null);
                  setSimTeamB(null);
                  setDisplayedEvents([]);
                  fetch("/api/multidb/live-match", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ liveMatch: null })
                  }).catch(err => console.error("Error clearing live match", err));
                } else {
                  setIsSpectatorMode(false);
                  setSimStatus("idle");
                  setSimTeamA(null);
                  setSimTeamB(null);
                  setDisplayedEvents([]);
                }
                audio.playClick();
              }}
              className="absolute right-4 top-4 p-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white rounded-xl cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title */}
            <div className="flex items-center gap-3 border-b border-white/10 pb-4 shrink-0">
              <div className="bg-purple-500/10 p-2.5 rounded-xl border border-purple-500/20 text-purple-400 text-lg">
                {isSpectatorMode ? "📺" : "⚔️"}
              </div>
              <div>
                <h3 className="font-extrabold text-sm md:text-md uppercase tracking-wide font-display text-white">
                  {isSpectatorMode ? "Cabine de Transmissão FIFA (Espectador)" : "Simulador de Confrontos Diretos"}
                </h3>
                <p className="text-[11px] text-zinc-400 font-mono">
                  {isSpectatorMode 
                    ? `Acompanhando partida iniciada às ${matchHour}. Sincronizado com o servidor.` 
                    : "Escolha de forma dinâmica as equipes para duelarem e configure o alcance do confronto."
                  }
                </p>
              </div>
            </div>

            {/* Scrollable Container */}
            <div className="flex-1 overflow-y-auto py-4 space-y-6 scrollbar-thin">
              
              {/* STATUS IDLE: Team Selection State */}
              {simStatus === "idle" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Team A Picker */}
                    <div className="bg-zinc-900/60 p-4 rounded-xl border border-white/5 flex flex-col gap-3">
                      <label className="text-[10px] font-bold text-purple-400 uppercase tracking-wider font-mono">Time Mandante (Casa)</label>
                      <select
                        onChange={(e) => {
                          const t = teams.find(team => team.id === e.target.value);
                          setSimTeamA(t || null);
                          audio.playClick();
                        }}
                        value={simTeamA?.id || ""}
                        className="bg-zinc-950 border border-white/10 p-3 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500 font-mono w-full"
                      >
                        <option value="">-- Escolher Time A --</option>
                        {teams.map(t => (
                          <option key={t.id} value={t.id}>{t.logo} {t.name} ({t.points} pts)</option>
                        ))}
                      </select>

                      {simTeamA ? (
                        <div className="flex items-center gap-3 p-3 bg-zinc-950/60 rounded-xl border border-white/5 mt-1">
                          <span className="text-3xl">{simTeamA.logo}</span>
                          <div>
                            <span className="text-xs font-black text-white block">{simTeamA.name}</span>
                            <span className="text-[10px] text-zinc-400 font-mono uppercase">{simTeamA.continent} • {simTeamA.points} pts</span>
                          </div>
                        </div>
                      ) : (
                        <div className="h-16 border border-dashed border-white/5 rounded-xl flex items-center justify-center text-xs text-zinc-500 italic mt-1 bg-zinc-950/20 font-mono">
                          Nenhum time selecionado
                        </div>
                      )}
                    </div>

                    {/* Team B Picker */}
                    <div className="bg-zinc-900/60 p-4 rounded-xl border border-white/5 flex flex-col gap-3">
                      <label className="text-[10px] font-bold text-pink-400 uppercase tracking-wider font-mono">Time Visitante</label>
                      <select
                        onChange={(e) => {
                          const t = teams.find(team => team.id === e.target.value);
                          setSimTeamB(t || null);
                          audio.playClick();
                        }}
                        value={simTeamB?.id || ""}
                        className="bg-zinc-950 border border-white/10 p-3 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500 font-mono w-full"
                      >
                        <option value="">-- Escolher Time B --</option>
                        {teams.map(t => (
                          <option key={t.id} value={t.id}>{t.logo} {t.name} ({t.points} pts)</option>
                        ))}
                      </select>

                      {simTeamB ? (
                        <div className="flex items-center gap-3 p-3 bg-zinc-950/60 rounded-xl border border-white/5 mt-1">
                          <span className="text-3xl">{simTeamB.logo}</span>
                          <div>
                            <span className="text-xs font-black text-white block">{simTeamB.name}</span>
                            <span className="text-[10px] text-zinc-400 font-mono uppercase">{simTeamB.continent} • {simTeamB.points} pts</span>
                          </div>
                        </div>
                      ) : (
                        <div className="h-16 border border-dashed border-white/5 rounded-xl flex items-center justify-center text-xs text-zinc-500 italic mt-1 bg-zinc-950/20 font-mono">
                          Nenhum time selecionado
                        </div>
                      )}
                    </div>
                  </div>

                  {simTeamA && simTeamB && simTeamA.id === simTeamB.id && (
                    <p className="text-[11px] font-bold text-red-400 bg-red-500/10 p-3 rounded-xl text-center border border-red-500/15 font-mono">
                      Erro: Selecione times diferentes para simular o jogo!
                    </p>
                  )}

                  {/* VISIBILIDADE TABS (Pública ou Privada) */}
                  <div className="bg-zinc-900/60 p-4 rounded-xl border border-white/5 space-y-3">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest font-mono block">👁️ Alcance do Confronto (Multiplayer)</label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => { setSimVisibility("public"); audio.playClick(); }}
                        className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition border cursor-pointer ${
                          simVisibility === "public"
                            ? "bg-purple-500/15 border-purple-500/35 text-purple-350 shadow"
                            : "bg-zinc-950/50 border-white/5 text-zinc-450 hover:text-zinc-300"
                        }`}
                      >
                        👥 Para todos verem
                      </button>
                      <button
                        type="button"
                        onClick={() => { setSimVisibility("private"); audio.playClick(); }}
                        className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition border cursor-pointer ${
                          simVisibility === "private"
                            ? "bg-pink-500/15 border-pink-500/35 text-pink-350 shadow"
                            : "bg-zinc-950/50 border-white/5 text-zinc-450 hover:text-zinc-300"
                        }`}
                      >
                        🔐 Apenas para mim ver
                      </button>
                    </div>
                    <p className="text-[9px] text-zinc-500 font-mono leading-tight">
                      {simVisibility === "public"
                        ? "🌍 Partida Pública: Todos na rede verão o placar em tempo real e poderão acompanhar a simulação minuto-a-minuto."
                        : "🔒 Partida Privada: Aparecerá no painel geral apenas como \"Partida Privada Ocorrendo\". Outros poderão clicar para assistir, examinar os times e acompanhar o andamento privadamente."
                      }
                    </p>
                  </div>

                  <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/5 text-xs space-y-2 text-zinc-400 font-mono leading-relaxed">
                    <p className="font-bold text-zinc-350">💡 Como funciona a simulação?</p>
                    <p>O simulador roda um roteiro totalmente dinâmico com até 12 eventos cruciais aleatórios. Gols ⚽, cartões vermelhos 🟥, amarelos 🟨, faltas duras e lances quase convertidos são exibidos em ordem cronológica de minuto-a-minuto!</p>
                    <p>Ao término dos 90 minutos de jogo, some os pontos do clássico diretamente à tabela do ranking oficial (+100 PTS para vitória, +30 PTS para empate!).</p>
                  </div>

                  <button
                    onClick={startFootballMatchSimulation}
                    disabled={!simTeamA || !simTeamB || simTeamA.id === simTeamB.id}
                    className="w-full py-3.5 bg-gradient-to-tr from-purple-600 to-pink-500 hover:from-purple-500 hover:to-pink-400 disabled:opacity-40 disabled:pointer-events-none text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg hover:shadow-purple-500/10 transition active:scale-95 font-mono cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>⚔️ Simular Partida Agora</span>
                  </button>
                </div>
              )}

              {/* STATUS SIMULATING & FINISHED: Play Screen Scoreboard */}
              {(simStatus === "simulating" || simStatus === "finished") && simTeamA && simTeamB && (
                <div className="space-y-6">
                  
                  {/* Scoreboard Display */}
                  <div className="bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                    
                    <div className="absolute inset-0 bg-[radial-gradient(#1f1f2e_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none"></div>

                    <div className="flex items-center justify-between gap-1 relative z-10">
                      
                      {/* Left: Mandante Team A display */}
                      <div className="flex-1 flex flex-col items-center text-center">
                        <div className="w-16 h-16 bg-zinc-950 border border-purple-500/20 rounded-2xl flex items-center justify-center text-4xl shadow-md">
                          {simTeamA.logo.startsWith("http") ? (
                            <img src={simTeamA.logo} alt="" className="w-full h-full object-cover rounded-2xl" />
                          ) : (
                            <span>{simTeamA.logo}</span>
                          )}
                        </div>
                        <span className="text-xs font-black text-white mt-2 block truncate w-full px-1">{simTeamA.name}</span>
                        <span className="text-[8px] text-zinc-550 font-mono tracking-wider">MANDANTE</span>
                      </div>

                      {/* Middle: Score & Clock display */}
                      <div className="flex flex-col items-center justify-center text-center px-2">
                        {/* Match minute indicator */}
                        <div className="bg-purple-900/40 border border-purple-500/30 text-purple-300 font-mono px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1 mb-2">
                          <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span>
                          <span>TEMPO: {simClock}'</span>
                        </div>

                        {/* Huge score digits */}
                        <div className="flex items-center gap-4 text-white font-mono text-3xl md:text-4xl font-black tracking-tight select-none">
                          <span className="bg-zinc-950 px-3 py-1 rounded-xl border border-white/5 min-w-[45px] text-center">{simGoalsA}</span>
                          <span className="text-zinc-650">x</span>
                          <span className="bg-zinc-950 px-3 py-1 rounded-xl border border-white/5 min-w-[45px] text-center">{simGoalsB}</span>
                        </div>

                        {/* Status text */}
                        <span className="text-[8px] text-zinc-400 font-mono uppercase font-bold tracking-widest mt-2 block">
                          {simStatus === "simulating" ? "⚽ Transmissão Ao Vivo" : "🏁 FIM DE PAPO"}
                        </span>
                      </div>

                      {/* Right: Visitante Team B display */}
                      <div className="flex-1 flex flex-col items-center text-center">
                        <div className="w-16 h-16 bg-zinc-950 border border-pink-500/20 rounded-2xl flex items-center justify-center text-4xl shadow-md">
                          {simTeamB.logo.startsWith("http") ? (
                            <img src={simTeamB.logo} alt="" className="w-full h-full object-cover rounded-2xl" />
                          ) : (
                            <span>{simTeamB.logo}</span>
                          )}
                        </div>
                        <span className="text-xs font-black text-white mt-2 block truncate w-full px-1">{simTeamB.name}</span>
                        <span className="text-[8px] text-zinc-550 font-mono tracking-wider">VISITANTE</span>
                      </div>

                    </div>
                  </div>

                  {/* Controllers */}
                  <div className="flex justify-between items-center gap-3 bg-zinc-900/60 p-3 rounded-xl border border-white/5">
                    {isSpectatorMode ? (
                      <div className="flex items-center justify-between w-full gap-3">
                        <div className="flex items-center gap-2 pl-1.5">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                          <span className="text-[10px] uppercase font-mono text-zinc-450 font-bold">
                            {simStatus === "simulating" 
                              ? "📺 Transmissão ao vivo ativa pelo servidor..." 
                              : "🏁 Partida concluída pelo anfitrião!"
                            }
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setIsMatchSimOpen(false);
                            setIsSpectatorMode(false);
                            setSimStatus("idle");
                            setSimTeamA(null);
                            setSimTeamB(null);
                            setDisplayedEvents([]);
                            audio.playClick();
                          }}
                          className="px-4 py-2.5 bg-zinc-950 border border-white/10 hover:bg-zinc-855 text-zinc-300 font-extrabold text-[10px] uppercase rounded-xl transition font-mono whitespace-nowrap cursor-pointer hover:border-white/20 active:scale-95"
                        >
                          Sair da Cabine ❌
                        </button>
                      </div>
                    ) : simStatus === "simulating" ? (
                      <>
                        <span className="text-[10px] font-mono text-zinc-400 flex items-center gap-2 pl-2">
                          <span className="w-2 h-2 bg-purple-500 rounded-full animate-ping"></span>
                          O clássico está emocionante, atenção...
                        </span>
                        
                        <button
                          onClick={skipSimulationToEnd}
                          className="px-4 py-2 bg-zinc-950 border border-white/10 hover:bg-zinc-850 hover:text-white text-zinc-300 font-bold text-xs rounded-xl transition font-mono whitespace-nowrap cursor-pointer hover:border-white/20"
                        >
                          Pular para o Fim ⏩
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={applyMatchPointsToDb}
                          disabled={ptsApplied}
                          className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase flex items-center justify-center gap-2 transition font-mono text-center cursor-pointer ${
                            ptsApplied 
                              ? "bg-zinc-900 text-zinc-500 border border-white/5 cursor-not-allowed" 
                              : "bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-450 hover:to-teal-350 text-black shadow-lg"
                          }`}
                        >
                          {ptsApplied ? "✓ Pontos creditados no ranking!" : "🏆 Atualizar Tabela de Classificação"}
                        </button>

                        <button
                          onClick={() => {
                            setSimStatus("idle");
                            setSimTeamA(null);
                            setSimTeamB(null);
                            setDisplayedEvents([]);
                            audio.playClick();
                            // Clear live simulation from server DB
                            fetch("/api/multidb/live-match", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ liveMatch: null })
                            }).catch(err => console.error("Error clearing live match Sync", err));
                          }}
                          className="px-4 py-3 bg-zinc-950 border border-white/10 hover:bg-zinc-850 text-zinc-300 font-bold text-xs rounded-xl transition font-mono whitespace-nowrap cursor-pointer hover:border-white/20"
                        >
                          Novo Desafio ⚔️
                        </button>
                      </>
                    )}
                  </div>

                  {/* Direct Match Logs Timeline / Ticker */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider font-mono block pl-1">
                      Eventos Críticos da Partida (Linha do Tempo)
                    </span>
                    
                    <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-4 min-h-[160px] max-h-[300px] overflow-y-auto space-y-3 scrollbar-thin flex flex-col">
                      <AnimatePresence initial={false}>
                        {displayedEvents.map((evt, idx) => {
                          let itemColor = "border-white/5 bg-zinc-950/40 text-zinc-300";
                          let badgeEmoji = "🎤";

                          if (evt.type.includes("goal")) {
                            itemColor = "border-emerald-500/30 bg-emerald-500/5 text-emerald-350 font-extrabold";
                            badgeEmoji = "⚽";
                          } else if (evt.type.includes("red")) {
                            itemColor = "border-red-500/30 bg-red-500/5 text-red-400 font-bold";
                            badgeEmoji = "🟥";
                          } else if (evt.type.includes("yellow")) {
                            itemColor = "border-yellow-500/30 bg-yellow-500/5 text-yellow-350 font-bold";
                            badgeEmoji = "🟨";
                          } else if (evt.type.includes("miss")) {
                            itemColor = "border-pink-500/15 bg-pink-500/2 text-pink-300";
                            badgeEmoji = "😱";
                          } else if (evt.type === "start" || evt.type === "end" || evt.type === "half") {
                            itemColor = "border-purple-500/20 bg-purple-500/2 text-purple-300 font-bold";
                            badgeEmoji = "⏱️";
                          }

                          return (
                            <motion.div
                              key={`${evt.minute}_${idx}`}
                              initial={{ opacity: 0, x: -20, height: 0 }}
                              animate={{ opacity: 1, x: 0, height: "auto" }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              transition={{ type: "spring", stiffness: 350, damping: 25 }}
                              className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs font-mono select-text ${itemColor}`}
                            >
                              <span className="text-sm select-none shrink-0">{badgeEmoji}</span>
                              <div className="space-y-0.5">
                                <p className="leading-relaxed">{evt.commentary}</p>
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>

                      {displayedEvents.length === 0 && (
                        <div className="flex-1 flex flex-col items-center justify-center text-center text-zinc-550 italic text-xs font-mono py-8">
                          O pontapé inicial vai acontecer a qualquer momento...
                        </div>
                      )}
                    </div>
                  </div>

                  {/* DESIGNED SPEC-VIEW RENDER: "Conseguir Ver o Time" */}
                  <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/5 space-y-3">
                    <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider font-mono block pl-0.5">
                      🔎 Ficha Técnica do Confronto ({simTeamA.name} vs {simTeamB.name}) - Detalhes dos Times
                    </span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {/* Mandante Stats card */}
                      <div className="bg-zinc-950/70 p-3.5 rounded-xl border border-purple-500/10 space-y-2 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                            <span className="text-xl shrink-0">{simTeamA.logo}</span>
                            <div className="min-w-0">
                              <span className="text-xs font-black text-white block truncate">{simTeamA.name}</span>
                              <span className="text-[9px] text-zinc-500 uppercase font-mono">{simTeamA.continent}</span>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-y-1.5 gap-x-1 text-[10px] text-zinc-400 font-mono pt-2">
                            <div>Pontos:</div>
                            <div className="text-right font-black text-purple-300">{simTeamA.points} pts</div>
                            <div>Continente:</div>
                            <div className="text-right text-zinc-350 truncate">{simTeamA.continent}</div>
                            <div>Qtd Títulos:</div>
                            <div className="text-right text-yellow-405 font-black">{simTeamA.titles?.length || 0}</div>
                          </div>
                        </div>
                        {simTeamA.titles && simTeamA.titles.length > 0 && (
                          <div className="pt-2 border-t border-white/5 mt-2">
                            <span className="text-[8px] font-bold text-zinc-500 uppercase block mb-1">Galeria de Títulos:</span>
                            <div className="flex flex-wrap gap-1">
                              {simTeamA.titles.slice(0, 3).map((t, idx) => (
                                <span key={idx} className="bg-zinc-900 border border-white/10 text-[8px] px-1.5 py-0.5 rounded text-yellow-400 font-mono" title={`${t.name} (${t.year})`}>
                                  🏆 {t.name.split(" ")[0]}
                                </span>
                              ))}
                              {simTeamA.titles.length > 3 && (
                                <span className="text-[8px] text-zinc-550 pt-0.5 font-mono">+{simTeamA.titles.length - 3} mais</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Visitante Stats card */}
                      <div className="bg-zinc-950/70 p-3.5 rounded-xl border border-pink-500/10 space-y-2 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                            <span className="text-xl shrink-0">{simTeamB.logo}</span>
                            <div className="min-w-0">
                              <span className="text-xs font-black text-white block truncate">{simTeamB.name}</span>
                              <span className="text-[9px] text-zinc-500 uppercase font-mono">{simTeamB.continent}</span>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-y-1.5 gap-x-1 text-[10px] text-zinc-400 font-mono pt-2">
                            <div>Pontos:</div>
                            <div className="text-right font-black text-pink-300">{simTeamB.points} pts</div>
                            <div>Continente:</div>
                            <div className="text-right text-zinc-350 truncate">{simTeamB.continent}</div>
                            <div>Qtd Títulos:</div>
                            <div className="text-right text-yellow-405 font-black">{simTeamB.titles?.length || 0}</div>
                          </div>
                        </div>
                        {simTeamB.titles && simTeamB.titles.length > 0 && (
                          <div className="pt-2 border-t border-white/5 mt-2">
                            <span className="text-[8px] font-bold text-zinc-500 uppercase block mb-1">Galeria de Títulos:</span>
                            <div className="flex flex-wrap gap-1">
                              {simTeamB.titles.slice(0, 3).map((t, idx) => (
                                <span key={idx} className="bg-zinc-900 border border-white/10 text-[8px] px-1.5 py-0.5 rounded text-yellow-400 font-mono" title={`${t.name} (${t.year})`}>
                                  🏆 {t.name.split(" ")[0]}
                                </span>
                              ))}
                              {simTeamB.titles.length > 3 && (
                                <span className="text-[8px] text-zinc-550 pt-0.5 font-mono">+{simTeamB.titles.length - 3} more</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              )}

            </div>

            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[9px] text-zinc-550 font-mono shrink-0">
              <span>* Simulador FIFA Match Arena v1.2</span>
              <span>Sincronização Multiplayer</span>
            </div>
            
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRMATION OVERLAYS */}
      
      {/* 1. DELETE TEAM DIALOG */}
      {teamToDelete && (
        <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-zinc-950 border border-red-500/20 rounded-2xl w-full max-w-sm p-6 shadow-2xl relative text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20 text-red-405">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-md font-black uppercase text-white mb-2">Excluir Clube?</h3>
            <p className="text-xs text-zinc-400 mb-6 font-mono leading-relaxed">
              Você tem certeza que quer excluir permanentemente o clube <strong className="text-white">"{teamToDelete.name}"</strong>? Esta ação não pode ser desfeita.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setTeamToDelete(null)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-xs font-bold text-zinc-350 hover:bg-zinc-800 transition uppercase tracking-wider font-mono"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDeleteTeamAction}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-bold text-white transition uppercase tracking-wider font-mono animate-pulse"
              >
                Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. RESET CHART DIALOG */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-zinc-950 border border-yellow-500/25 rounded-2xl w-full max-w-sm p-6 shadow-2xl relative text-center">
            <div className="w-16 h-16 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-yellow-500/20 text-yellow-405">
              <RotateCcw className="w-8 h-8 animate-spin" style={{ animationDuration: "3s" }} />
            </div>
            <h3 className="text-md font-black uppercase text-white mb-2">Resetar Classificação?</h3>
            <p className="text-xs text-zinc-450 mb-6 leading-relaxed font-mono">
              Deseja redefinir os dados dos clubes para o padrão histórico? Isso excluirá seus times manuais e resetará todos os pontos ao padrão inicial vazio.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-xs font-bold text-zinc-350 hover:bg-zinc-805 transition uppercase tracking-wider font-mono"
              >
                Voltar
              </button>
              <button
                onClick={confirmResetAction}
                className="flex-1 py-2.5 rounded-xl bg-yellow-500 hover:bg-yellow-455 text-xs font-black text-black transition uppercase tracking-wider font-mono"
              >
                Resetar Tudo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. NEW SEASON NOTIFICATION FLOATER */}
      {newSeasonNotification !== null && (
        <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
          <div className="bg-zinc-950 border border-emerald-500/25 rounded-2xl w-full max-w-sm p-6 shadow-2xl text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-emerald-500 to-teal-400"></div>
            <div className="w-20 h-20 bg-emerald-500/15 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-400 border border-emerald-500/20">
              <Trophy className="w-10 h-10 animate-pulse text-emerald-350" />
            </div>
            <h3 className="text-md font-black uppercase text-emerald-400 mb-2 font-display">🏆 Nova Temporada!</h3>
            <p className="text-xs text-zinc-300 font-mono mb-6 leading-relaxed">
              Bem-vindo à <strong className="text-white text-md">Temporada {newSeasonNotification}</strong>!<br />Todas as conquistas de títulos a partir de agora serão registradas sob este ciclo.
            </p>
            <button
              onClick={() => setNewSeasonNotification(null)}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-xs font-black text-black transition uppercase tracking-wider font-mono"
            >
              Iniciar Campeonato
            </button>
          </div>
        </div>
      )}

      {/* 4. DELETE TITLE RECORD DIALOG */}
      {titleToRemove && (
        <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 backdrop-blur-md font-mono">
          <div className="bg-zinc-950 border border-red-500/25 rounded-2xl w-full max-w-sm p-6 shadow-2xl text-center relative">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20 text-red-500">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-sm font-black uppercase text-white mb-2">Remover Conquista?</h3>
            <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
              Deseja remover a conquista <strong className="text-white">"{titleToRemove.titleName}"</strong> do clube <strong className="text-white">"{titleToRemove.teamName}"</strong> e descontar os <strong className="text-yellow-450">-{titleToRemove.pointsAdded}</strong> pontos deste título?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setTitleToRemove(null)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-xs font-bold text-zinc-350 hover:bg-zinc-800 transition uppercase tracking-wider"
              >
                Voltar
              </button>
              <button
                onClick={confirmRemoveTitleAction}
                className="flex-1 py-2.5 rounded-xl bg-red-650 hover:bg-red-700 text-xs font-bold text-white transition uppercase tracking-wider"
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. GENERIC CUSTOM ALERT TOAST */}
      {customAlert !== null && (
        <div className="fixed inset-0 bg-black/85 z-[100] flex items-center justify-center p-4 backdrop-blur-sm font-mono">
          <div className="bg-zinc-950 border border-yellow-500/20 rounded-2xl w-full max-w-sm p-6 shadow-2xl text-center relative">
            <div className="w-12 h-12 bg-yellow-500/15 rounded-full flex items-center justify-center mx-auto mb-3 border border-yellow-500/30 text-yellow-405">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-xs font-black uppercase text-yellow-500 tracking-wider mb-2">Aviso do Sistema</h3>
            <p className="text-xs text-zinc-300 mb-5 leading-normal">{customAlert}</p>
            <button
              onClick={() => setCustomAlert(null)}
              className="w-full py-2 rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-805 text-xs font-bold text-white transition uppercase"
            >
              Ok, entendi
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
