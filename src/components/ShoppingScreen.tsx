import React, {useState} from 'react';
import {t} from '../core/i18n';
import {AlertTriangle, Check, Plus, Share2, ShoppingBag, X} from 'lucide-react';
import type {MarketSlug, StockLevel, SupplyProduct} from '../core/types';
import {HeroBanner} from './HeroBanner';

interface ShoppingScreenProps {
  market: MarketSlug;
  supplies: SupplyProduct[];
  onAddSupply: (product: Omit<SupplyProduct, 'id'>) => void;
  onUpdateStock: (id: string, stockLevel: StockLevel) => void;
  onToggleShoppingList: (id: string) => void;
  onTogglePurchased: (id: string) => void;
}

export const ShoppingScreen: React.FC<ShoppingScreenProps> = ({
  market,
  supplies,
  onAddSupply,
  onUpdateStock,
  onToggleShoppingList,
  onTogglePurchased,
}) => {
  const [tab, setTab] = useState<'shopping' | 'inventory'>('shopping');
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SupplyProduct['category']>('general');
  const [quantityText, setQuantityText] = useState('');
  const [sharedNotice, setSharedNotice] = useState(false);

  const shoppingItems = supplies.filter((s) => s.inShoppingList);
  const lowCount = supplies.filter((s) => s.stockLevel === 'low' || s.stockLevel === 'out').length;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddSupply({
      name: name.trim(),
      category,
      stockLevel: 'low',
      quantityText: quantityText.trim() || t(market,'shop.oneUnit'),
      inShoppingList: true,
      purchased: false,
      sharedWithFamily: true,
    });
    setName('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <HeroBanner
        title={
          <span className="inline-flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-[#4E6E35]" />
            {t(market,'shop.title')}
          </span>
        }
        subtitle={t(market,'shop.subtitle')}
        rightSlot={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#4E6E35] text-white text-xs font-bold shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{t(market,'shop.add')}</span>
          </button>
        }
      />

      {lowCount > 0 && (
        <div className="rounded-2xl bg-[#FBEAD6] border border-[#EED6BA] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#6B4A2B]">
            <AlertTriangle className="w-4 h-4 text-[#D98A4E] shrink-0" />
            <span>{t(market,'shop.lowCount',{count:lowCount})}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSharedNotice(true);
              setTimeout(() => setSharedNotice(false), 3000);
            }}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#4E6E35] whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{t(market,'shop.share')}</span>
          </button>
        </div>
      )}

      {sharedNotice && (
        <div className="rounded-2xl bg-[#E7EFE0] px-4 py-2.5 text-xs font-bold text-[#243924]">
          {t(market,'shop.sharePending')}
        </div>
      )}

      <div className="inline-flex items-center bg-[#FFFDF9] border border-[#E8DFD1] rounded-full p-1 gap-1">
        <button
          type="button"
          onClick={() => setTab('shopping')}
          className={`px-4 py-1.5 rounded-full text-xs font-bold ${
            tab === 'shopping' ? 'bg-[#4E6E35] text-white' : 'text-[#556352]'
          }`}
        >
          {t(market,'shop.list',{count:shoppingItems.length})}
        </button>
        <button
          type="button"
          onClick={() => setTab('inventory')}
          className={`px-4 py-1.5 rounded-full text-xs font-bold ${
            tab === 'inventory' ? 'bg-[#4E6E35] text-white' : 'text-[#556352]'
          }`}
        >
          {t(market,'shop.inventory',{count:supplies.length})}
        </button>
      </div>

      {tab === 'shopping' ? (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-2">
          {shoppingItems.length === 0 ? (
            <p className="text-sm text-[#6B7666] py-6 text-center">
              {t(market,'shop.empty')}
            </p>
          ) : (
            <div className="divide-y divide-[#EFE7DA]">
              {shoppingItems.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onTogglePurchased(item.id)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0 min-h-[44px]"
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 ${
                        item.purchased
                          ? 'bg-[#5D803E] border-[#5D803E] text-white'
                          : 'bg-[#FAF5ED] border-[#BFC8B6] text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-bold truncate ${
                          item.purchased ? 'line-through text-[#6B7666]' : 'text-[#243924]'
                        }`}
                      >
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#8A9284]">
                        {item.quantityText} · {t(market,item.purchased?'shop.purchased':'shop.pending')}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleShoppingList(item.id)}
                    className="text-xs font-bold text-[#9B5422] px-2.5 py-1 rounded-full hover:bg-[#FBEAD6]"
                  >
                    {t(market,'shop.remove')}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {supplies.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#243924] truncate">{item.name}</p>
                <p className="text-xs text-[#6B7666]">{item.quantityText}</p>
                <div className="flex items-center gap-1.5 mt-2">
                  {(['ok', 'low', 'out'] as StockLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateStock(item.id, lvl)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        item.stockLevel === lvl
                          ? lvl === 'ok'
                            ? 'bg-[#DCE8CE] text-[#243924]'
                            : 'bg-[#FBEAD6] text-[#7D4418]'
                          : 'bg-[#FAF5ED] text-[#6B7666]'
                      }`}
                    >
                      {t(market,`shop.${lvl}`)}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleShoppingList(item.id)}
                className={`px-3 py-2 rounded-2xl text-xs font-bold shrink-0 ${
                  item.inShoppingList
                    ? 'bg-[#E7EFE0] text-[#4E6E35]'
                    : 'bg-[#FAF5ED] border border-[#E8DFD1] text-[#243924]'
                }`}
              >
                {t(market,item.inShoppingList?'shop.inList':'shop.addList')}
              </button>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#243924]">
                {t(market,'shop.create')}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center"
                aria-label={t(market,'common.close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A5847] mb-1">{t(market,'shop.product')}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t(market,'shop.placeholder')}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-sm font-semibold"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">{t(market,'shop.category')}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SupplyProduct['category'])}
                  className="w-full px-3 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                >
                  <option value="kitchen">{t(market,'room.kitchen')}</option>
                  <option value="bathroom">{t(market,'room.bathroom')}</option>
                  <option value="laundry">{t(market,'room.laundry')}</option>
                  <option value="general">{t(market,'shop.general')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">{t(market,'shop.quantity')}</label>
                <input
                  type="text"
                  value={quantityText}
                  onChange={(e) => setQuantityText(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#4E6E35] text-white font-bold text-sm"
            >
              {t(market,'shop.addToList')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
