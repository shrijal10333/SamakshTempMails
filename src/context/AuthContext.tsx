import confetti from 'canvas-confetti';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { ACHIEVEMENTS_LIST, calculateLevel, DAILY_REWARDS_TABLE, SHOP_ITEMS_LIST } from '../lib/constants.js';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase.js';
import { ShopItem, UserProfile } from '../types.js';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  isGuest: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, displayName: string, username: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
  claimDailyReward: () => Promise<{ success: boolean; message: string; coinsEarned: number; newStreak: number }>;
  purchaseShopItem: (item: ShopItem) => Promise<{ success: boolean; message: string }>;
  awardXpAndCoins: (xp: number, coins: number, reason: string) => Promise<void>;
  checkAndAwardAchievements: (trigger?: 'email' | 'otp' | 'streak' | 'economy') => Promise<void>;
  addNotification: (item: { type: 'email' | 'otp' | 'reward' | 'achievement' | 'shop'; title: string; message: string }) => Promise<void>;
  setGuestMode: (val: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  const isAdmin = Boolean(
    currentUser?.email === 'samaksh1012@gmail.com' ||
    currentUser?.email === 'nehachammarrr@gmail.com' ||
    userProfile?.role === 'admin'
  );

  // Trigger celebration confetti
  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'],
      });
    } catch (e) {
      // ignore
    }
  };

  // 1. Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (!user) {
        setUserProfile(null);
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time Firestore sync for logged-in user profile
  useEffect(() => {
    if (!currentUser) return;

    const userDocRef = doc(db, 'users', currentUser.uid);

    // Initial check or bootstrap
    const checkAndInitProfile = async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          const isUserAdmin = currentUser.email === 'samaksh1012@gmail.com' || currentUser.email === 'nehachammarrr@gmail.com';
          const defaultUsername =
            currentUser.displayName?.toLowerCase().replace(/[^a-z0-9]/g, '') ||
            `user${currentUser.uid.slice(0, 6)}`;

          const initialProfile: UserProfile = {
            id: currentUser.uid,
            email: currentUser.email || '',
            displayName: currentUser.displayName || defaultUsername,
            username: defaultUsername,
            photoURL: currentUser.photoURL || '',
            bio: 'TempMail enthusiast & privacy advocate.',
            coins: 100, // Welcome bonus
            lifetimeCoins: 100,
            xp: 100,
            level: 1,
            dailyStreak: 0,
            activeBadge: 'badge_cyan_shield',
            activeTheme: 'cyan-purple',
            unlockedItems: ['badge_cyan_shield', 'theme_cyber_neon'],
            emailsCreatedCount: 0,
            messagesReceivedCount: 0,
            otpsReceivedCount: 0,
            role: isUserAdmin ? 'admin' : 'user',
            status: 'active',
            isLeaderboardPublic: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          await setDoc(userDocRef, initialProfile);

          // Add welcome transaction
          await addDoc(collection(db, 'transactions'), {
            userId: currentUser.uid,
            amount: 100,
            type: 'BONUS',
            reason: '🎁 Welcome to Samaksh TempMail sign-up bonus',
            balanceBefore: 0,
            balanceAfter: 100,
            createdAt: new Date().toISOString(),
          });

          // Add welcome notification
          await addDoc(collection(db, 'notifications'), {
            userId: currentUser.uid,
            title: 'Welcome to Samaksh TempMail!',
            message: 'Your account is ready. 100 Samaksh Coins have been credited to your wallet.',
            type: 'reward',
            read: false,
            createdAt: new Date().toISOString(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${currentUser.uid}`);
      }
    };

    checkAndInitProfile();

    const unsubDoc = onSnapshot(
      userDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        }
        setIsLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
      }
    );

    return () => unsubDoc();
  }, [currentUser]);

  // Auth Operations
  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
    setIsGuest(false);
  };

  const register = async (email: string, pass: string, displayName: string, username: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    const isUserAdmin = email === 'samaksh1012@gmail.com' || email === 'nehachammarrr@gmail.com';
    const cleanUsername = username.toLowerCase().replace(/[^a-z0-9]/g, '') || `user${cred.user.uid.slice(0, 5)}`;

    const newProfile: UserProfile = {
      id: cred.user.uid,
      email,
      displayName: displayName || cleanUsername,
      username: cleanUsername,
      photoURL: '',
      bio: 'TempMail enthusiast & privacy advocate.',
      coins: 100,
      lifetimeCoins: 100,
      xp: 100,
      level: 1,
      dailyStreak: 0,
      activeBadge: 'badge_cyan_shield',
      activeTheme: 'cyan-purple',
      unlockedItems: ['badge_cyan_shield', 'theme_cyber_neon'],
      emailsCreatedCount: 0,
      messagesReceivedCount: 0,
      otpsReceivedCount: 0,
      role: isUserAdmin ? 'admin' : 'user',
      status: 'active',
      isLeaderboardPublic: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await setDoc(doc(db, 'users', cred.user.uid), newProfile);
    setIsGuest(false);
  };

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
    setIsGuest(false);
  };

  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!currentUser || !userProfile) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        ...data,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
    }
  };

  // Economy & Rewards
  const claimDailyReward = async () => {
    if (!currentUser || !userProfile) {
      return { success: false, message: 'Please log in to claim rewards.', coinsEarned: 0, newStreak: 0 };
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const lastClaim = userProfile.lastClaimDate;

    if (lastClaim === todayStr) {
      return { success: false, message: 'You have already claimed your daily reward today!', coinsEarned: 0, newStreak: userProfile.dailyStreak };
    }

    let newStreak = 1;
    if (lastClaim) {
      const lastDate = new Date(lastClaim);
      const todayDate = new Date(todayStr);
      const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        newStreak = userProfile.dailyStreak >= 7 ? 1 : userProfile.dailyStreak + 1;
      }
    }

    const rewardEntry = DAILY_REWARDS_TABLE[(newStreak - 1) % 7] || DAILY_REWARDS_TABLE[0];
    const coinsEarned = rewardEntry.coins;
    const xpEarned = rewardEntry.xp;

    const newCoins = (userProfile.coins || 0) + coinsEarned;
    const newLifetime = (userProfile.lifetimeCoins || 0) + coinsEarned;
    const newXp = (userProfile.xp || 0) + xpEarned;
    const { level } = calculateLevel(newXp);

    try {
      // Update User Document
      await updateDoc(doc(db, 'users', currentUser.uid), {
        coins: newCoins,
        lifetimeCoins: newLifetime,
        xp: newXp,
        level,
        dailyStreak: newStreak,
        lastClaimDate: todayStr,
        updatedAt: new Date().toISOString(),
      });

      // Record Transaction
      await addDoc(collection(db, 'transactions'), {
        userId: currentUser.uid,
        amount: coinsEarned,
        type: 'DAILY_REWARD',
        reason: `🎁 Day ${newStreak} Daily Reward Claim`,
        balanceBefore: userProfile.coins,
        balanceAfter: newCoins,
        createdAt: new Date().toISOString(),
      });

      // Add Notification
      await addDoc(collection(db, 'notifications'), {
        userId: currentUser.uid,
        title: `Day ${newStreak} Reward Claimed!`,
        message: `You earned +${coinsEarned} 🪙 Samaksh Coins & +${xpEarned} XP. Keep up the streak!`,
        type: 'reward',
        read: false,
        createdAt: new Date().toISOString(),
      });

      triggerConfetti();

      // Check streak achievements
      if (newStreak >= 3) {
        checkAndAwardAchievements('streak');
      }

      return {
        success: true,
        message: `Successfully claimed Day ${newStreak} reward! +${coinsEarned} 🪙 Coins & +${xpEarned} XP!`,
        coinsEarned,
        newStreak,
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
      return { success: false, message: 'Failed to claim reward. Please retry.', coinsEarned: 0, newStreak: userProfile.dailyStreak };
    }
  };

  const purchaseShopItem = async (item: ShopItem) => {
    if (!currentUser || !userProfile) {
      return { success: false, message: 'Please log in to purchase perks.' };
    }

    if (userProfile.unlockedItems?.includes(item.id)) {
      return { success: false, message: 'You already own this item!' };
    }

    if (userProfile.coins < item.price) {
      return { success: false, message: `Insufficient coins! You need ${item.price - userProfile.coins} more 🪙 coins.` };
    }

    const newCoins = userProfile.coins - item.price;
    const updatedUnlocked = [...(userProfile.unlockedItems || []), item.id];

    const updates: Partial<UserProfile> = {
      coins: newCoins,
      unlockedItems: updatedUnlocked,
      updatedAt: new Date().toISOString(),
    };

    if (item.category === 'badge') updates.activeBadge = item.id;
    if (item.category === 'theme') updates.activeTheme = item.previewValue;

    try {
      await updateDoc(doc(db, 'users', currentUser.uid), updates);

      // Record Transaction
      await addDoc(collection(db, 'transactions'), {
        userId: currentUser.uid,
        amount: -item.price,
        type: 'SPEND',
        reason: `🛍️ Purchased ${item.name} (${item.icon})`,
        balanceBefore: userProfile.coins,
        balanceAfter: newCoins,
        createdAt: new Date().toISOString(),
      });

      // Notification
      await addDoc(collection(db, 'notifications'), {
        userId: currentUser.uid,
        title: 'Item Unlocked!',
        message: `You purchased and activated ${item.name}.`,
        type: 'shop',
        read: false,
        createdAt: new Date().toISOString(),
      });

      triggerConfetti();
      checkAndAwardAchievements('economy');

      return { success: true, message: `Unlocked ${item.name}! Activated in your profile.` };
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
      return { success: false, message: 'Transaction failed.' };
    }
  };

  const awardXpAndCoins = async (xpGain: number, coinsGain: number, reason: string) => {
    if (!currentUser || !userProfile) return;

    const newCoins = (userProfile.coins || 0) + coinsGain;
    const newLifetime = (userProfile.lifetimeCoins || 0) + coinsGain;
    const newXp = (userProfile.xp || 0) + xpGain;
    const { level } = calculateLevel(newXp);

    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        coins: newCoins,
        lifetimeCoins: newLifetime,
        xp: newXp,
        level,
        updatedAt: new Date().toISOString(),
      });

      if (coinsGain > 0) {
        await addDoc(collection(db, 'transactions'), {
          userId: currentUser.uid,
          amount: coinsGain,
          type: 'EARN',
          reason,
          balanceBefore: userProfile.coins,
          balanceAfter: newCoins,
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      // silent
    }
  };

  const checkAndAwardAchievements = async (trigger: 'email' | 'otp' | 'streak' | 'economy') => {
    if (!currentUser || !userProfile) return;

    try {
      // Get existing unlocked achievements
      const q = query(collection(db, 'achievements'), where('userId', '==', currentUser.uid));
      const snaps = await getDocs(q);
      const unlockedIds = new Set(snaps.docs.map((d) => d.data().achievementId));

      for (const ach of ACHIEVEMENTS_LIST) {
        if (unlockedIds.has(ach.id)) continue;

        let shouldUnlock = false;
        if (ach.id === 'first_email' && (userProfile.emailsCreatedCount || 0) >= 1) shouldUnlock = true;
        if (ach.id === 'emails_10' && (userProfile.emailsCreatedCount || 0) >= 10) shouldUnlock = true;
        if (ach.id === 'emails_50' && (userProfile.emailsCreatedCount || 0) >= 50) shouldUnlock = true;
        if (ach.id === 'emails_100' && (userProfile.emailsCreatedCount || 0) >= 100) shouldUnlock = true;
        if (ach.id === 'first_message' && (userProfile.messagesReceivedCount || 0) >= 1) shouldUnlock = true;
        if (ach.id === 'otp_hunter' && (userProfile.otpsReceivedCount || 0) >= 1) shouldUnlock = true;
        if (ach.id === 'streak_3' && (userProfile.dailyStreak || 0) >= 3) shouldUnlock = true;
        if (ach.id === 'streak_7' && (userProfile.dailyStreak || 0) >= 7) shouldUnlock = true;
        if (ach.id === 'streak_30' && (userProfile.dailyStreak || 0) >= 30) shouldUnlock = true;
        if (ach.id === 'economy_starter' && (userProfile.lifetimeCoins || 0) >= 500) shouldUnlock = true;
        if (ach.id === 'shop_supporter' && (userProfile.unlockedItems || []).length > 2) shouldUnlock = true;
        if (ach.id === 'level_10' && (userProfile.level || 1) >= 10) shouldUnlock = true;

        if (shouldUnlock) {
          // Unlock achievement
          await addDoc(collection(db, 'achievements'), {
            userId: currentUser.uid,
            achievementId: ach.id,
            name: ach.name,
            description: ach.description,
            icon: ach.icon,
            rewardCoins: ach.rewardCoins,
            rewardXp: ach.rewardXp,
            unlockedAt: new Date().toISOString(),
          });

          // Award reward
          await awardXpAndCoins(ach.rewardXp, ach.rewardCoins, `🏆 Achievement Unlocked: ${ach.name}`);

          // Send notification
          await addDoc(collection(db, 'notifications'), {
            userId: currentUser.uid,
            title: `Achievement Unlocked: ${ach.name} ${ach.icon}`,
            message: `You earned +${ach.rewardCoins} 🪙 Coins and +${ach.rewardXp} XP!`,
            type: 'achievement',
            read: false,
            createdAt: new Date().toISOString(),
          });

          triggerConfetti();
        }
      }
    } catch (err) {
      // silent
    }
  };

  const addNotification = async (item: { type: 'email' | 'otp' | 'reward' | 'achievement' | 'shop'; title: string; message: string }) => {
    if (!currentUser) return;
    try {
      await addDoc(collection(db, 'notifications'), {
        userId: currentUser.uid,
        ...item,
        read: false,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      // silent
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        isAdmin,
        isGuest,
        isLoading,
        login,
        register,
        loginWithGoogle,
        logout,
        resetPassword,
        updateProfileData,
        claimDailyReward,
        purchaseShopItem,
        awardXpAndCoins,
        checkAndAwardAchievements,
        addNotification,
        setGuestMode: setIsGuest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
