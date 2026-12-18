import { useState } from 'react';
import { Home } from './components/Home';
import { Stats } from './components/Stats';
import { AISystem } from './components/AISystem';
import { MissionGenerator } from './components/MissionGenerator';
import { MemoryBank } from './components/MemoryBank';
import { Profile } from './components/Profile';
import { MissionsList } from './components/MissionsList';
import { MissionDetails } from './components/MissionDetails';

import { AIOmniChat } from './components/AIOmniChat';
import { ChatHistory } from './components/ChatHistory';
import { Notes } from './components/Notes';
import { BottomNav } from './components/BottomNav';
import { Onboarding } from './components/Onboarding';
import { PhysicsSandbox } from './components/PhysicsSandbox';
import { AnimatePresence, motion } from 'motion/react';
import { GameProvider, useGame } from './context/GameContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginScreen } from './components/LoginScreen';
import { playSound } from './utils/audio';
import { InteractiveQuiz } from './components/InteractiveQuiz';
import { QuizConfigurator } from './components/QuizConfigurator';
import { QuizHub } from './components/QuizHub';
import { MasteryDashboard } from './components/MasteryDashboard';
import { MistakeBook } from './components/MistakeBook';

import { SystemNoticeBanner } from './components/SystemNoticeBanner';
import { NotificationsPanel } from './components/NotificationsPanel';

function AppContent() {
  const { user, loading } = useAuth();
  const { isOnboarding, activeQuiz, quizConfig, setCanvasData, setActiveSessionId } = useGame();
  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedMission, setSelectedMission] = useState<number | string | null>(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const [chatInitialPrompt, setChatInitialPrompt] = useState<string | null>(null);
  const [chatInitialMode, setChatInitialMode] = useState<string | null>(null);

  const handleNavigate = (screen: string, options?: { prompt?: string; mode?: string; sessionId?: string; newChat?: boolean }) => {
    playSound('navigate');
    setChatInitialPrompt(options?.prompt || null);
    setChatInitialMode(options?.mode || null);
    if (options?.sessionId !== undefined) {
      setActiveSessionId(options.sessionId);
    } else if (options?.newChat) {
      setActiveSessionId(null);
    }
    if (screen === 'canvas') {
      setCanvasData(prev => ({ ...prev, isOpen: true }));
      setCurrentScreen('chat');
      return;
    }
    setCurrentScreen(screen);
  };

  const handleSelectMission = (id: number | string) => {
    playSound('navigate');
    setSelectedMission(id);
    setCurrentScreen('mission_details');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-[#07090E] text-[#00D9FF] font-mono space-y-3">
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-[rgba(0,217,255,0.2)]"></div>
          <div className="w-10 h-10 border-2 border-t-[#00D9FF] border-r-transparent border-b-[#00B8D9] border-l-transparent rounded-full animate-spin"></div>
        </div>
        <div className="text-xs uppercase tracking-widest text-[#00D9FF]">[ SYSTEM INITIALIZING ]</div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  if (isOnboarding) {
    return <Onboarding />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <Home onNavigate={handleNavigate} />;
      case 'missions':
        return <MissionsList onSelectMission={handleSelectMission} onNavigateToGenerator={() => handleNavigate('routine')} />;
      case 'mission_details':
        return <MissionDetails id={selectedMission!} onBack={() => handleNavigate('missions')} />;
      case 'ai':
        return <AISystem onNavigate={handleNavigate} />;
      case 'mastery':
        return <MasteryDashboard onBack={() => handleNavigate('ai')} />;
      case 'quiz_hub':
        return <QuizHub onBack={() => handleNavigate('ai')} onNavigate={handleNavigate} />;
      case 'mistakes':
        return <MistakeBook onBack={() => handleNavigate('ai')} />;
      case 'stats':
        return <Stats />;
      case 'profile':
        return <Profile />;
      case 'physics_sandbox':
        return <PhysicsSandbox onBack={() => handleNavigate('home')} />;
      case 'routine':
        return <MissionGenerator onBack={() => handleNavigate('ai')} onGenerate={() => handleNavigate('missions')} />;
      case 'memory':
        return <MemoryBank onBack={() => handleNavigate('ai')} />;
      case 'notes':
        return <Notes onBack={() => handleNavigate('ai')} onNavigate={handleNavigate} />;
      case 'chat_history':
        return <ChatHistory onBack={() => handleNavigate('ai')} onOpenChat={(id, opts) => handleNavigate('chat', opts)} />;
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  // Screens where BottomNav should be hidden
  const hideNavScreens = ['physics_sandbox', 'mission_details', 'routine', 'memory', 'notes', 'chat', 'chat_history', 'voice', 'mastery', 'mistakes', 'quiz_hub'];

  const isChatOrVoice = currentScreen === 'chat' || currentScreen === 'voice';

  return (
    <>
      <div className={`h-full hide-scrollbar relative z-10 flex flex-col ${isChatOrVoice ? 'overflow-hidden' : 'overflow-y-auto'}`}>
        <AnimatePresence mode="wait">
          {!isChatOrVoice && (
            <motion.div
              key={currentScreen}
              initial={{ opacity: 0, y: 16, scale: 0.98, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -16, scale: 0.98, filter: 'blur(4px)' }}
              transition={{ 
                type: "spring",
                stiffness: 350,
                damping: 30,
                mass: 0.8
              }}
              className="h-full flex-shrink-0"
            >
              {renderScreen()}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Persistent Background AI Voice & Omni Tutor Component */}
        <AIOmniChat 
          isVisible={isChatOrVoice} 
          onBack={() => handleNavigate('ai')} 
          onNavigate={handleNavigate} 
          memory={undefined}
          initialPrompt={chatInitialPrompt}
          initialMode={chatInitialMode}
        />
      </div>
      {!hideNavScreens.includes(currentScreen) && (
        <BottomNav currentTab={currentScreen} setTab={handleNavigate} />
      )}
      <SystemNoticeBanner onOpenNotifications={() => setIsNotifOpen(true)} />
      <NotificationsPanel isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
      {activeQuiz && <InteractiveQuiz />}
      {quizConfig && <QuizConfigurator />}
    </>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-[#07090E] text-[#D7E2EE] font-sans selection:bg-[rgba(0,217,255,0.25)] selection:text-[#00D9FF]">
      <div className="max-w-md md:max-w-lg mx-auto relative h-screen overflow-hidden bg-[#07090E] md:border-x border-[rgba(0,217,255,0.18)] shadow-[0_0_50px_rgba(0,0,0,0.9)]">
        <AuthProvider>
          <GameProvider>
            <AppContent />
          </GameProvider>
        </AuthProvider>
      </div>
    </div>
  );
}
