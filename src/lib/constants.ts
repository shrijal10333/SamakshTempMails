import { AchievementItem, ShopItem } from '../types.js';

export const ACHIEVEMENTS_LIST: AchievementItem[] = [
  {
    id: 'first_email',
    name: 'First Shield',
    description: 'Create your very first disposable temporary email',
    category: 'emails',
    icon: '🛡️',
    requiredCount: 1,
    rewardCoins: 50,
    rewardXp: 50,
  },
  {
    id: 'first_message',
    name: 'Inbox Contact',
    description: 'Receive your first real incoming email message',
    category: 'emails',
    icon: '📨',
    requiredCount: 1,
    rewardCoins: 50,
    rewardXp: 50,
  },
  {
    id: 'otp_hunter',
    name: 'OTP Hunter',
    description: 'Automatically detect and copy a verification code',
    category: 'otp',
    icon: '⚡',
    requiredCount: 1,
    rewardCoins: 100,
    rewardXp: 100,
  },
  {
    id: 'emails_10',
    name: 'Privacy Apprentice',
    description: 'Generate 10 disposable email addresses',
    category: 'emails',
    icon: '🚀',
    requiredCount: 10,
    rewardCoins: 150,
    rewardXp: 150,
  },
  {
    id: 'emails_50',
    name: 'Anonymity Virtuoso',
    description: 'Generate 50 disposable email addresses',
    category: 'emails',
    icon: '🔮',
    requiredCount: 50,
    rewardCoins: 350,
    rewardXp: 350,
  },
  {
    id: 'emails_100',
    name: 'TempMail Legend',
    description: 'Generate 100 disposable email addresses',
    category: 'emails',
    icon: '👑',
    requiredCount: 100,
    rewardCoins: 750,
    rewardXp: 800,
  },
  {
    id: 'streak_3',
    name: '3-Day Devotion',
    description: 'Maintain a 3-day consecutive daily claim streak',
    category: 'streak',
    icon: '🔥',
    requiredCount: 3,
    rewardCoins: 100,
    rewardXp: 100,
  },
  {
    id: 'streak_7',
    name: 'Week of Freedom',
    description: 'Complete a full 7-day daily claim streak',
    category: 'streak',
    icon: '🌟',
    requiredCount: 7,
    rewardCoins: 250,
    rewardXp: 300,
  },
  {
    id: 'streak_30',
    name: 'Privacy Mastermind',
    description: 'Achieve a 30-day daily claim streak',
    category: 'streak',
    icon: '🏆',
    requiredCount: 30,
    rewardCoins: 1200,
    rewardXp: 1500,
  },
  {
    id: 'economy_starter',
    name: 'Coin Baron',
    description: 'Accumulate 500 lifetime Samaksh Coins',
    category: 'economy',
    icon: '🪙',
    requiredCount: 500,
    rewardCoins: 100,
    rewardXp: 100,
  },
  {
    id: 'shop_supporter',
    name: 'Fashion Icon',
    description: 'Unlock any cosmetic perk or badge in the Coin Shop',
    category: 'economy',
    icon: '💎',
    requiredCount: 1,
    rewardCoins: 150,
    rewardXp: 150,
  },
  {
    id: 'level_10',
    name: 'Veteran Ascendant',
    description: 'Reach Account Level 10 on the platform',
    category: 'level',
    icon: '🎖️',
    requiredCount: 10,
    rewardCoins: 300,
    rewardXp: 400,
  },
];

