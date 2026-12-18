import React, { createContext, useContext, useState, useEffect } from 'react';

import { db, handleFirestoreError, OperationType, sanitizeFirestoreData } from '../firebase';
import { doc, getDoc, setDoc, onSnapshot, collection, getDocs, deleteDoc, writeBatch } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { playSound } from '../utils/audio';
import { newsNotificationService } from '../services/newsNotificationService';
import { ChatSession, INITIAL_SAMPLE_SESSIONS, DEFAULT_FOLDERS } from '../data/sampleChatSessions';
import { detectSubjectFromText, generateSmartTitle, SubjectKey } from '../utils/chatUtils';

export type { ChatSession } from '../data/sampleChatSessions';

export interface Stats {
  strength: number;
  agility: number;
  intelligence: number;
  endurance: number;
  focus: number;
  discipline: number;
}

export interface UserData {
  name: string;
  title: string;
  rank: string;
  level: number;
  exp: number;
  expNext: number;
  gold: number;
  systemPoints: number;
  statPoints: number;
  stats: Stats;
  totalMissions: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate?: string;
  achievements: string[];
  interests?: string[];
  lastNewsFetch?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  content: string;
  url?: string;
  date: string;
  read: boolean;
  type: 'news' | 'system';
}

export interface MissionStep {
  id: string;
  title: string;
  completed: boolean;
}

export interface Mission {
  id: number | string;
  title: string;
  description: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Boss' | 'S-Rank' | 'Penalty';
  duration: string;
  durationMinutes: number;
  timeSpent: number;
  expReward: number;
  goldReward: number;
  progress: number;
  status: 'pending' | 'active' | 'completed' | 'failed' | 'skipped' | 'locked';
  icon: string;
  date: string; // ISO date string YYYY-MM-DD
  aiTips?: string;
  source_block?: string;
  source_time?: string;
  source_day?: string;
  source_type?: string;
  source_page?: string;
  startTime?: string;
  endTime?: string;
  type?: 'daily' | 'penalty' | 'hidden';
  steps?: MissionStep[];
}

export interface Memory {
  id: number;
  title: string;
  date: string;
  description: string;
  type?: 'player' | 'system';
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  diagram?: string;
  source?: 'canvas' | 'chat' | 'manual' | 'system';
}

export interface CanvasState {
  title: string;
  content: string;
  noteId?: string;
  isAutoSync: boolean;
  isOpen: boolean;
  lastSaved?: string;
}

const INITIAL_USER_DATA: UserData = {
  name: "PLAYER ONE",
  title: "New Challenger",
  rank: "Beginner",
  level: 1,
  exp: 0,
  expNext: 100,
  gold: 0,
  systemPoints: 0,
  statPoints: 0,
  stats: {
    strength: 10,
    agility: 10,
    intelligence: 10,
    endurance: 10,
    focus: 10,
    discipline: 10
  },
  totalMissions: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: undefined,
  achievements: []
};

