import React, { useMemo } from 'react';

export type AnimeWallpaperId = 'cyber_sakura' | 'celestial_twilight' | 'lofi_night' | 'sunset_dream';

export interface AnimeWallpaperInfo {
  id: AnimeWallpaperId;
  name: string;
  category: string;
  previewColor: string;
  url: string;
}

export const ANIME_WALLPAPERS: AnimeWallpaperInfo[] = [
  {
    id: 'cyber_sakura',
    name: '🌸 Cyber Sakura Night',
    category: 'Cyberpunk Aesthetic',
    previewColor: '#7928CA',
    url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=2560&auto=format&fit=crop', // Aesthetic anime art
  },
  {
    id: 'celestial_twilight',
    name: '🌌 Shinkai Starry Sky',
    category: 'Celestial Anime',
    previewColor: '#0070F3',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=2560&auto=format&fit=crop', // Starry night anime vibe
  },
  {
    id: 'lofi_night',
    name: '🏮 Lofi Tokyo City',
    category: 'Lofi Aesthetic',
    previewColor: '#FF0080',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=2560&auto=format&fit=crop', // Neon aesthetic night
  },
  {
    id: 'sunset_dream',
    name: '🌅 Anime Sunset Horizon',
    category: 'Sunset Aesthetic',
    previewColor: '#F5A623',
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2560&auto=format&fit=crop', // Dreamy twilight landscape
  },
];

interface AnimeBackgroundProps {
  wallpaperId?: AnimeWallpaperId;
  customUrl?: string;
  showPetals?: boolean;
  dimLevel?: 'subtle' | 'medium' | 'high';
}

export const AnimeBackground: React.FC<AnimeBackgroundProps> = ({
  wallpaperId = 'cyber_sakura',
  customUrl,
  showPetals = true,
  dimLevel = 'medium',
}) => {
  const activeWallpaper = useMemo(() => {
    return ANIME_WALLPAPERS.find((w) => w.id === wallpaperId) || ANIME_WALLPAPERS[0];
  }, [wallpaperId]);

  const bgUrl = customUrl || activeWallpaper.url;

  const overlayOpacity = {
    subtle: 'bg-slate-950/60',
    medium: 'bg-slate-950/75',
    high: 'bg-slate-950/88',
  }[dimLevel];

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {/* 1. Base Wallpaper Image with smooth blend */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700 transform scale-105"
        style={{
          backgroundImage: `url("${bgUrl}")`,
          filter: 'saturate(1.2) contrast(1.08) brightness(0.75)',
        }}
      />

      {/* 2. Dark Ambient Glass Gradient Overlay */}
      <div className={`absolute inset-0 ${overlayOpacity} backdrop-blur-[2px] transition-colors duration-500`} />

      {/* 3. Luminous Anime Gradient Veils */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-purple-950/40 via-cyan-950/20 to-transparent mix-blend-screen" />
      <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* 4. Floating Anime Sakura / Star Particles */}
      {showPetals && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Animated floating particles */}
          <div className="anime-petal petal-1" />
          <div className="anime-petal petal-2" />
          <div className="anime-petal petal-3" />
          <div className="anime-petal petal-4" />
          <div className="anime-petal petal-5" />
          <div className="anime-petal petal-6" />
          <div className="anime-petal petal-7" />
          <div className="anime-petal petal-8" />
        </div>
      )}
    </div>
  );
};