export const SHOP_ITEMS_LIST: ShopItem[] = [
  // Badges
  {
    id: 'badge_cyan_shield',
    name: 'Cyan Aegis Badge',
    description: 'Glowing holographic cyber shield displayed on your profile and leaderboards',
    category: 'badge',
    price: 150,
    icon: '🛡️',
    previewValue: '🛡️ Cyan Aegis',
  },
  {
    id: 'badge_gold_crown',
    name: 'Golden Monarch Crown',
    description: 'Prestigious royal crown signifying elite TempMail supporter status',
    category: 'badge',
    price: 400,
    icon: '👑',
    previewValue: '👑 Golden Crown',
  },
  {
    id: 'badge_neon_zap',
    name: 'Cyber Bolt Badge',
    description: 'Hyper-charged lightning badge for instant verification seekers',
    category: 'badge',
    price: 250,
    icon: '⚡',
    previewValue: '⚡ Cyber Bolt',
  },
  {
    id: 'badge_stealth_ninja',
    name: 'Shadow Ninja Mask',
    description: 'Mysterious stealth mask for pure zero-footprint operatives',
    category: 'badge',
    price: 300,
    icon: '🥷',
    previewValue: '🥷 Shadow Mask',
  },
  // Titles
  {
    id: 'title_verified_anon',
    name: 'Verified Anonymous Title',
    description: 'Showcase "🛡️ Verified Anonymous" under your username',
    category: 'title',
    price: 200,
    icon: '🏷️',
    previewValue: '🛡️ Verified Anonymous',
  },
  {
    id: 'title_otp_master',
    name: 'OTP Whisperer Title',
    description: 'Showcase "⚡ OTP Whisperer" next to your name',
    category: 'title',
    price: 250,
    icon: '⚡',
    previewValue: '⚡ OTP Whisperer',
  },
  {
    id: 'title_privacy_arch',
    name: 'Privacy Architect Title',
    description: 'Elite title denoting mastery over digital identity',
    category: 'title',
    price: 500,
    icon: '🌌',
    previewValue: '🌌 Privacy Architect',
  },
  {
    id: 'title_legend',
    name: 'TempMail Royalty Title',
    description: 'The highest cosmetic honor in the Samaksh TempMail ecosystem',
    category: 'title',
    price: 800,
    icon: '👑',
    previewValue: '👑 TempMail Royalty',
  },
  // Themes
  {
    id: 'theme_cyber_neon',
    name: 'Cyber Neon Theme',
    description: 'Vibrant cyan & electric violet glow styling across your dashboard',
    category: 'theme',
    price: 350,
    icon: '🎨',
    previewValue: 'cyan-purple',
  },
  {
    id: 'theme_emerald_vault',
    name: 'Emerald Matrix Theme',
    description: 'Deep obsidian and phosphor matrix green dashboard highlights',
    category: 'theme',
    price: 350,
    icon: '🟢',
    previewValue: 'emerald-teal',
  },
  {
    id: 'theme_solar_gold',
    name: 'Solar Flare Gold Theme',
    description: 'Warm luxury amber and golden aura glowing accents',
    category: 'theme',
    price: 350,
    icon: '🟡',
    previewValue: 'amber-gold',
  },
];

export const DAILY_REWARDS_TABLE = [
  { day: 1, coins: 25, xp: 25 },
  { day: 2, coins: 35, xp: 35 },
  { day: 3, coins: 50, xp: 50 },
  { day: 4, coins: 65, xp: 65 },
  { day: 5, coins: 80, xp: 80 },
  { day: 6, coins: 100, xp: 100 },
  { day: 7, coins: 200, xp: 250 },
];

export function calculateLevel(xp: number): { level: number; title: string; currentLevelXp: number; nextLevelXp: number; progressPct: number } {
  // Level formula: each level takes (level * 100) XP
  // Level 1: 0 - 100 XP
  // Level 2: 100 - 300 XP
  // Level 3: 300 - 600 XP ...
  let lvl = 1;
  let accumulatedXp = 0;

  while (true) {
    const requiredForNext = lvl * 100;
    if (xp < accumulatedXp + requiredForNext) {
      const currentLevelXp = xp - accumulatedXp;
      const progressPct = Math.min(100, Math.max(0, Math.round((currentLevelXp / requiredForNext) * 100)));
      
      let title = 'Newbie Scout';
      if (lvl >= 50) title = 'Cyber Legend';
      else if (lvl >= 20) title = 'TempMail Veteran';
      else if (lvl >= 10) title = 'Privacy Pro';
      else if (lvl >= 5) title = 'Active Tester';

      return {
        level: lvl,
        title,
        currentLevelXp,
        nextLevelXp: requiredForNext,
        progressPct,
      };
    }
    accumulatedXp += requiredForNext;
    lvl++;
  }
}
