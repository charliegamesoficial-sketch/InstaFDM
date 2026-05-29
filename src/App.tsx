import React from "react";
import Navigation from "./components/Navigation";
import ReelsFeed from "./components/ReelsFeed";
import ProfileView from "./components/ProfileView";
import RankingsView from "./components/RankingsView";
import TeamRankingsView from "./components/TeamRankingsView";
import TrendsDashboard from "./components/TrendsDashboard";
import NotificationsView from "./components/NotificationsView";
import CreatePostModal from "./components/CreatePostModal";
import Onboarding from "./components/Onboarding";
import UserProfileModal from "./components/UserProfileModal";
import ChatsView from "./components/ChatsView";
import ShopView from "./components/ShopView";
import SearchView from "./components/SearchView";
import { Profile } from "./types";
import { 
  initializeDb, 
  getActiveProfile, 
  getNotifications, 
  markNotificationsAsRead,
  getProfiles,
  saveProfiles
} from "./utils/mockDb";
import { audio } from "./utils/audioHelper";

export default function App() {
  const [activeProfile, setActiveProfile] = React.useState<Profile | null>(null);
  const [isGuestMode, setIsGuestMode] = React.useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("fame_sim_guest_mode") === "true";
    }
    return false;
  });
  const [currentTab, setTab] = React.useState<string>("feed");
  const [isCreateOpen, setIsCreateOpen] = React.useState<boolean>(false);
  const [unreadCount, setUnreadCount] = React.useState<number>(0);
  const [visitedProfileUsername, setVisitedProfileUsername] = React.useState<string | null>(null);
  const [chatPartnerId, setChatPartnerId] = React.useState<string | null>(null);

  // Initialize database once on mount
  React.useEffect(() => {
    initializeDb();
    const active = getActiveProfile();
    setActiveProfile(active);
    
    // Calculate initial notifications count
    const alerts = getNotifications();
    setUnreadCount(alerts.filter(a => !a.read).length);

    const handleSync = () => {
      const active = getActiveProfile();
      setActiveProfile(active);
      const alerts = getNotifications();
      setUnreadCount(alerts.filter(a => !a.read).length);
      setIsGuestMode(localStorage.getItem("fame_sim_guest_mode") === "true");
    };

    const handleSwitchTabEvent = (e: any) => {
      const { tab, postId, visitedUsername, partnerId } = e.detail || {};
      if (tab) {
        setTab(tab);
      }
      if (partnerId) {
        setChatPartnerId(partnerId);
      }
      if (visitedUsername) {
        setVisitedProfileUsername(visitedUsername);
      }
    };

    window.addEventListener("fame_sim_db_sync", handleSync);
    window.addEventListener("fame_sim_switch_tab", handleSwitchTabEvent);
    
    return () => {
      window.removeEventListener("fame_sim_db_sync", handleSync);
      window.removeEventListener("fame_sim_switch_tab", handleSwitchTabEvent);
    };
  }, []);

  // Recalculating notification triggers
  const handleStatsChanged = () => {
    const active = getActiveProfile();
    setActiveProfile(active);
    
    // Refresh alerts count
    const alerts = getNotifications();
    setUnreadCount(alerts.filter(a => !a.read).length);
    setIsGuestMode(localStorage.getItem("fame_sim_guest_mode") === "true");
  };

  const handleProfileSwitched = () => {
    const active = getActiveProfile();
    setActiveProfile(active);
    if (active) {
      localStorage.setItem("fame_sim_guest_mode", "false");
      setIsGuestMode(false);
    }
    handleStatsChanged();
  };

  const handleTabChange = (tab: string) => {
    setTab(tab);
    if (tab === "notifications") {
      setUnreadCount(0); // clear on enter
      // Trigger database alerts read
      markNotificationsAsRead();
    }
  };

  const renderActiveTab = () => {
    switch (currentTab) {
      case "feed":
        return (
          <ReelsFeed 
            activeProfile={activeProfile} 
            onStatsChanged={handleStatsChanged} 
            onViewProfile={(username) => { setVisitedProfileUsername(username); audio.playClick(); }}
            onNavigateToTab={handleTabChange}
          />
        );
      case "profile":
        return (
          <ProfileView 
            activeProfile={activeProfile} 
            onProfileChanged={handleProfileSwitched} 
          />
        );
      case "rankings":
        return (
          <RankingsView 
            activeProfile={activeProfile} 
            onProfileSwitched={handleProfileSwitched} 
            onViewProfile={(username) => { setVisitedProfileUsername(username); audio.playClick(); }}
          />
        );
      case "team-rankings":
        return (
          <TeamRankingsView />
        );
      case "trends":
        return (
          <TrendsDashboard 
            activeProfile={activeProfile} 
          />
        );
      case "notifications":
        return (
          <NotificationsView />
        );
      case "search":
        return (
          <SearchView
            activeProfile={activeProfile}
            onProfileSwitched={handleProfileSwitched}
            onViewProfile={(username) => { setVisitedProfileUsername(username); audio.playClick(); }}
            onSendMessage={(partnerId) => {
              setChatPartnerId(partnerId);
              setTab("chats");
            }}
          />
        );
      case "chats":
        return (
          <ChatsView 
            activeProfile={activeProfile} 
            initialPartnerId={chatPartnerId} 
            onClearInitialPartner={() => setChatPartnerId(null)}
          />
        );
      case "shop":
        return (
          <ShopView activeProfile={activeProfile} onProfileChanged={handleProfileSwitched} />
        );
      default:
        return (
          <ReelsFeed 
            activeProfile={activeProfile} 
            onStatsChanged={handleStatsChanged} 
            onViewProfile={(username) => { setVisitedProfileUsername(username); audio.playClick(); }}
            onNavigateToTab={handleTabChange}
          />
        );
    }
  };

  return (
    <div className="min-h-screen text-white relative flex flex-col font-sans select-none overflow-x-hidden antialiased">
      {/* Frosted Glass theme background aurora blobs */}
      <div className="aurora-bg" />

      {!activeProfile && !isGuestMode ? (
        <Onboarding
          onProfileCreated={handleProfileSwitched}
          onEnterAsGuest={() => {
            localStorage.setItem("fame_sim_guest_mode", "true");
            setIsGuestMode(true);
            audio.playClick();
          }}
        />
      ) : (
        <>
          {/* Dynamic shell navigation bars */}
          <Navigation
            currentTab={currentTab}
            setTab={handleTabChange}
            activeProfile={activeProfile}
            onProfileSwitched={handleProfileSwitched}
            unreadCount={unreadCount}
            openCreateModal={() => { setIsCreateOpen(true); audio.playClick(); }}
          />

          {/* Main viewport rendering pages */}
          <main className="flex-1 w-full relative z-10">
            {renderActiveTab()}
          </main>

          {/* Slide posting creator modal */}
          <CreatePostModal
            activeProfile={activeProfile}
            isOpen={isCreateOpen}
            onClose={() => setIsCreateOpen(false)}
            onPostCreated={handleProfileSwitched}
          />

          {/* Visited Multi-user Account Overlay Modal Sheet */}
          {visitedProfileUsername && (
            <UserProfileModal 
              username={visitedProfileUsername}
              activeProfile={activeProfile}
              onClose={() => setVisitedProfileUsername(null)}
            />
          )}
        </>
      )}
    </div>
  );
}
