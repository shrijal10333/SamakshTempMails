/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AdminPanelView } from './components/AdminPanelView.js';
import { AnimeBackground, AnimeWallpaperId } from './components/AnimeBackground.js';
import { AuthModal } from './components/AuthModal.js';
import { DashboardOverview } from './components/DashboardOverview.js';
import { EmailGeneratorView } from './components/EmailGeneratorView.js';
import { EmailHistoryView } from './components/EmailHistoryView.js';
import { EmailViewerModal } from './components/EmailViewerModal.js';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import { HelpFaqView } from './components/HelpFaqView.js';
import { InboxView } from './components/InboxView.js';
import { LandingPage } from './components/LandingPage.js';
import { MyEmailsView } from './components/MyEmailsView.js';
import { Navbar } from './components/Navbar.js';
import { NotificationToast, playNotificationChime, ToastMessage } from './components/NotificationToast.js';
import { NotificationsCenter } from './components/NotificationsCenter.js';
import { ProfileView } from './components/ProfileView.js';
import { QrCodeModal } from './components/QrCodeModal.js';
import { RestoreEmailModal } from './components/RestoreEmailModal.js';
import { SettingsView } from './components/SettingsView.js';
import { Sidebar } from './components/Sidebar.js';

import { AuthProvider, useAuth } from './context/AuthContext.js';
import { db } from './lib/firebase.js';
import { api } from './services/api.js';
import {
  AdminStats,
  DashboardTab,
  EmailDetail,
  EmailSummary,
  MailboxInfo,
  MailboxRecord,
  NotificationItem,
  TransactionRecord,
  UserSettings,
} from './types.js';

