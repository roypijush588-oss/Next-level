import { AppNotification } from '../context/GameContext';
import { playSound } from '../utils/audio';

export interface NewsFetchResult {
  success: boolean;
  notifications?: AppNotification[];
  isFallback?: boolean;
  error?: string;
}

/**
 * Service to manage periodic news fetching, topic synchronization, and local push notifications.
 */
class NewsNotificationService {
  private pollingIntervalId: any = null;
  private isFetching = false;
  private lastCheckedTimestamp = 0;

  /**
   * Request native browser notification permission.
   */
  async requestNotificationPermission(): Promise<NotificationPermission> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    try {
      if (Notification.permission === 'granted') {
        return 'granted';
      }
      return await Notification.requestPermission();
    } catch (e) {
      console.warn('Could not request notification permission:', e);
      return 'denied';
    }
  }

  /**
   * Get current browser notification permission status.
   */
  getNotificationPermission(): NotificationPermission {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    return Notification.permission;
  }

  /**
   * Trigger native browser push notification if permitted.
   */
  showBrowserNotification(title: string, content: string, url?: string) {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    
    if (Notification.permission === 'granted') {
      try {
        const notif = new Notification(`[SYSTEM INTEL] ${title}`, {
          body: content.length > 140 ? content.slice(0, 137) + '...' : content,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: `arise-news-${Date.now()}`
        });

        if (url) {
          notif.onclick = () => {
            window.open(url, '_blank');
          };
        }
      } catch (e) {
        console.warn('Failed to display browser notification:', e);
      }
    }
  }

  /**
   * Fetch daily news articles for the user's selected topics.
   */
  async fetchNewsForTopics(interests: string[]): Promise<NewsFetchResult> {
    if (this.isFetching) {
      return { success: false, error: 'Fetch already in progress' };
    }

    const validInterests = (interests && interests.length > 0) 
      ? interests 
      : ['AI & Technology', 'Science & Innovation', 'World News'];

    this.isFetching = true;
    try {
      const response = await fetch('/api/daily-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interests: validInterests })
      });

      const data = await response.json();
      this.isFetching = false;
      this.lastCheckedTimestamp = Date.now();

      if (data.success && Array.isArray(data.notifications)) {
        const mapped: AppNotification[] = data.notifications.map((n: any, idx: number) => ({
          id: n.id || `news_${Date.now()}_${idx}`,
          title: n.title || 'Daily Intel Update',
          content: n.content || 'New update available.',
          url: n.url || '',
          date: n.date || new Date().toISOString(),
          read: false,
          type: 'news' as const
        }));

        return {
          success: true,
          notifications: mapped,
          isFallback: !!data.isFallback
        };
      }

      return {
        success: false,
        error: data.error || 'Failed to parse news notifications'
      };
    } catch (e: any) {
      this.isFetching = false;
      return {
        success: false,
        error: e.message || 'Network error fetching news'
      };
    }
  }

  /**
   * Start periodic background timer to check for daily news.
   * Runs check every `intervalMinutes` (default 30 mins) and on window focus.
   */
  startPeriodicNewsService(
    getInterests: () => string[],
    getLastFetchDate: () => string | undefined,
    onNewNewsPushed: (notifications: AppNotification[], fetchDate: string) => void,
    intervalMinutes = 30
  ) {
    if (this.pollingIntervalId) {
      clearInterval(this.pollingIntervalId);
    }

    const checkAndFetch = async () => {
      const todayFormatted = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .split('T')[0];

      const lastFetch = getLastFetchDate();
      if (lastFetch === todayFormatted) {
        return; // Already up to date for today
      }

      // Avoid fetching more often than once every 10 minutes if attempted repeatedly
      if (Date.now() - this.lastCheckedTimestamp < 10 * 60 * 1000) {
        return;
      }

      const interests = getInterests();
      const result = await this.fetchNewsForTopics(interests);

      if (result.success && result.notifications && result.notifications.length > 0) {
        onNewNewsPushed(result.notifications, todayFormatted);
        playSound('notification');

        // Trigger browser notification for the headline article
        const topNews = result.notifications[0];
        this.showBrowserNotification(topNews.title, topNews.content, topNews.url);
      }
    };

    // Initial check with small delay
    setTimeout(() => {
      checkAndFetch();
    }, 2500);

    // Polling interval
    this.pollingIntervalId = setInterval(checkAndFetch, intervalMinutes * 60 * 1000);

    // Also check when tab becomes visible again
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkAndFetch();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (this.pollingIntervalId) {
        clearInterval(this.pollingIntervalId);
        this.pollingIntervalId = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }
}

export const newsNotificationService = new NewsNotificationService();
