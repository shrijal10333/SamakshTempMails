import {
  Check,
  Coins,
  Palette,
  Shield,
  ShoppingBag,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { SHOP_ITEMS_LIST } from '../lib/constants.js';
import { ShopItem } from '../types.js';

export const ShopView: React.FC = () => {
  const { userProfile, purchaseShopItem, updateProfileData } = useAuth();
  const [activeCategory, setActiveCategory] = useState<'all' | 'badge' | 'title' | 'theme'>('all');
  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ id: string; success: boolean; message: string } | null>(null);

  const filteredItems = SHOP_ITEMS_LIST.filter((item) => {
    if (activeCategory === 'all') return true;
    return item.category === activeCategory;
  });

  const handlePurchase = async (item: ShopItem) => {
    setLoadingItemId(item.id);
    setFeedback(null);
    try {
      const res = await purchaseShopItem(item);
      setFeedback({ id: item.id, success: res.success, message: res.message });
    } catch (err: any) {
      setFeedback({ id: item.id, success: false, message: err?.message || 'Purchase failed' });
    } finally {
      setLoadingItemId(null);
    }
  };

  const handleEquip = async (item: ShopItem) => {
    if (!userProfile) return;
    if (item.category === 'badge') {
      await updateProfileData({ activeBadge: item.id });
    } else if (item.category === 'theme') {
      await updateProfileData({ activeTheme: item.previewValue });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <span>Samaksh Coin Shop</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Spend your earned coins on exclusive holographic badges, glowing titles, and custom visual themes.
          </p>
        </div>

        {/* Balance Badge */}
        <div className="p-3 px-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Your Balance</div>
            <div className="text-lg font-black text-amber-300 font-mono">
              🪙 {userProfile?.coins || 0}
            </div>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 w-fit">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeCategory === 'all' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All Items ({SHOP_ITEMS_LIST.length})
        </button>
        <button
          onClick={() => setActiveCategory('badge')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
            activeCategory === 'badge' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Badges</span>
        </button>
        <button
          onClick={() => setActiveCategory('title')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
            activeCategory === 'title' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>Titles</span>
        </button>
        <button
          onClick={() => setActiveCategory('theme')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
            activeCategory === 'theme' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Themes</span>
        </button>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => {
          const isOwned = userProfile?.unlockedItems?.includes(item.id);
          const isEquippedBadge = item.category === 'badge' && userProfile?.activeBadge === item.id;
          const isEquippedTheme = item.category === 'theme' && userProfile?.activeTheme === item.previewValue;
          const isEquipped = isEquippedBadge || isEquippedTheme;
          const canAfford = (userProfile?.coins || 0) >= item.price;
          const isPurchasing = loadingItemId === item.id;

          return (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between relative overflow-hidden ${
                isEquipped
                  ? 'bg-gradient-to-br from-cyan-950/40 via-slate-900 to-slate-900 border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                  : isOwned
                  ? 'bg-slate-900/90 border-slate-700/80'
                  : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl">{item.icon}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 uppercase tracking-wider">
                    {item.category}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white mb-1">{item.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed min-h-[36px]">
                  {item.description}
                </p>

                {/* Preview Box */}
                <div className="my-3 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">Preview</div>
                  <div className="text-xs font-extrabold text-cyan-300 truncate">
                    {item.previewValue}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-2 pt-3 border-t border-slate-800">
                {feedback?.id === item.id && (
                  <div
                    className={`mb-2 p-2 rounded-lg text-[11px] text-center ${
                      feedback.success
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/10 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {feedback.message}
                  </div>
                )}

                {isEquipped ? (
                  <button
                    disabled
                    className="w-full py-2 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-500/40 flex items-center justify-center gap-1.5 cursor-default"
                  >
                    <Check className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Equipped & Active</span>
                  </button>
                ) : isOwned ? (
                  <button
                    onClick={() => handleEquip(item)}
                    className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Equip Item</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handlePurchase(item)}
                    disabled={isPurchasing || !canAfford}
                    className={`w-full py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                      canAfford
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 shadow-md shadow-amber-500/20'
                        : 'bg-slate-800/60 text-slate-500 border border-slate-800 cursor-not-allowed'
                    }`}
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>
                      {isPurchasing
                        ? 'Unlocking...'
                        : canAfford
                        ? `Unlock for ${item.price} 🪙`
                        : `Need ${item.price} 🪙 (Short ${item.price - (userProfile?.coins || 0)})`}
                    </span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