function MainApp() {
  const {
    currentUser,
    userProfile,
    addNotification,
    awardXpAndCoins,
    checkAndAwardAchievements,
  } = useAuth();

  // Navigation & View State
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [showLanding, setShowLanding] = useState(!api.getSavedMailbox() && !currentUser);

  // Mailbox State
  const [currentMailbox, setCurrentMailbox] = useState<MailboxInfo | null>(() => api.getSavedMailbox());
  const [userMailboxes, setUserMailboxes] = useState<MailboxRecord[]>([]);
  const [domains, setDomains] = useState<string[]>([
    'samakshtempmail.cyou',
    'tempmail-samaksh.com',
    'samaksh-inbox.net',
    'samakshemail.org',
    'quickotp-box.com',
    'privatemail-fast.xyz',
    'anonmail-cloud.site',
    'inbox-drop.live',
    'dev-mailshield.tech',
    'ghostmail-pass.app',
    'turbo-mailbox.email',
    'smartinbox-pro.space',
  ]);
  const [isLoadingDomains, setIsLoadingDomains] = useState(false);
  const [isCreatingMailbox, setIsCreatingMailbox] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);

  // Messages State
  const [messages, setMessages] = useState<EmailSummary[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<EmailDetail | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [inboxError, setInboxError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  // User Preferences & Settings
  const [settings, setSettings] = useState<UserSettings>({
    autoRefreshSec: 8,
    soundEnabled: true,
    audioTone: 'default',
    theme: 'dark',
    accentColor: 'cyan',
    showAvatars: true,
    compactMode: false,
    browserNotifications: false,
    leaderboardPublic: true,
    showActivity: true,
  });

  // Polling Countdown
  const [countdownSeconds, setCountdownSeconds] = useState(8);
  const [isTabVisible, setIsTabVisible] = useState(true);

  // Transactions, Notifications & Admin Stats
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);

  // Feedback Toasts & Copy State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [copiedOtp, setCopiedOtp] = useState<string | null>(null);

  // Aesthetic Anime Wallpaper State
  const [animeWallpaper, setAnimeWallpaper] = useState<AnimeWallpaperId>(() => {
    return (localStorage.getItem('samaksh_anime_wallpaper') as AnimeWallpaperId) || 'cyber_sakura';
  });
  const [showPetals, setShowPetals] = useState<boolean>(() => {
    return localStorage.getItem('samaksh_show_petals') !== 'false';
  });

  const handleSelectWallpaper = (w: AnimeWallpaperId) => {
    setAnimeWallpaper(w);
    localStorage.setItem('samaksh_anime_wallpaper', w);
  };

  const handleTogglePetals = () => {
    setShowPetals((prev) => {
      const next = !prev;
      localStorage.setItem('samaksh_show_petals', String(next));
      return next;
    });
  };

  const previousMessageCountRef = useRef<number>(0);
  const mailboxRef = useRef<MailboxInfo | null>(currentMailbox);
  mailboxRef.current = currentMailbox;

  // Toast Helper
  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev.slice(-4), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // 1. Load Available Provider Domains
  const loadDomains = useCallback(async () => {
    setIsLoadingDomains(true);
    try {
      const doms = await api.getDomains();
      if (Array.isArray(doms) && doms.length > 0) {
        setDomains(doms);
      }
    } catch (err) {
      console.error('Failed to fetch provider domains:', err);
    } finally {
      setIsLoadingDomains(false);
    }
  }, []);

  useEffect(() => {
    loadDomains();
  }, [loadDomains]);

  // 2. Real-Time Sync for User's Saved Mailboxes & History
  const refreshLocalHistory = useCallback(() => {
    if (!currentUser) {
      const historyList = api.getHistory();
      if (historyList.length > 0) {
        setUserMailboxes(historyList);
      } else {
        const localBox = api.getSavedMailbox();
        if (localBox) {
          const defaultRecord: MailboxRecord = {
            id: localBox.id || 'local_current',
            userId: 'guest',
            address: localBox.address,
            domain: localBox.domain || localBox.address.split('@')[1] || '',
            username: localBox.username || localBox.address.split('@')[0] || '',
            token: localBox.token,
            messagesCount: 0,
            status: 'active',
            createdAt: new Date(localBox.createdAt || Date.now()).toISOString(),
            expiresAt: localBox.expiresAt ? new Date(localBox.expiresAt).toISOString() : undefined,
          };
          api.addToHistory(defaultRecord);
          setUserMailboxes([defaultRecord]);
        } else {
          setUserMailboxes([]);
        }
      }
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) {
      refreshLocalHistory();
      return;
    }

    const q = query(
      collection(db, 'mailboxes'),
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: MailboxRecord[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as MailboxRecord);
      });
      setUserMailboxes(list);
    }, (error) => {
      console.error('Mailboxes sync error:', error);
      // Fallback to local history
      setUserMailboxes(api.getHistory());
    });

    return () => unsubscribe();
  }, [currentUser, refreshLocalHistory]);


  // 3. Real-Time Firestore Sync for Transactions
  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: TransactionRecord[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as TransactionRecord);
      });
      setTransactions(list);
    }, (error) => {
      console.error('Transactions sync error:', error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // 4. Real-Time Firestore Sync for Notifications
  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: NotificationItem[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as NotificationItem);
      });
      setNotifications(list);
    }, (error) => {
      console.error('Notifications sync error:', error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // 5. Fetch Admin Telemetry & Health Stats
  const refreshAdminStats = useCallback(async () => {
    try {
      const stats = await api.getAdminStats();
      setAdminStats(stats);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'admin') {
      refreshAdminStats();
    }
  }, [activeTab, refreshAdminStats]);

  // 6. Create Mailbox Action
  const handleCreateMailbox = useCallback(
    async (
      arg1?: string | { domain?: string; customUsername?: string },
      arg2?: string
    ): Promise<MailboxInfo | null> => {
      setIsCreatingMailbox(true);
      setInboxError(null);
      try {
        let domain: string | undefined;
        let customUsername: string | undefined;

        if (typeof arg1 === 'object' && arg1 !== null) {
          domain = arg1.domain ? arg1.domain.trim() : undefined;
          customUsername = arg1.customUsername ? arg1.customUsername.trim() : undefined;
        } else {
          const s1 = typeof arg1 === 'string' ? arg1.trim() : '';
          const s2 = typeof arg2 === 'string' ? arg2.trim() : '';

          if (s1 && s2) {
            if (s1.includes('.') || domains.includes(s1)) {
              domain = s1;
              customUsername = s2;
            } else {
              customUsername = s1;
              domain = s2;
            }
          } else if (s2) {
            if (s2.includes('.') || domains.includes(s2)) {
              domain = s2;
            } else {
              customUsername = s2;
            }
          } else if (s1) {
            if (s1.includes('.') || domains.includes(s1)) {
              domain = s1;
            } else {
              customUsername = s1;
            }
          }
        }

        const newBox = await api.createMailbox({ domain, customUsername });
        setCurrentMailbox(newBox);
        setMessages([]);
        previousMessageCountRef.current = 0;
        setCountdownSeconds(settings.autoRefreshSec || 8);

        // If authenticated, persist mailbox record to Firestore
        if (currentUser) {
          const mailboxDocId = `mb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
          await setDoc(doc(db, 'mailboxes', mailboxDocId), {
            userId: currentUser.uid,
            address: newBox.address,
            domain: newBox.domain || newBox.address.split('@')[1] || '',
            username: newBox.username || newBox.address.split('@')[0] || '',
            token: newBox.token,
            messagesCount: 0,
            status: 'active',
            createdAt: new Date().toISOString(),
            expiresAt: newBox.expiresAt || null,
          });

          // Update profile count and award coins & achievements
          await updateDoc(doc(db, 'users', currentUser.uid), {
            emailsCreatedCount: (userProfile?.emailsCreatedCount || 0) + 1,
            updatedAt: new Date().toISOString(),
          });
          await awardXpAndCoins(15, 5, `Created mailbox ${newBox.address}`);
          await checkAndAwardAchievements('email');

          addNotification({
            type: 'email',
            title: 'New Mailbox Provisioned',
            message: `Active address: ${newBox.address} (+5 🪙 earned)`,
          });
        }

        addToast({
          type: 'info',
          title: 'Disposable Address Ready',
          description: newBox.address,
        });

        // Switch to inbox tab
        setActiveTab('inbox');
        return newBox;
      } catch (err: any) {
        console.error('Create mailbox error:', err);
        setInboxError(err?.message || 'Failed to provision mailbox');
        addToast({
          type: 'info',
          title: 'Provisioning Error',
          description: err?.message || 'Please select another domain or try again.',
        });
        return null;
      } finally {
        setIsCreatingMailbox(false);
      }
    },
    [currentUser, userProfile, domains, settings.autoRefreshSec, awardXpAndCoins, checkAndAwardAchievements, addNotification, addToast]
  );

  // Initial mailbox creation on fresh landing if none exists
  useEffect(() => {
    if (!currentMailbox) {
      handleCreateMailbox();
    }
  }, [currentMailbox, handleCreateMailbox]);

  // 7. Fetch Messages Handler
  const fetchInboxMessages = useCallback(
    async (isManual: boolean = false) => {
      const box = mailboxRef.current;
      if (!box) return;

      setIsRefreshing(true);
      try {
        const fetched = await api.getMessages(box);
        setInboxError(null);
        setLastRefreshed(new Date());

        // Check for new messages arrived
        if (fetched.length > previousMessageCountRef.current) {
          const newCount = fetched.length - previousMessageCountRef.current;
          const newEmails = fetched.slice(0, newCount);
          const firstNew = newEmails[0];

          if (settings.soundEnabled) {
            playNotificationChime(settings.audioTone || 'crystal');
          }

          if (firstNew?.detectedOtp) {
            addToast({
              type: 'otp',
              title: 'Verification OTP Code Received!',
              description: `${firstNew.from?.name || firstNew.from?.address}: ${firstNew.subject}`,
              otpCode: firstNew.detectedOtp.code,
            });

            if (currentUser) {
              await updateDoc(doc(db, 'users', currentUser.uid), {
                otpsReceivedCount: (userProfile?.otpsReceivedCount || 0) + 1,
                messagesReceivedCount: (userProfile?.messagesReceivedCount || 0) + 1,
                updatedAt: new Date().toISOString(),
              });
              await awardXpAndCoins(25, 10, `Extracted OTP ${firstNew.detectedOtp.code}`);
              await checkAndAwardAchievements('otp');

              addNotification({
                type: 'otp',
                title: `Verification Code: ${firstNew.detectedOtp.code}`,
                message: `From ${firstNew.from?.address} on mailbox ${box.address}`,
              });
            }
          } else if (firstNew) {
            addToast({
              type: 'email',
              title: 'New Email Received',
              description: `${firstNew.from?.name || firstNew.from?.address}: ${firstNew.subject}`,
            });

            if (currentUser) {
              await updateDoc(doc(db, 'users', currentUser.uid), {
                messagesReceivedCount: (userProfile?.messagesReceivedCount || 0) + 1,
                updatedAt: new Date().toISOString(),
              });
              await awardXpAndCoins(10, 3, `Received email: ${firstNew.subject}`);
              await checkAndAwardAchievements('email');
            }
          }
        }

        previousMessageCountRef.current = fetched.length;
        setMessages(fetched);
      } catch (err: any) {
        if (err?.message === 'SESSION_EXPIRED') {
          console.warn('[Inbox] Mailbox session expired, generating new address...');
          setInboxError('Mailbox session expired. Re-generating address...');
          handleCreateMailbox();
        } else if (err?.name === 'TypeError' || String(err?.message).toLowerCase().includes('failed to fetch')) {
          // Transient network drop or server reload - do not disrupt UI with red banner, silently retry on next interval
          console.debug('[Inbox] Transient network hiccup during refresh, will retry next tick.');
        } else {
          console.error('Fetch messages error:', err);
          setInboxError(err?.message || 'Inbox check failed');
        }
      } finally {
        setIsRefreshing(false);
      }
    },
    [settings.soundEnabled, currentUser, checkAndAwardAchievements, addNotification, addToast, handleCreateMailbox]
  );

  // Tab visibility listener
  useEffect(() => {
    const handleVisChange = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisChange);
    return () => document.removeEventListener('visibilitychange', handleVisChange);
  }, []);

  // Polling loop
  useEffect(() => {
    if (!currentMailbox || !isTabVisible || settings.autoRefreshSec === 0) return;

    fetchInboxMessages();

    const interval = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          fetchInboxMessages();
          return settings.autoRefreshSec || 8;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentMailbox, isTabVisible, settings.autoRefreshSec, fetchInboxMessages]);

  // Select Message & Read Detail
  const handleSelectMessage = async (summary: EmailSummary) => {
    if (!currentMailbox) return;
    setIsViewerOpen(true);
    setIsLoadingDetail(true);

    // Optimistically mark seen
    setMessages((prev) =>
      prev.map((m) => (m.id === summary.id ? { ...m, seen: true } : m))
    );

    try {
      const detail = await api.getMessage(currentMailbox, summary.id);
      setSelectedEmail(detail);
    } catch (err: any) {
      console.error('Failed to get email detail:', err);
      addToast({
        type: 'info',
        title: 'Error loading email body',
        description: err?.message || 'Could not retrieve full message',
      });
    } finally {
      setIsLoadingDetail(false);
    }
  };

  // Delete Single Message
  const handleDeleteMessage = async (msgId: string) => {
    if (!currentMailbox) return;
    try {
      await api.deleteMessage(currentMailbox, msgId);
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      previousMessageCountRef.current = Math.max(0, previousMessageCountRef.current - 1);
      if (selectedEmail?.id === msgId) {
        setIsViewerOpen(false);
        setSelectedEmail(null);
      }
      addToast({
        type: 'info',
        title: 'Message Deleted',
        description: 'Removed from disposable inbox',
      });
    } catch (err: any) {
      console.error('Delete message error:', err);
    }
  };

  // Copy OTP code
  const handleCopyOtp = (otp: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(otp);
    setCopiedOtp(otp);
    addToast({
      type: 'otp',
      title: 'Verification Code Copied',
      description: `Copied: ${otp}`,
    });
    setTimeout(() => setCopiedOtp(null), 2000);
  };

  // Select Mailbox from My Emails or History
  const handleSelectSavedMailbox = (mbRecord: MailboxRecord) => {
    const newBox: MailboxInfo = {
      id: mbRecord.id,
      address: mbRecord.address,
      token: mbRecord.token,
      domain: mbRecord.domain,
      username: mbRecord.address.split('@')[0] || 'user',
      createdAt: typeof mbRecord.createdAt === 'number' ? mbRecord.createdAt : new Date(mbRecord.createdAt).getTime() || Date.now(),
      expiresAt: mbRecord.expiresAt ? (typeof mbRecord.expiresAt === 'number' ? mbRecord.expiresAt : new Date(mbRecord.expiresAt).getTime()) : null,
    };
    api.saveMailbox(newBox);
    setCurrentMailbox(newBox);
    setMessages([]);
    previousMessageCountRef.current = 0;
    setActiveTab('inbox');
    addToast({
      type: 'info',
      title: 'Switched Active Mailbox',
      description: newBox.address,
    });
  };

  // Restore / Add Existing Mailbox Handler (Transfer from another account or re-claim)
  const handleRestoreMailbox = async (address: string, accessKey?: string): Promise<boolean> => {
    try {
      const restored = await api.restoreMailbox({
        address,
        accessKey,
        userId: currentUser?.uid,
      });

      setCurrentMailbox(restored);
      api.saveMailbox(restored);
      setMessages([]);
      previousMessageCountRef.current = 0;

      // If user is authenticated, sync to Firestore
      if (currentUser) {
        const mailboxDocId = `mb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        await setDoc(doc(db, 'mailboxes', mailboxDocId), {
          userId: currentUser.uid,
          address: restored.address,
          domain: restored.domain || restored.address.split('@')[1] || '',
          username: restored.username || restored.address.split('@')[0] || '',
          token: restored.token,
          transferKey: restored.transferKey || null,
          messagesCount: 0,
          status: 'active',
          createdAt: new Date().toISOString(),
          expiresAt: restored.expiresAt || null,
        });

        await awardXpAndCoins(10, 5, `Restored mailbox ${restored.address}`);
      } else {
        refreshLocalHistory();
      }

      addToast({
        type: 'info',
        title: 'Mailbox Claimed & Restored',
        description: `Now active: ${restored.address}`,
      });

      setActiveTab('inbox');
      return true;
    } catch (err: any) {
      console.error('Failed to restore mailbox:', err);
      throw err;
    }
  };

  // Delete & Release Mailbox (allows transfer to another device / account)
  const handleDeleteSavedMailbox = async (id: string, address?: string) => {
    try {
      // 1. Release claim on server so it can be claimed/transferred elsewhere
      const targetIdentifier = address || id;
      await api.releaseMailbox(targetIdentifier, currentUser?.uid);

      // 2. Remove locally
      api.deleteFromHistory(id);
      if (address) {
        api.deleteFromHistory(address);
      }

      // 3. Remove from Firestore if authenticated
      if (currentUser) {
        await deleteDoc(doc(db, 'mailboxes', id)).catch(() => {});
      } else {
        setUserMailboxes(api.getHistory());
      }

      // 4. If this was the current active mailbox, switch or create a fresh one
      if (currentMailbox && (currentMailbox.id === id || currentMailbox.address === id || currentMailbox.address === address)) {
        const remaining = api.getHistory();
        if (remaining.length > 0) {
          handleSelectSavedMailbox(remaining[0]);
        } else {
          handleCreateMailbox();
        }
      }

      addToast({
        type: 'info',
        title: 'Mailbox Released & Removed',
        description: `Unlocked for transfer to any other account/device`,
      });
    } catch (err: any) {
      console.error('Failed to delete mailbox doc:', err);
    }
  };

  // Clear all mailbox records
  const handleClearAllHistory = async () => {
    try {
      api.clearHistory();
      if (currentUser) {
        const snap = await getDocs(query(collection(db, 'mailboxes'), where('userId', '==', currentUser.uid)));
        snap.forEach(async (d) => {
          await deleteDoc(doc(db, 'mailboxes', d.id));
        });
      }
      setUserMailboxes([]);
      addToast({
        type: 'info',
        title: 'History Cleared',
        description: 'All saved mailbox logs deleted',
      });
    } catch (err) {
      console.error('Failed to clear history:', err);
    }
  };


  // Notification Handlers
  const handleMarkAllNotificationsRead = async () => {
    if (!currentUser) return;
    try {
      const unread = notifications.filter((n) => !n.read);
      for (const n of unread) {
        await updateDoc(doc(db, 'notifications', n.id), { read: true });
      }
      addToast({
        type: 'info',
        title: 'Notifications Updated',
        description: 'All notifications marked as read',
      });
    } catch (err) {
      console.error('Failed to mark notifications read:', err);
    }
  };

  const handleClearAllNotifications = async () => {
    if (!currentUser) return;
    try {
      for (const n of notifications) {
        await deleteDoc(doc(db, 'notifications', n.id));
      }
      addToast({
        type: 'info',
        title: 'Notifications Cleared',
        description: 'All notification alerts deleted',
      });
    } catch (err) {
      console.error('Failed to clear notifications:', err);
    }
  };

  // Open Auth Modal
  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  // Notification Click
  const handleNotificationClick = (item: NotificationItem) => {
    if (item.type === 'email' || item.type === 'otp') {
      setActiveTab('inbox');
    } else {
      setActiveTab('overview');
    }
  };


  const unreadNotifications = notifications.filter((n) => !n.read);

  // If user is guest and lands on homepage, show interactive landing unless navigated to app
  if (showLanding && !currentUser) {
    return (
      <ErrorBoundary fallbackTitle="Application Error" fallbackMessage="An error occurred on the landing view.">
        <AnimeBackground wallpaperId={animeWallpaper} showPetals={showPetals} />
        <LandingPage
          mailbox={currentMailbox}
          messages={messages}
          isRefreshing={isRefreshing}
          countdownSeconds={countdownSeconds}
          onGenerateNew={() => handleCreateMailbox()}
          onRefreshInbox={() => fetchInboxMessages(true)}
          onOpenAuthModal={handleOpenAuth}
          onSelectMessage={handleSelectMessage}
          onEnterDashboardAsGuest={() => setShowLanding(false)}
          onCopyOtp={handleCopyOtp}
          copiedOtp={copiedOtp}
        />

        <AuthModal
          isOpen={isAuthModalOpen}
          initialMode={authModalMode}
          onClose={() => setIsAuthModalOpen(false)}
        />

        <EmailViewerModal
          email={selectedEmail}
          isOpen={isViewerOpen}
          isLoading={isLoadingDetail}
          onClose={() => {
            setIsViewerOpen(false);
            setSelectedEmail(null);
          }}
          onDelete={handleDeleteMessage}
          onCopyOtp={handleCopyOtp}
          copiedOtp={copiedOtp}
        />

        <NotificationToast
          toasts={toasts}
          onDismiss={removeToast}
          onCopyOtp={handleCopyOtp}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary fallbackTitle="Dashboard Error" fallbackMessage="A critical error occurred while rendering the dashboard.">
      <div className="relative min-h-screen bg-slate-950/90 text-slate-100 flex font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
        {/* Aesthetic Anime Background Canvas */}
        <AnimeBackground wallpaperId={animeWallpaper} showPetals={showPetals} />

        {/* 1. Desktop & Mobile Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setIsMobileSidebarOpen(false);
          }}
          unreadNotificationsCount={unreadNotifications.length}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onOpenAuthModal={handleOpenAuth}
        />

        {/* 2. Main Body Content Area */}
        <div className="relative z-10 flex-1 flex flex-col min-w-0 lg:pl-64">
          {/* Top Navbar */}
          <Navbar
            currentMailbox={currentMailbox}
            unreadNotifications={unreadNotifications}
            currentWallpaper={animeWallpaper}
            onSelectWallpaper={handleSelectWallpaper}
            showPetals={showPetals}
            onTogglePetals={handleTogglePetals}
            onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
            onSelectTab={setActiveTab}
            onOpenAuthModal={handleOpenAuth}
            onNotificationClick={handleNotificationClick}
          />

          {/* View Routing */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {activeTab === 'overview' && (
              <ErrorBoundary fallbackTitle="Overview Error" fallbackMessage="Unable to load dashboard overview.">
                <DashboardOverview
                  currentMailbox={currentMailbox}
                  userMailboxes={userMailboxes}
                  history={userMailboxes}
                  messages={messages}
                  transactions={transactions}
                  onSelectTab={setActiveTab}
                  onGenerateNew={() => handleCreateMailbox()}
                  onSelectMailbox={handleSelectSavedMailbox}
                  onSelectMessage={handleSelectMessage}
                  onCopyOtp={handleCopyOtp}
                  copiedOtp={copiedOtp}
                />
              </ErrorBoundary>
            )}


            {(activeTab === 'create-email' || activeTab === 'generator') && (
              <ErrorBoundary fallbackTitle="Generator Error" fallbackMessage="Unable to load email generator.">
                <EmailGeneratorView
                  domains={domains}
                  isLoadingDomains={isLoadingDomains}
                  isCreating={isCreatingMailbox}
                  onGenerate={handleCreateMailbox}
                  onOpenRestoreModal={() => setIsRestoreModalOpen(true)}
                  onSuccessNavigateInbox={() => setActiveTab('inbox')}
                  onReloadDomains={loadDomains}
                />
              </ErrorBoundary>
            )}

            {activeTab === 'inbox' && (
              <ErrorBoundary fallbackTitle="Inbox Error" fallbackMessage="Unable to load inbox messages.">
                <InboxView
                  mailbox={currentMailbox}
                  messages={messages}
                  isRefreshing={isRefreshing}
                  countdownSeconds={countdownSeconds}
                  error={inboxError}
                  selectedMessageId={selectedEmail?.id || null}
                  onRefresh={() => fetchInboxMessages(true)}
                  onSelectMessage={handleSelectMessage}
                  onDeleteMessage={handleDeleteMessage}
                  onCopyOtp={handleCopyOtp}
                  copiedOtp={copiedOtp}
                  onGenerateNew={() => handleCreateMailbox()}
                  onOpenQr={() => setIsQrOpen(true)}
                />
              </ErrorBoundary>
            )}

            {activeTab === 'my-emails' && (
              <ErrorBoundary fallbackTitle="My Emails Error" fallbackMessage="Unable to load saved emails.">
                <MyEmailsView
                  mailboxes={userMailboxes}
                  currentMailbox={currentMailbox}
                  activeAddress={currentMailbox?.address || ''}
                  onSelectMailbox={handleSelectSavedMailbox}
                  onDeleteMailbox={handleDeleteSavedMailbox}
                  onOpenRestoreModal={() => setIsRestoreModalOpen(true)}
                  onCreateNew={() => setActiveTab('create-email')}
                  onOpenInbox={() => setActiveTab('inbox')}
                  onOpenGenerator={() => setActiveTab('create-email')}
                  onOpenAuthModal={() => handleOpenAuth('register')}
                />
              </ErrorBoundary>
            )}

            {activeTab === 'history' && (
              <ErrorBoundary fallbackTitle="History Error" fallbackMessage="Unable to load email history.">
                <EmailHistoryView
                  history={userMailboxes}
                  currentMailbox={currentMailbox}
                  onSelectMailbox={handleSelectSavedMailbox}
                  onDeleteRecord={handleDeleteSavedMailbox}
                  onClearAllHistory={handleClearAllHistory}
                />
              </ErrorBoundary>
            )}


            {activeTab === 'notifications' && (
              <ErrorBoundary fallbackTitle="Notifications Error" fallbackMessage="Unable to load notifications.">
                <NotificationsCenter
                  notifications={notifications}
                  onMarkAllRead={handleMarkAllNotificationsRead}
                  onClearAll={handleClearAllNotifications}
                  onNotificationClick={handleNotificationClick}
                />
              </ErrorBoundary>
            )}


            {activeTab === 'profile' && (
              <ErrorBoundary fallbackTitle="Profile Error" fallbackMessage="Unable to load profile.">
                <ProfileView />
              </ErrorBoundary>
            )}

            {activeTab === 'settings' && (
              <ErrorBoundary fallbackTitle="Settings Error" fallbackMessage="Unable to load settings.">
                <SettingsView
                  settings={settings}
                  onUpdateSettings={(newSet) => setSettings((prev) => ({ ...prev, ...newSet }))}
                  onClearAllHistory={handleClearAllHistory}
                />
              </ErrorBoundary>
            )}

            {activeTab === 'admin' && (
              <ErrorBoundary fallbackTitle="Admin Error" fallbackMessage="Unable to load admin console.">
                <AdminPanelView
                  adminStats={adminStats}
                  onRefreshStats={refreshAdminStats}
                />
              </ErrorBoundary>
            )}

            {activeTab === 'help' && (
              <ErrorBoundary fallbackTitle="Help & FAQ Error" fallbackMessage="Unable to load Help & FAQ.">
                <HelpFaqView />
              </ErrorBoundary>
            )}
          </main>
        </div>

        {/* 3. Global Overlays & Modals */}
        <AuthModal
          isOpen={isAuthModalOpen}
          initialMode={authModalMode}
          onClose={() => setIsAuthModalOpen(false)}
        />

        <EmailViewerModal
          email={selectedEmail}
          isOpen={isViewerOpen}
          isLoading={isLoadingDetail}
          onClose={() => {
            setIsViewerOpen(false);
            setSelectedEmail(null);
          }}
          onDelete={handleDeleteMessage}
          onCopyOtp={handleCopyOtp}
          copiedOtp={copiedOtp}
        />

        {currentMailbox && (
          <QrCodeModal
            email={currentMailbox.address}
            isOpen={isQrOpen}
            onClose={() => setIsQrOpen(false)}
          />
        )}

        <RestoreEmailModal
          isOpen={isRestoreModalOpen}
          onClose={() => setIsRestoreModalOpen(false)}
          onRestore={handleRestoreMailbox}
        />

        <NotificationToast
          toasts={toasts}
          onDismiss={removeToast}
          onCopyOtp={handleCopyOtp}
        />
      </div>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