export const getLocalISODate = (d: Date = new Date()): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const calculateStreak = (
  userData: UserData,
  completedMissionDates: string[],
  todayStr: string,
  yesterdayStr: string
): { currentStreak: number; longestStreak: number; lastActiveDate: string | undefined } => {
  const datesSet = new Set<string>(completedMissionDates);
  if (userData.lastActiveDate) {
    datesSet.add(userData.lastActiveDate);
  }

  const activeToday = datesSet.has(todayStr);
  const activeYesterday = datesSet.has(yesterdayStr);

  let currentStreak = userData.currentStreak || 0;
  let longestStreak = userData.longestStreak || 0;
  let lastActiveDate = userData.lastActiveDate;

  if (activeToday) {
    lastActiveDate = todayStr;
  } else if (activeYesterday && !lastActiveDate) {
    lastActiveDate = yesterdayStr;
  }

  // Count consecutive days going backwards from today or yesterday
  let streakFromDates = 0;
  let startCheckingDate: Date | null = null;
  if (datesSet.has(todayStr)) {
    startCheckingDate = new Date();
  } else if (datesSet.has(yesterdayStr)) {
    const yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    startCheckingDate = yDate;
  }

  if (startCheckingDate) {
    const cursor = new Date(startCheckingDate);
    while (true) {
      const dStr = getLocalISODate(cursor);
      if (datesSet.has(dStr)) {
        streakFromDates++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
  }

  if (streakFromDates > 0) {
    currentStreak = streakFromDates;
  } else if (activeToday) {
    currentStreak = Math.max(1, currentStreak);
  } else if (activeYesterday) {
    currentStreak = Math.max(1, currentStreak);
  } else {
    // If not active today and not active yesterday, streak is broken
    currentStreak = 0;
  }

  longestStreak = Math.max(longestStreak, currentStreak, streakFromDates);

  return {
    currentStreak,
    longestStreak,
    lastActiveDate
  };
};

export const updateStreakOnActivity = (
  prev: UserData
): { currentStreak: number; longestStreak: number; lastActiveDate: string } => {
  const todayStr = getLocalISODate();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalISODate(yesterday);

  let newStreak = prev.currentStreak || 0;
  if (prev.lastActiveDate === todayStr) {
    // Already logged activity today, ensure at least 1
    newStreak = Math.max(1, newStreak);
  } else if (prev.lastActiveDate === yesterdayStr) {
    // Consecutive day
    newStreak = (prev.currentStreak || 0) + 1;
  } else {
    // Streak restarted or first day
    newStreak = 1;
  }

  const newLongest = Math.max(prev.longestStreak || 0, newStreak);

  return {
    currentStreak: newStreak,
    longestStreak: newLongest,
    lastActiveDate: todayStr
  };
};

const today = getLocalISODate();

const INITIAL_MISSIONS: Mission[] = [];

export interface RoutineTimelineItem {
  time: string;
  title: string;
  icon: string;
  day?: string;
  source_page?: string;
}

export interface RoutineData {
  fileName: string;
  fileSize: string;
  fileType: string;
  summary: string;
  timeline: RoutineTimelineItem[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  topic?: string;
}

export interface QuizData {
  title: string;
  subject: string;
  questions: QuizQuestion[];
}

export interface ChatMessage {
  id: number | string;
  sender: 'ai' | 'user';
  text: string;
  file?: { data: string; mimeType: string; name: string };
  imageUrl?: string;
  imageMeta?: {
    title?: string;
    model?: string;
    prompt?: string;
  };
  diagram?: any;
  flashcards?: any;
  stepByStep?: any;
  cheatsheet?: any;
  focusTimer?: any;
  actions?: string[];
  sources?: any[];
  searchQueries?: string[];
  date?: string;
}

export interface QuizConfig {
  source: string;
  subject: string;
  topic: string;
  type: string;
  difficulty: string;
  count: number;
  purpose: string;
  language: string;
  timeLimit?: string;
  fileData?: { data: string; mimeType: string; name: string };
}

interface GameContextType {
  userData: UserData;
  missions: Mission[];
  memories: Memory[];
  notes: Note[];
  chatMessages: ChatMessage[];
  chatSessions: ChatSession[];
  activeSessionId: string | null;
  setActiveSessionId: (id: string | null) => void;
  folders: string[];
  addFolder: (folderName: string) => void;
  deleteFolder: (folderName: string) => void;
  saveChatSession: (session: ChatSession) => Promise<void>;
  deleteChatSession: (sessionId: string) => Promise<void>;
  togglePinSession: (sessionId: string) => Promise<void>;
  toggleBookmarkSession: (sessionId: string) => Promise<void>;
  renameSession: (sessionId: string, newTitle: string) => Promise<void>;
  moveSessionToFolder: (sessionId: string, folder: string | null) => Promise<void>;
  createChatSession: (title?: string, subject?: SubjectKey, folder?: string, initialMessages?: ChatMessage[]) => ChatSession;
  addChatMessageToSession: (sessionId: string, msg: ChatMessage) => Promise<void>;
  notifications: AppNotification[];
  canvasData: CanvasState;
  setCanvasData: React.Dispatch<React.SetStateAction<CanvasState>>;
  updateCanvasContent: (content: string, title?: string) => void;
  saveCanvasToNotes: (customTitle?: string, customContent?: string) => Promise<Note>;
  openNoteInCanvas: (note: Note) => void;
  routine: RoutineData | null;
  isOnboarding: boolean;
  activeQuiz: QuizData | null;
  quizConfig: QuizConfig | null;
  setQuizConfig: (config: QuizConfig | null) => void;
  isGeneratingQuiz: boolean;
  submitQuizConfig: (config: QuizConfig) => Promise<void>;
  completeOnboarding: (name: string) => void;
  updateProfile: (name: string, title: string) => void;
  updateInterests: (interests: string[]) => Promise<void>;
  addNotifications: (newNotifs: AppNotification[], fetchDate?: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  clearAllNotifications: () => Promise<void>;
  triggerNewsSync: (force?: boolean) => Promise<{ success: boolean; count: number; error?: string }>;
  isSyncingNews: boolean;
  activeNotice: AppNotification | null;
  dismissNotice: () => void;
  requestNotificationPermission: () => Promise<NotificationPermission>;
  notificationPermission: NotificationPermission;
  startMission: (id: number | string) => void;
  completeMission: (id: number | string) => void;
  deleteMission: (id: number | string) => Promise<void>;
  bulkDeleteMissions: (ids: (number | string)[]) => Promise<void>;
  updateMission: (id: number | string, updates: Partial<Mission>) => void;
  toggleMissionStep: (missionId: number | string, stepId: string) => void;
  createMission: (missionData: Partial<Mission>) => Mission;
  updateMissionProgress: (id: number | string, timeSpent: number, progress: number) => void;
  addGeneratedMissions: (newMissions: any[], date: string) => void;
  allocateStat: (stat: keyof Stats) => void;
  addMemory: (title: string, desc: string, type?: 'player' | 'system') => void;
  deleteMemory: (id: number | string) => Promise<void>;
  updateMemory: (id: number | string, updates: Partial<Memory>) => Promise<void>;
  clearAllMemories: (type?: 'player' | 'system') => Promise<void>;
  addNote: (title: string, content: string, diagram?: string, source?: 'canvas' | 'chat' | 'manual' | 'system') => Promise<Note>;
  deleteNote: (id: string) => Promise<void>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  saveRoutine: (routine: RoutineData) => void;
  clearRoutine: () => void;
  addChatMessage: (msg: ChatMessage) => void;
  clearChatHistory: () => Promise<void>;
  resetApp: () => void;
  startQuiz: (quiz: QuizData) => void;
  endQuiz: () => void;
  awardQuizRewards: (exp: number, gold: number, intelligenceGain: number) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [userData, setUserData] = useState<UserData>(INITIAL_USER_DATA);
  const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem('ai_chat_sessions');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_SAMPLE_SESSIONS;
  });
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [folders, setFolders] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ai_chat_folders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_FOLDERS;
  });
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [canvasData, setCanvasData] = useState<CanvasState>({
    title: 'Untitled Note',
    content: '',
    isAutoSync: true,
    isOpen: false,
    lastSaved: undefined
  });
  const [routine, setRoutine] = useState<RoutineData | null>(null);
  const [isOnboarding, setIsOnboarding] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<QuizData | null>(null);
  const [quizConfig, setQuizConfig] = useState<QuizConfig | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [activeNotice, setActiveNotice] = useState<AppNotification | null>(null);
  const [isSyncingNews, setIsSyncingNews] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(() => 
    newsNotificationService.getNotificationPermission()
  );

  const requestNotificationPermission = async (): Promise<NotificationPermission> => {
    const perm = await newsNotificationService.requestNotificationPermission();
    setNotificationPermission(perm);
    return perm;
  };

  const dismissNotice = () => {
    setActiveNotice(null);
  };


  useEffect(() => {
    if (!user) {
      setIsLoaded(false);
      return;
    }

    const loadData = async () => {
      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        let loadedUserData = INITIAL_USER_DATA;
        if (userSnap.exists()) {
          const data = userSnap.data();
          if (data.userData) {
            loadedUserData = {
              ...INITIAL_USER_DATA,
              ...data.userData,
              stats: { ...INITIAL_USER_DATA.stats, ...(data.userData.stats || {}) }
            };
          }
          if (data.isOnboarding !== undefined) setIsOnboarding(data.isOnboarding);
        } else {
          // Initialize user
          await setDoc(userRef, { userData: INITIAL_USER_DATA, isOnboarding: true, userId: user.uid, level: 1, exp: 0, name: INITIAL_USER_DATA.name });
          setIsOnboarding(true);
        }

        // Load missions
        const missionsSnap = await getDocs(collection(db, 'users', user.uid, 'missions'));
        const loadedMissions = missionsSnap.docs.map(d => d.data() as Mission);
        setMissions(loadedMissions);

        // Evaluate streak from user profile and completed missions
        const completedDates = loadedMissions
          .filter(m => m.status === 'completed' && m.date)
          .map(m => m.date);

        const todayStr = getLocalISODate();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = getLocalISODate(yesterday);

        const streakResult = calculateStreak(loadedUserData, completedDates, todayStr, yesterdayStr);
        setUserData({
          ...loadedUserData,
          currentStreak: streakResult.currentStreak,
          longestStreak: streakResult.longestStreak,
          lastActiveDate: streakResult.lastActiveDate
        });

        // Load memories
        const memoriesSnap = await getDocs(collection(db, 'users', user.uid, 'memories'));
        const loadedMemories = memoriesSnap.docs.map(d => d.data() as Memory);
        setMemories(loadedMemories);

        // Load notes
        const notesSnap = await getDocs(collection(db, 'users', user.uid, 'notes'));
        const loadedNotes = notesSnap.docs.map(d => d.data() as Note);
        setNotes(loadedNotes);

        // Load notifications
        const notificationsSnap = await getDocs(collection(db, 'users', user.uid, 'notifications'));
        const loadedNotifications = notificationsSnap.docs.map(d => d.data() as AppNotification);
        setNotifications(loadedNotifications);

        // Load chat messages
        const chatSnap = await getDocs(collection(db, 'users', user.uid, 'chatMessages'));
        const loadedChat = chatSnap.docs.map(d => d.data() as ChatMessage).sort((a, b) => Number(a.id) - Number(b.id));
        setChatMessages(loadedChat);

        // Load chat sessions
        const sessionsSnap = await getDocs(collection(db, 'users', user.uid, 'chatSessions'));
        if (!sessionsSnap.empty) {
          const loadedSessions = sessionsSnap.docs.map(d => d.data() as ChatSession).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
          setChatSessions(loadedSessions);
          try {
            localStorage.setItem('ai_chat_sessions', JSON.stringify(loadedSessions));
          } catch {}
        } else {
          // If Firestore is empty, sync from local state / initial sample sessions
          const fallback = INITIAL_SAMPLE_SESSIONS;
          setChatSessions(prev => (prev.length > 0 ? prev : fallback));
          const toSave = chatSessions.length > 0 ? chatSessions : fallback;
          const batch = writeBatch(db);
          toSave.forEach(s => {
            batch.set(doc(db, 'users', user.uid, 'chatSessions', s.id), sanitizeFirestoreData({ ...s, userId: user.uid }));
          });
          batch.commit().catch(() => {});
        }

        // Load routine
        const routineSnap = await getDocs(collection(db, 'users', user.uid, 'routines'));
        if (!routineSnap.empty) {
           setRoutine(routineSnap.docs[0].data() as RoutineData);
        } else {
           setRoutine(null);
        }

        setIsLoaded(true);
      } catch (e) {
        handleFirestoreError(e, OperationType.GET, "users/" + user.uid);
      }
    };
    
    loadData();
  }, [user]);

  useEffect(() => {
    if (!isLoaded || !user) return;
    const timeoutId = setTimeout(async () => {
      try {
         await setDoc(
           doc(db, 'users', user.uid), 
           sanitizeFirestoreData({ 
             userData, 
             isOnboarding, 
             userId: user.uid, 
             name: userData.name, 
             level: userData.level, 
             exp: userData.exp 
           }), 
           { merge: true }
         );
         
         const batch = writeBatch(db);
         missions.forEach(m => {
            const mRef = doc(db, 'users', user.uid, 'missions', String(m.id));
            batch.set(mRef, sanitizeFirestoreData({ ...m, userId: user.uid }), { merge: true });
         });
         
         memories.forEach(m => {
            const memRef = doc(db, 'users', user.uid, 'memories', String(m.id));
            batch.set(memRef, sanitizeFirestoreData({ ...m, userId: user.uid }), { merge: true });
         });

         notes.forEach(n => {
            const noteRef = doc(db, 'users', user.uid, 'notes', String(n.id));
            batch.set(noteRef, sanitizeFirestoreData({ ...n, userId: user.uid }), { merge: true });
         });
         
         if (routine) {
            const rRef = doc(db, 'users', user.uid, 'routines', 'current');
            batch.set(rRef, sanitizeFirestoreData({ ...routine, userId: user.uid }), { merge: true });
         }
         
         await batch.commit();
      } catch (e) {
         handleFirestoreError(e, OperationType.WRITE, "users/" + user.uid);
      }
    }, 2000);
    return () => clearTimeout(timeoutId);
  }, [userData, missions, memories, notes, routine, isOnboarding, isLoaded, user]);

  const clearRoutine = async () => {
    if (user) {
      await deleteDoc(doc(db, 'users', user.uid, 'routines', 'current'));
    }
    setRoutine(null);
  };


  const completeOnboarding = (name: string) => {
    setUserData(prev => ({ ...prev, name: name || "PLAYER ONE" }));
    setIsOnboarding(false);
  };

  const updateProfile = (name: string, title: string) => {
    setUserData(prev => ({ ...prev, name: name || prev.name, title: title || prev.title }));
  };

  const updateInterests = async (interests: string[]) => {
    setUserData(prev => ({ ...prev, interests }));
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid), { userData: { interests } }, { merge: true });
      } catch (e) {
        console.error("Failed to save interests to Firestore:", e);
      }
    }
  };

  const addNotifications = async (newNotifs: AppNotification[], fetchDate?: string) => {
    setNotifications(prev => {
      const existingIds = new Set(prev.map(p => p.id));
      const filtered = newNotifs.filter(n => !existingIds.has(n.id));
      return [...filtered, ...prev];
    });
    if (fetchDate) {
      setUserData(prev => ({ ...prev, lastNewsFetch: fetchDate }));
    }
    if (user) {
      try {
        const batchPromises = newNotifs.map(n => 
          setDoc(doc(db, 'users', user.uid, 'notifications', n.id), {
            id: n.id,
            userId: user.uid,
            title: n.title,
            content: n.content,
            url: n.url || '',
            date: n.date,
            read: n.read || false,
            type: n.type || 'news',
            createdAt: new Date().toISOString()
          }, { merge: true })
        );
        if (fetchDate) {
          batchPromises.push(
            setDoc(doc(db, 'users', user.uid), { userData: { lastNewsFetch: fetchDate } }, { merge: true })
          );
        }
        await Promise.all(batchPromises);
      } catch (e) {
        console.error("Failed to save notifications to Firestore:", e);
      }
    }
  };

  const markNotificationRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'notifications', id), { read: true }, { merge: true });
      } catch (e) {
        console.error("Failed to mark notification as read in Firestore:", e);
      }
    }
  };

  const deleteNotification = async (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'notifications', id));
      } catch (e) {
        console.error("Failed to delete notification from Firestore:", e);
      }
    }
  };

  const markAllNotificationsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    if (user && notifications.length > 0) {
      try {
        const batch = writeBatch(db);
        notifications.forEach(n => {
          batch.set(doc(db, 'users', user.uid, 'notifications', n.id), { read: true }, { merge: true });
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to mark all notifications as read in Firestore:", e);
      }
    }
  };

  const clearAllNotifications = async () => {
    const toDelete = [...notifications];
    setNotifications([]);
    if (user && toDelete.length > 0) {
      try {
        const batch = writeBatch(db);
        toDelete.forEach(n => {
          batch.delete(doc(db, 'users', user.uid, 'notifications', n.id));
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to clear notifications in Firestore:", e);
      }
    }
  };

  const triggerNewsSync = async (force = false): Promise<{ success: boolean; count: number; error?: string }> => {
    if (isSyncingNews) {
      return { success: false, count: 0, error: 'Sync already in progress' };
    }
    const todayFormatted = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
    if (!force && userData.lastNewsFetch === todayFormatted) {
      return { success: true, count: 0 };
    }

    setIsSyncingNews(true);
    try {
      const interests = (userData.interests && userData.interests.length > 0)
        ? userData.interests
        : ['AI & Technology', 'Science & Innovation', 'World News'];

      const result = await newsNotificationService.fetchNewsForTopics(interests);
      setIsSyncingNews(false);

      if (result.success && result.notifications && result.notifications.length > 0) {
        await addNotifications(result.notifications, todayFormatted);
        playSound('notification');
        const headline = result.notifications[0];
        setActiveNotice(headline);
        newsNotificationService.showBrowserNotification(headline.title, headline.content, headline.url);
        return { success: true, count: result.notifications.length };
      } else {
        return { success: false, count: 0, error: result.error || 'No news articles received' };
      }
    } catch (e: any) {
      setIsSyncingNews(false);
      return { success: false, count: 0, error: e.message || 'News fetch failed' };
    }
  };

  // Periodic news background service effect
  useEffect(() => {
    if (!user || !isLoaded) return;

    const unsubscribe = newsNotificationService.startPeriodicNewsService(
      () => (userData.interests && userData.interests.length > 0 ? userData.interests : ['AI & Technology', 'Science', 'World News']),
      () => userData.lastNewsFetch,
      (fetchedNotifs, fetchDate) => {
        addNotifications(fetchedNotifs, fetchDate);
        if (fetchedNotifs.length > 0) {
          setActiveNotice(fetchedNotifs[0]);
        }
      },
      30 // Check periodically every 30 minutes
    );

    return () => {
      unsubscribe();
    };
  }, [user, isLoaded, userData.interests, userData.lastNewsFetch]);

  const startMission = (id: number | string) => {
    playSound('start');
    setMissions(prev => prev.map(m => 
      m.id === id && m.status === 'pending' ? { ...m, status: 'active' } : m
    ));
  };

  const updateMissionProgress = (id: number | string, timeSpent: number, progress: number) => {
    setMissions(prev => prev.map(m => 
      m.id === id ? { ...m, timeSpent, progress: Math.min(progress, 100) } : m
    ));
  };

  const addGeneratedMissions = (generatedMissions: any[], date: string) => {
    const newMissions: Mission[] = generatedMissions.map((m, index) => {
      let icon = 'activity';
      if (m.category === 'Study' || m.category === 'Reading') icon = 'book';
      if (m.category === 'Fitness' || m.category === 'Workout') icon = 'dumbbell';
      if (m.category === 'Habit' || m.category === 'Routine') icon = 'clock';

      const missionObj: Mission = {
        id: crypto.randomUUID(),
        title: m.title || 'New Mission',
        description: m.description || '',
        category: m.category || 'Habit',
        difficulty: m.difficulty as any || 'Medium',
        duration: `${m.durationMinutes || 30} Min`,
        durationMinutes: m.durationMinutes || 30,
        timeSpent: 0,
        expReward: m.exp || 60,
        goldReward: m.gold || 20,
        progress: 0,
        status: 'pending',
        icon,
        date,
        aiTips: m.sourceConstraint ? `Constraint: ${m.sourceConstraint}` : m.sourceGoal ? `Goal: ${m.sourceGoal}` : 'Focus and complete this mission.',
        ...(m.startTime ? { startTime: String(m.startTime) } : {}),
        ...(m.endTime ? { endTime: String(m.endTime) } : {})
      };
      return missionObj;
    });

    setMissions(prev => {
      const existingTitlesOnDate = new Set(prev.filter(m => m.date === date).map(m => m.title.toLowerCase().trim()));
      const toAdd = newMissions.filter(m => !existingTitlesOnDate.has(m.title.toLowerCase().trim()));
      return [...prev, ...toAdd];
    });
  };

  const completeMission = (id: number | string) => {
    playSound('complete');
    setMissions(prev => prev.map(m => {
      if (m.id === id && m.status !== 'completed') {
        gainRewards(m);
        return { ...m, status: 'completed', progress: 100 };
      }
      return m;
    }));
  };

  const deleteMission = async (id: number | string) => {
    setMissions(prev => prev.filter(m => m.id !== id));
    if (user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'missions', String(id)));
      } catch (e) {
        console.error("Failed to delete mission from Firestore:", e);
      }
    }
  };

  const bulkDeleteMissions = async (ids: (number | string)[]) => {
    const idSet = new Set(ids.map(String));
    setMissions(prev => prev.filter(m => !idSet.has(String(m.id))));
    if (user && ids.length > 0) {
      try {
        const batch = writeBatch(db);
        ids.forEach(id => {
          batch.delete(doc(db, 'users', user.uid, 'missions', String(id)));
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to bulk delete missions from Firestore:", e);
      }
    }
  };

  const updateMission = (id: number | string, updates: Partial<Mission>) => {
    setMissions(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const toggleMissionStep = (missionId: number | string, stepId: string) => {
    setMissions(prev => prev.map(m => {
      if (m.id === missionId && m.steps) {
        const updatedSteps = m.steps.map(s => s.id === stepId ? { ...s, completed: !s.completed } : s);
        const completedStepsCount = updatedSteps.filter(s => s.completed).length;
        const newProgress = Math.round((completedStepsCount / updatedSteps.length) * 100);
        return {
          ...m,
          steps: updatedSteps,
          progress: newProgress,
          status: newProgress === 100 ? 'completed' : m.status === 'pending' && newProgress > 0 ? 'active' : m.status
        };
      }
      return m;
    }));
  };

  const createMission = (missionData: Partial<Mission>): Mission => {
    const durMins = Number(missionData.durationMinutes) || (missionData.duration ? parseInt(missionData.duration) : 30) || 30;
    let icon = missionData.icon || 'activity';
    if (!missionData.icon) {
      if (missionData.category === 'Study' || missionData.category === 'Reading') icon = 'book';
      else if (missionData.category === 'Fitness' || missionData.category === 'Workout') icon = 'dumbbell';
      else if (missionData.category === 'Habit' || missionData.category === 'Routine') icon = 'droplet';
    }

    const newMission: Mission = {
      id: missionData.id || crypto.randomUUID(),
      title: missionData.title || 'New Quest',
      description: missionData.description || 'Complete this objective.',
      category: missionData.category || 'Study',
      difficulty: missionData.difficulty || 'Medium',
      duration: `${durMins} Min`,
      durationMinutes: durMins,
      timeSpent: missionData.timeSpent || 0,
      expReward: missionData.expReward ?? (missionData.difficulty === 'Boss' || missionData.difficulty === 'S-Rank' ? 250 : missionData.difficulty === 'Hard' ? 120 : missionData.difficulty === 'Easy' ? 40 : 80),
      goldReward: missionData.goldReward ?? (missionData.difficulty === 'Boss' || missionData.difficulty === 'S-Rank' ? 100 : missionData.difficulty === 'Hard' ? 50 : missionData.difficulty === 'Easy' ? 15 : 30),
      progress: missionData.progress || 0,
      status: missionData.status || 'pending',
      icon,
      date: missionData.date || today,
      aiTips: missionData.aiTips || 'Focus and execute with discipline.',
      ...(missionData.startTime ? { startTime: missionData.startTime } : {}),
      ...(missionData.endTime ? { endTime: missionData.endTime } : {}),
      type: missionData.type || 'daily',
      ...(missionData.steps ? { steps: missionData.steps } : {})
    };

    setMissions(prev => [newMission, ...prev]);
    return newMission;
  };

  const gainRewards = (mission: Mission) => {
    setUserData(prev => {
      let newExp = prev.exp + mission.expReward;
      let newLevel = prev.level;
      let newExpNext = prev.expNext;
      let newStatPoints = prev.statPoints;
      let newRank = prev.rank;
      
      let newStats = { ...prev.stats };
      
      let statGain = mission.difficulty === 'Hard' ? 3 : mission.difficulty === 'Medium' ? 2 : 1;
      if (mission.difficulty === 'Boss') statGain = 5;
      
      if (mission.category === 'Study' || mission.category === 'Reading') {
        newStats.intelligence += statGain;
        newStats.focus += Math.max(1, Math.floor(statGain / 2));
      } else if (mission.category === 'Fitness' || mission.category === 'Workout') {
        newStats.strength += statGain;
        newStats.endurance += Math.max(1, Math.floor(statGain / 2));
        newStats.agility += Math.max(1, Math.floor(statGain / 2));
      } else if (mission.category === 'Habit' || mission.category === 'Routine') {
        newStats.discipline += statGain;
      } else {
        newStats.focus += statGain;
      }
      
      let levelUpOccurred = false;
      while (newExp >= newExpNext) {
        levelUpOccurred = true;
        newExp -= newExpNext;
        newLevel++;
        newExpNext = Math.floor(newExpNext * 1.5);
        newStatPoints += 3;
        
        // Simple rank progression
        if (newLevel >= 5) newRank = "E-Rank Hunter";
        if (newLevel >= 10) newRank = "D-Rank Hunter";
        if (newLevel >= 20) newRank = "C-Rank Hunter";
        if (newLevel >= 30) newRank = "B-Rank Hunter";
        if (newLevel >= 50) newRank = "A-Rank Hunter";
        if (newLevel >= 100) newRank = "S-Rank Hunter";
        
        // Unlock System Lore
        setTimeout(() => {
          if (newLevel === 2) {
            addMemory("System Fragment 1", "The System has chosen you. You are the sole player. Grow stronger, or face the penalty.", "system");
          } else if (newLevel === 5) {
            addMemory("System Fragment 2", "The world is changing. Your discipline is the only thing standing between humanity and the abyss.", "system");
          } else if (newLevel === 10) {
            addMemory("System Fragment 3", "Shadow Monarch ascension is near. The more you focus, the stronger your shadows become.", "system");
          }
        }, 500);
      }

      if (levelUpOccurred) {
        playSound('levelUp');
      }

      const streakInfo = updateStreakOnActivity(prev);

      return {
        ...prev,
        level: newLevel,
        exp: newExp,
        expNext: newExpNext,
        gold: prev.gold + mission.goldReward,
        statPoints: newStatPoints,
        rank: newRank,
        stats: newStats,
        totalMissions: prev.totalMissions + 1,
        currentStreak: streakInfo.currentStreak,
        longestStreak: streakInfo.longestStreak,
        lastActiveDate: streakInfo.lastActiveDate
      };
    });
  };

  const allocateStat = (stat: keyof Stats) => {
    setUserData(prev => {
      if (prev.statPoints <= 0) return prev;
      return {
        ...prev,
        statPoints: prev.statPoints - 1,
        stats: {
          ...prev.stats,
          [stat]: prev.stats[stat] + 1
        }
      };
    });
  };

  const addMemory = (title: string, desc: string, type: 'player' | 'system' = 'player') => {
    const newMemory: Memory = {
      id: Date.now(),
      title,
      description: desc,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      type
    };
    setMemories(prev => [newMemory, ...prev]);
  };

  const deleteMemory = async (id: number | string) => {
    setMemories(prev => prev.filter(m => String(m.id) !== String(id)));
    if (user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'memories', String(id)));
      } catch (e) {
        console.error("Failed to delete memory from Firestore:", e);
      }
    }
  };

  const updateMemory = async (id: number | string, updates: Partial<Memory>) => {
    setMemories(prev => prev.map(m => String(m.id) === String(id) ? { ...m, ...updates } : m));
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'memories', String(id)), sanitizeFirestoreData({ ...updates, userId: user.uid }), { merge: true });
      } catch (e) {
        console.error("Failed to update memory in Firestore:", e);
      }
    }
  };

  const clearAllMemories = async (type?: 'player' | 'system') => {
    const toDelete = memories.filter(m => !type || (m.type || 'player') === type);
    const remaining = memories.filter(m => type && (m.type || 'player') !== type);
    setMemories(remaining);
    if (user && toDelete.length > 0) {
      try {
        const batch = writeBatch(db);
        toDelete.forEach(m => {
          batch.delete(doc(db, 'users', user.uid, 'memories', String(m.id)));
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to clear memories from Firestore:", e);
      }
    }
  };

  const addNote = async (title: string, content: string, diagram?: string, source: 'canvas' | 'chat' | 'manual' | 'system' = 'manual'): Promise<Note> => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: title.trim() || 'Untitled Note',
      content,
      date: new Date().toISOString(),
      diagram,
      source
    };
    setNotes(prev => [newNote, ...prev]);
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'notes', newNote.id), sanitizeFirestoreData({ ...newNote, userId: user.uid }));
      } catch (e) {
        console.error("Failed to save note to Firestore:", e);
      }
    }
    return newNote;
  };

  const deleteNote = async (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (canvasData.noteId === id) {
      setCanvasData(prev => ({ ...prev, noteId: undefined }));
    }
    if (user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'notes', id));
      } catch (e) {
        console.error("Failed to delete note from Firestore:", e);
      }
    }
  };

  const updateNote = async (id: string, updates: Partial<Note>) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, date: new Date().toISOString() } : n));
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'notes', id), sanitizeFirestoreData({ ...updates, date: new Date().toISOString(), userId: user.uid }), { merge: true });
      } catch (e) {
        console.error("Failed to update note in Firestore:", e);
      }
    }
  };

  const saveCanvasToNotes = async (customTitle?: string, customContent?: string): Promise<Note> => {
    const titleToSave = customTitle !== undefined ? customTitle : canvasData.title;
    const contentToSave = customContent !== undefined ? customContent : canvasData.content;
    const noteTitle = titleToSave.trim() || 'Canvas Note';
    
    if (canvasData.noteId && notes.some(n => n.id === canvasData.noteId)) {
      await updateNote(canvasData.noteId, {
        title: noteTitle,
        content: contentToSave,
        source: 'canvas'
      });
      const updatedNote: Note = {
        id: canvasData.noteId,
        title: noteTitle,
        content: contentToSave,
        date: new Date().toISOString(),
        source: 'canvas'
      };
      setCanvasData(prev => ({
        ...prev,
        title: noteTitle,
        content: contentToSave,
        lastSaved: new Date().toISOString()
      }));
      return updatedNote;
    } else {
      const created = await addNote(noteTitle, contentToSave, undefined, 'canvas');
      setCanvasData(prev => ({
        ...prev,
        title: created.title,
        content: created.content,
        noteId: created.id,
        lastSaved: new Date().toISOString()
      }));
      return created;
    }
  };

  const updateCanvasContent = (content: string, title?: string) => {
    setCanvasData(prev => ({
      ...prev,
      content,
      title: title !== undefined ? title : prev.title
    }));
  };

  const openNoteInCanvas = (note: Note) => {
    setCanvasData({
      title: note.title,
      content: note.content,
      noteId: note.id,
      isAutoSync: true,
      isOpen: true,
      lastSaved: note.date
    });
  };

  const saveRoutine = (newRoutine: RoutineData) => {
    setRoutine(newRoutine);
  };

  const addChatMessage = (msg: ChatMessage) => {
    setChatMessages(prev => [...prev, msg]);
    if (user) {
      const docId = String(msg.id).replace(/[^a-zA-Z0-9_.-]/g, '_');
      setDoc(doc(db, 'users', user.uid, 'chatMessages', docId), sanitizeFirestoreData({ ...msg, userId: user.uid }), { merge: true }).catch(e => {
        console.error("Failed to save chat message to Firestore:", e);
        try {
          handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/chatMessages/${docId}`);
        } catch {}
      });
    }
  };

  const addFolder = (folderName: string) => {
    const trimmed = folderName.trim();
    if (!trimmed) return;
    setFolders(prev => {
      if (prev.includes(trimmed)) return prev;
      const next = [...prev, trimmed];
      try { localStorage.setItem('ai_chat_folders', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const deleteFolder = (folderName: string) => {
    setFolders(prev => {
      const next = prev.filter(f => f !== folderName);
      try { localStorage.setItem('ai_chat_folders', JSON.stringify(next)); } catch {}
      return next;
    });
    setChatSessions(prev => {
      const next = prev.map(s => s.folder === folderName ? { ...s, folder: undefined } : s);
      try { localStorage.setItem('ai_chat_sessions', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const saveChatSession = async (session: ChatSession) => {
    setChatSessions(prev => {
      const exists = prev.some(s => s.id === session.id);
      const next = exists 
        ? prev.map(s => s.id === session.id ? { ...s, ...session, updatedAt: new Date().toISOString() } : s)
        : [session, ...prev];
      try { localStorage.setItem('ai_chat_sessions', JSON.stringify(next)); } catch {}
      return next;
    });

    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'chatSessions', session.id), sanitizeFirestoreData({
          ...session,
          userId: user.uid,
          updatedAt: new Date().toISOString()
        }), { merge: true });
      } catch (e) {
        console.error("Failed to save chat session to Firestore:", e);
      }
    }
  };

  const deleteChatSession = async (sessionId: string) => {
    setChatSessions(prev => {
      const next = prev.filter(s => s.id !== sessionId);
      try { localStorage.setItem('ai_chat_sessions', JSON.stringify(next)); } catch {}
      return next;
    });
    if (activeSessionId === sessionId) {
      setActiveSessionId(null);
    }
    if (user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'chatSessions', sessionId));
      } catch (e) {
        console.error("Failed to delete chat session from Firestore:", e);
      }
    }
  };

  const togglePinSession = async (sessionId: string) => {
    let updatedSession: ChatSession | undefined;
    setChatSessions(prev => {
      const next = prev.map(s => {
        if (s.id === sessionId) {
          updatedSession = { ...s, isPinned: !s.isPinned };
          return updatedSession;
        }
        return s;
      });
      try { localStorage.setItem('ai_chat_sessions', JSON.stringify(next)); } catch {}
      return next;
    });

    if (user && updatedSession) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'chatSessions', sessionId), sanitizeFirestoreData({
          isPinned: (updatedSession as ChatSession).isPinned,
          userId: user.uid
        }), { merge: true });
      } catch (e) {
        console.error("Failed to update pin in Firestore:", e);
      }
    }
  };

  const toggleBookmarkSession = async (sessionId: string) => {
    let updatedSession: ChatSession | undefined;
    setChatSessions(prev => {
      const next = prev.map(s => {
        if (s.id === sessionId) {
          updatedSession = { ...s, isBookmarked: !s.isBookmarked };
          return updatedSession;
        }
        return s;
      });
      try { localStorage.setItem('ai_chat_sessions', JSON.stringify(next)); } catch {}
      return next;
    });

    if (user && updatedSession) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'chatSessions', sessionId), sanitizeFirestoreData({
          isBookmarked: (updatedSession as ChatSession).isBookmarked,
          userId: user.uid
        }), { merge: true });
      } catch (e) {
        console.error("Failed to update bookmark in Firestore:", e);
      }
    }
  };

  const renameSession = async (sessionId: string, newTitle: string) => {
    if (!newTitle.trim()) return;
    setChatSessions(prev => {
      const next = prev.map(s => s.id === sessionId ? { ...s, title: newTitle.trim() } : s);
      try { localStorage.setItem('ai_chat_sessions', JSON.stringify(next)); } catch {}
      return next;
    });

    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'chatSessions', sessionId), sanitizeFirestoreData({
          title: newTitle.trim(),
          userId: user.uid
        }), { merge: true });
      } catch (e) {
        console.error("Failed to rename session in Firestore:", e);
      }
    }
  };

  const moveSessionToFolder = async (sessionId: string, folder: string | null) => {
    setChatSessions(prev => {
      const next = prev.map(s => s.id === sessionId ? { ...s, folder: folder || undefined } : s);
      try { localStorage.setItem('ai_chat_sessions', JSON.stringify(next)); } catch {}
      return next;
    });

    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'chatSessions', sessionId), sanitizeFirestoreData({
          folder: folder || null,
          userId: user.uid
        }), { merge: true });
      } catch (e) {
        console.error("Failed to move session folder in Firestore:", e);
      }
    }
  };

  const createChatSession = (title?: string, subject?: SubjectKey, folder?: string, initialMessages: ChatMessage[] = []): ChatSession => {
    const newId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const nowTime = Date.now();
    const dateStr = new Date(nowTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const fullDate = `Today, ${dateStr}`;
    
    const newSession: ChatSession = {
      id: newId,
      userId: user?.uid,
      title: title || 'New Academic Chat',
      preview: initialMessages.length > 0 ? (initialMessages[initialMessages.length - 1].text.slice(0, 100)) : 'New chat started...',
      subject: subject || 'Other',
      date: fullDate,
      timestamp: nowTime,
      isPinned: false,
      folder: folder,
      isBookmarked: false,
      messages: initialMessages,
      createdAt: new Date(nowTime).toISOString()
    };

    setChatSessions(prev => {
      const next = [newSession, ...prev];
      try { localStorage.setItem('ai_chat_sessions', JSON.stringify(next)); } catch {}
      return next;
    });
    setActiveSessionId(newId);

    if (user) {
      setDoc(doc(db, 'users', user.uid, 'chatSessions', newId), sanitizeFirestoreData({
        ...newSession,
        userId: user.uid
      })).catch(e => console.error("Failed to create session in Firestore:", e));
    }

    return newSession;
  };

  const addChatMessageToSession = async (sessionId: string, msg: ChatMessage) => {
    setChatSessions(prev => {
      const session = prev.find(s => s.id === sessionId);
      if (!session) return prev;
      
      const existingIdx = session.messages.findIndex(m => m.id === msg.id);
      const updatedMessages = existingIdx !== -1
        ? session.messages.map((m, idx) => idx === existingIdx ? { ...m, ...msg } : m)
        : [...session.messages, msg];

      const isFirstUserMsg = session.messages.filter(m => m.sender === 'user').length === 0 && msg.sender === 'user';
      
      const newSubject = isFirstUserMsg && (session.subject === 'Other' || !session.subject)
        ? detectSubjectFromText(msg.text) 
        : session.subject;
        
      const newTitle = isFirstUserMsg && (!session.title || session.title === 'New Academic Chat')
        ? generateSmartTitle(msg.text, newSubject)
        : session.title;
        
      const previewText = msg.text ? (msg.text.length > 120 ? msg.text.substring(0, 120) + '...' : msg.text) : (session.preview || 'Session active');

      const updatedSession: ChatSession = {
        ...session,
        title: newTitle,
        subject: newSubject,
        preview: previewText,
        timestamp: Date.now(),
        date: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        messages: updatedMessages,
        updatedAt: new Date().toISOString()
      };

      const next = [updatedSession, ...prev.filter(s => s.id !== sessionId)];
      try { localStorage.setItem('ai_chat_sessions', JSON.stringify(next)); } catch {}

      if (user) {
        setDoc(doc(db, 'users', user.uid, 'chatSessions', sessionId), sanitizeFirestoreData({
          ...updatedSession,
          userId: user.uid
        }), { merge: true }).catch(e => console.error("Failed to sync session to Firestore:", e));
      }

      return next;
    });
  };

  const clearChatHistory = async () => {
    const toDelete = [...chatMessages];
    setChatMessages([]);
    if (user && toDelete.length > 0) {
      try {
        const batch = writeBatch(db);
        toDelete.forEach(msg => {
          batch.delete(doc(db, 'users', user.uid, 'chatMessages', String(msg.id)));
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to clear chat messages from Firestore:", e);
      }
    }
  };

  const resetApp = () => {
    localStorage.clear();
    setUserData(INITIAL_USER_DATA);
    setMissions(INITIAL_MISSIONS);
    setMemories([]);
    setNotes([]);
    setRoutine(null);
    setIsOnboarding(true);
    setActiveQuiz(null);
  };

  const startQuiz = (quiz: QuizData) => {
    setActiveQuiz(quiz);
  };

  const endQuiz = () => {
    setActiveQuiz(null);
  };

  const submitQuizConfig = async (config: QuizConfig) => {
    setIsGeneratingQuiz(true);
    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config })
      });
      
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text();
        throw new Error(`Server error (${res.status}): ${text.substring(0, 100)}`);
      }
      
      const data = await res.json();
      if (data.error && (!data.questions || data.questions.length === 0)) {
        throw new Error(data.error);
      }
      
      const topicName = config.topic || config.subject || 'Academic Practice';
      const subjectName = config.subject || 'General Science';
      const questions = (Array.isArray(data.questions) && data.questions.length > 0) ? data.questions : [
        {
          id: 'q1',
          question: `What fundamental principle governs the primary behavior of ${topicName}?`,
          options: [
            'Conservation laws and foundational equilibrium',
            'Arbitrary spontaneous variation without external cause',
            'Strictly non-conservative dissipation only',
            'Independent static state without systemic interaction'
          ],
          correctAnswer: 'Conservation laws and foundational equilibrium',
          explanation: `Core conservation principles provide the baseline model for ${topicName} in ${subjectName}.`,
          topic: topicName
        },
        {
          id: 'q2',
          question: `Which measurement standard is universally applied in ${subjectName}?`,
          options: [
            'Standard International (SI) calibrated base or derived units',
            'Arbitrary empirical notation without baseline constant',
            'Uncalibrated local scale',
            'Relative approximation only'
          ],
          correctAnswer: 'Standard International (SI) calibrated base or derived units',
          explanation: 'Standard International (SI) units establish uniform mathematical consistency.',
          topic: topicName
        },
        {
          id: 'q3',
          question: `How are theoretical predictions in ${topicName} experimentally verified?`,
          options: [
            'Through controlled empirical testing and mathematical correlation',
            'Through speculative conjecture without measurement',
            'By assuming unmeasurable conditions',
            'Without physical or analytical instrumentation'
          ],
          correctAnswer: 'Through controlled empirical testing and mathematical correlation',
          explanation: 'Systematic observation and empirical analysis validate academic hypotheses.',
          topic: topicName
        }
      ];

      startQuiz({
        title: `${topicName} Quiz`,
        subject: subjectName,
        questions
      });
      setQuizConfig(null);
    } catch (e: any) {
      console.error(e);
      let errorMsg = e.message;
      if (errorMsg.includes('429') || errorMsg.includes('Quota exceeded') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        errorMsg = "AI API rate limit exceeded (too many requests or file is too large). Please wait 1 minute and try again.";
      }
      setActiveNotice({
        id: `notice-${Date.now()}`,
        title: "Quiz Generation Notice",
        content: errorMsg,
        date: new Date().toLocaleTimeString(),
        read: false,
        type: 'system'
      });
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const awardQuizRewards = (expAdd: number, goldAdd: number, intelligenceGain: number) => {
    setUserData(prev => {
      let newExp = prev.exp + expAdd;
      let newLevel = prev.level;
      let newExpNext = prev.expNext;
      let newStatPoints = prev.statPoints;
      let newRank = prev.rank;
      let newStats = { ...prev.stats };
      
      newStats.intelligence += intelligenceGain;
      newStats.focus += Math.max(1, Math.floor(intelligenceGain / 2));
      
      let levelUpOccurred = false;
      while (newExp >= newExpNext) {
        newExp -= newExpNext;
        newLevel++;
        newExpNext = Math.floor(newExpNext * 1.5);
        newStatPoints += 3;
        levelUpOccurred = true;
        
        if (newLevel >= 5) newRank = "E-Rank Hunter";
        if (newLevel >= 10) newRank = "D-Rank Hunter";
        if (newLevel >= 20) newRank = "C-Rank Hunter";
        if (newLevel >= 30) newRank = "B-Rank Hunter";
        if (newLevel >= 50) newRank = "A-Rank Hunter";
        if (newLevel >= 100) newRank = "S-Rank Hunter";
      }

      if (levelUpOccurred) {
        playSound('levelUp');
      }

      const streakInfo = updateStreakOnActivity(prev);

      return {
        ...prev,
        level: newLevel,
        exp: newExp,
        expNext: newExpNext,
        gold: prev.gold + goldAdd,
        statPoints: newStatPoints,
        rank: newRank,
        stats: newStats,
        totalMissions: prev.totalMissions + 1,
        currentStreak: streakInfo.currentStreak,
        longestStreak: streakInfo.longestStreak,
        lastActiveDate: streakInfo.lastActiveDate
      };
    });
  };

  if (!isLoaded) return null;

  return (
    <GameContext.Provider value={{
      userData, missions, memories, notes, chatMessages, chatSessions, activeSessionId, setActiveSessionId, folders, addFolder, deleteFolder, saveChatSession, deleteChatSession, togglePinSession, toggleBookmarkSession, renameSession, moveSessionToFolder, createChatSession, addChatMessageToSession, notifications, canvasData, setCanvasData, updateCanvasContent, saveCanvasToNotes, openNoteInCanvas, routine, isOnboarding, activeQuiz, quizConfig, setQuizConfig, isGeneratingQuiz, submitQuizConfig,
      completeOnboarding, updateProfile, updateInterests, addNotifications, markNotificationRead, deleteNotification, markAllNotificationsRead, clearAllNotifications, triggerNewsSync, isSyncingNews, activeNotice, dismissNotice, requestNotificationPermission, notificationPermission, startMission, completeMission, deleteMission, bulkDeleteMissions, updateMission, toggleMissionStep, createMission, updateMissionProgress, addGeneratedMissions, allocateStat, addMemory, deleteMemory, updateMemory, clearAllMemories, addNote, updateNote, deleteNote, saveRoutine, clearRoutine, addChatMessage, clearChatHistory, resetApp, startQuiz, endQuiz, awardQuizRewards
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
