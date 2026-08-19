/**
 * Types for Samaksh TempMail Platform
 */

export interface MailboxInfo {
  id: string;
  address: string;
  token: string;
  createdAt: number;
  expiresAt: number | null;
  domain: string;
  username: string;
}

export interface EmailSender {
  address: string;
  name: string;
}

export interface EmailAttachment {
  id: string;
  filename: string;
  contentType: string;
  disposition: string;
  transferEncoding: string;
  related: boolean;
  size: number;
  downloadUrl: string;
}

export interface DetectedOtp {
  code: string;
  type: 'numeric-6' | 'numeric-4' | 'numeric-5' | 'numeric-8' | 'alphanumeric' | 'generic';
  contextSnippet: string;
  confidence: number;
}

export interface EmailSummary {
  id: string;
  from: EmailSender;
  to: EmailSender[];
  subject: string;
  intro: string;
  seen: boolean;
  isDeleted: boolean;
  hasAttachments: boolean;
  size: number;
  createdAt: string;
  receivedAtTimestamp: number;
  detectedOtp?: DetectedOtp | null;
}

export interface EmailDetail extends EmailSummary {
  text: string;
  html: string[];
  attachments: EmailAttachment[];
  downloadUrl?: string;
}

export interface ProviderHealth {
  name: string;
  online: boolean;
  latencyMs: number;
  availableDomainsCount: number;
  domains: string[];
  activeMailboxesCount: number;
  totalMailboxesCreated: number;
  totalMessagesProcessed: number;
  totalOtpsExtracted: number;
  uptimeSeconds: number;
}

export interface AdminStats {
  provider: ProviderHealth;
  totalRequests: number;
  rateLimitHits: number;
  activeSessions: number;
  memoryUsageMb: number;
  rateLimitsSummary: {
    ipCount: number;
    blockedIps: number;
  };
  recentMailboxes: Array<{
    id: string;
    address: string;
    domain: string;
    createdAt: number;
    lastActive: number;
    messageCount: number;
  }>;
}

export interface CreateMailboxResponse {
  success: boolean;
  mailbox?: MailboxInfo;
  error?: string;
}

export interface GetMessagesResponse {
  success: boolean;
  messages?: EmailSummary[];
  error?: string;
}

export interface GetMessageResponse {
  success: boolean;
  message?: EmailDetail;
  error?: string;
}

export interface GetDomainsResponse {
  success: boolean;
  domains?: string[];
  error?: string;
}

// User Profile & Platform Types
export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  username: string;
  photoURL?: string;
  bio?: string;
  coins: number;
  lifetimeCoins: number;
  xp: number;
  level: number;
  dailyStreak: number;
  lastClaimDate?: string;
  activeBadge?: string;
  activeTheme?: string;
  unlockedItems: string[];
  emailsCreatedCount: number;
  messagesReceivedCount: number;
  otpsReceivedCount: number;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  isLeaderboardPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MailboxRecord {
  id: string;
  userId: string;
  address: string;
  domain: string;
  username: string;
  token: string;
  messagesCount: number;
  status: 'active' | 'expired' | 'deleted';
  createdAt: string;
  expiresAt?: string;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  amount: number;
  type: 'EARN' | 'SPEND' | 'BONUS' | 'DAILY_REWARD' | 'ADMIN_ADJUSTMENT';
  reason: string;
  balanceBefore: number;
  balanceAfter: number;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'email' | 'otp' | 'reward' | 'achievement' | 'system' | 'shop';
  read: boolean;
  link?: string;
  data?: any;
  createdAt: string;
}

export interface AchievementItem {
  id: string;
  name: string;
  description: string;
  category: 'emails' | 'otp' | 'streak' | 'economy' | 'level';
  icon: string;
  requiredCount: number;
  rewardCoins: number;
  rewardXp: number;
}

export interface AchievementUnlock {
  id: string;
  userId: string;
  achievementId: string;
  name: string;
  description: string;
  icon: string;
  rewardCoins: number;
  rewardXp: number;
  unlockedAt: string;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  category: 'badge' | 'title' | 'theme' | 'perk';
  price: number;
  icon: string;
  previewValue: string;
  requiredLevel?: number;
}

export interface UserSettings {
  theme: 'dark' | 'light' | 'system';
  accentColor: 'cyan' | 'purple' | 'emerald' | 'amber';
  compactMode: boolean;
  autoRefreshSec: number;
  soundEnabled: boolean;
  audioTone?: string;
  showAvatars?: boolean;
  browserNotifications: boolean;
  leaderboardPublic: boolean;
  showActivity: boolean;
}

export type DashboardTab =
  | 'overview'
  | 'my-emails'
  | 'inbox'
  | 'generator'
  | 'create-email'
  | 'history'
  | 'economy'
  | 'rewards'
  | 'achievements'
  | 'leaderboard'
  | 'shop'
  | 'notifications'
  | 'profile'
  | 'settings'
  | 'admin'
  | 'help';
