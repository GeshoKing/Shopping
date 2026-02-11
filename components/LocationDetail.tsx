
import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingLocation, ShoppingItem } from '../types';
import AIAssistant from './AIAssistant';
import { suggestEmoji } from '../services/geminiService';

interface LocationDetailProps {
  location: ShoppingLocation;
  onBack: () => void;
  onAddItem: (name: string, price: number, emoji?: string) => void;
  onUpdateItem: (itemId: string, updates: Partial<ShoppingItem>) => void;
  onDeleteItem: (itemId: string) => void;
  onReorderItems: (newItems: ShoppingItem[]) => void;
  onAddBulkItems: (items: Partial<ShoppingItem>[]) => void;
}

const LocationDetail: React.FC<LocationDetailProps> = ({ 
  location, onBack, onAddItem, onUpdateItem, onDeleteItem, onReorderItems, onAddBulkItems 
}) => {
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemEmoji, setNewItemEmoji] = useState('🛒');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [isSuggestingEmoji, setIsSuggestingEmoji] = useState(false);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (newItemName.length > 2) {
        setIsSuggestingEmoji(true);
        const emoji = await suggestEmoji(newItemName);
        setNewItemEmoji(emoji);
        setIsSuggestingEmoji(false);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [newItemName]);

  const stats = useMemo(() => {
    const total = location.items.length;
    const completed = location.items.filter(i => i.isCompleted).length;
    const totalSpent = location.items.reduce((acc, i) => acc + (i.isCompleted ? i.price : 0), 0);
    const estimatedTotal = location.items.reduce((acc, i) => acc + (i.price || 0), 0);
    return { total, completed, totalSpent, estimatedTotal };
  }, [location.items]);

  const filteredItems = useMemo(() => {
    if (!searchTerm.trim()) return location.items;
    const lowerSearch = searchTerm.toLowerCase();
    return location.items.filter(item => 
      item.name.toLowerCase().includes(lowerSearch)
    );
  }, [location.items, searchTerm]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    onAddItem(newItemName, parseFloat(newItemPrice) || 0, newItemEmoji);
    setNewItemName('');
    setNewItemPrice('');
    setNewItemEmoji('🛒');
  };

  const handleDragStart = (index: number) => {
    if (searchTerm.trim()) return;
    setDraggedItemIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (searchTerm.trim()) return;
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    if (draggedItemIndex !== null && dragOverIndex !== null && draggedItemIndex !== dragOverIndex) {
      const newItems = [...location.items];
      const [removed] = newItems.splice(draggedItemIndex, 1);
      newItems.splice(dragOverIndex, 0, removed);
      onReorderItems(newItems);
    }
    setDraggedItemIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 bg-white hover:bg-slate-50 rounded-2xl text-slate-600 transition-all shadow-sm active:scale-90"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 leading-tight">{location.title}</h2>
            <p className="text-slate-500 font-medium">{location.description || 'تتبع الطلبات'}</p>
          </div>
        </div>
        
        <button 
          onClick={() => setShowAIAssistant(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-2xl transition-all flex items-center gap-2 font-bold shadow-lg shadow-purple-100 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          <span className="hidden sm:inline">إدخال ذكي</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-[1.5rem] shadow-sm border border-slate-100 smooth-animate">
          <p className="text-slate-500 text-sm font-bold mb-2">الإنجاز</p>
          <p className="text-2xl font-bold text-blue-600">{stats.completed} <span className="text-lg text-slate-300">/</span> {stats.total}</p>
          <div className="w-full bg-slate-50 rounded-full h-2.5 mt-3 overflow-hidden">
             <div 
              className="bg-blue-600 h-full transition-all duration-700 ease-out" 
              style={{ width: `${(stats.completed / (stats.total || 1)) * 100}%` }}
             ></div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-[1.5rem] shadow-sm border border-slate-100 smooth-animate">
          <p className="text-slate-500 text-sm font-bold mb-2">تم دفعه</p>
          <p className="text-2xl font-bold text-green-600">{stats.totalSpent} <span className="text-sm font-normal text-slate-400">ج.م</span></p>
        </div>
        <div className="bg-white p-5 rounded-[1.5rem] shadow-sm border border-slate-100 hidden sm:block smooth-animate">
          <p className="text-slate-500 text-sm font-bold mb-2">الميزانية</p>
          <p className="text-2xl font-bold text-slate-700">{stats.estimatedTotal} <span className="text-sm font-normal text-slate-400">ج.م</span></p>
        </div>
      </div>

      <form onSubmit={handleAddItem} className="bg-white p-4 rounded-[2rem] shadow-md border border-slate-50 flex gap-3 items-center sticky top-20 z-10 backdrop-blur-sm bg-white/95">
        <div className="relative">
          <input 
            type="text"
            className="w-12 h-12 text-2xl flex items-center justify-center bg-slate-50 rounded-2xl outline-none focus:ring-4 focus:ring-blue-100 text-center cursor-pointer transition-all border-2 border-transparent hover:border-blue-200"
            value={newItemEmoji}
            onChange={e => setNewItemEmoji(e.target.value)}
          />
          {isSuggestingEmoji && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/60 rounded-2xl">
              <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
        <input 
          type="text"
          placeholder="ماذا تريد أن تشتري؟"
          className="flex-[3] bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-2xl px-5 py-3 outline-none transition-all text-lg"
          value={newItemName}
          onChange={e => setNewItemName(e.target.value)}
        />
        <input 
          type="number"
          placeholder="السعر"
          className="flex-[1] max-w-[100px] bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-2xl px-3 py-3 outline-none transition-all text-center text-lg font-bold"
          value={newItemPrice}
          onChange={e => setNewItemPrice(e.target.value)}
        />
        <button 
          type="submit"
          disabled={!newItemName.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-3.5 rounded-2xl transition-all shadow-xl shadow-blue-100 active:scale-90"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        </button>
      </form>

      <div className="relative group">
        <div className="absolute inset-y-0 right-0 pr-5 flex items-center pointer-events-none">
          <svg className="h-6 w-6 text-slate-400 group-focus-within:text-blue-500 transition-colors" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
        </div>
        <input 
          type="text"
          placeholder="بحث في القائمة..."
          className="w-full bg-white border-2 border-slate-100 rounded-2xl py-4 pr-14 pl-5 shadow-sm outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all text-lg text-slate-700"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-3 pb-10">
        {filteredItems.map((item, index) => (
          <div 
            key={item.id}
            draggable={!searchTerm.trim()}
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            className={`flex items-center gap-4 bg-white p-5 rounded-[1.5rem] border-2 transition-all smooth-animate group
              ${item.isCompleted ? 'border-green-100 bg-green-50/20 opacity-80' : 'border-white shadow-sm hover:shadow-md'}
              ${draggedItemIndex === index ? 'opacity-20 scale-95' : ''}
              ${dragOverIndex === index && draggedItemIndex !== index ? 'border-t-4 border-t-blue-500 pt-2' : ''}
            `}
          >
            <div className={`text-slate-200 p-1 transition-colors group-hover:text-slate-400 ${!searchTerm.trim() ? 'cursor-grab active:cursor-grabbing' : 'opacity-10 cursor-not-allowed'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>
            </div>

            <button 
              onClick={() => onUpdateItem(item.id, { isCompleted: !item.isCompleted })}
              className={`w-8 h-8 rounded-xl flex items-center justify-center border-2 transition-all flex-shrink-0 active:scale-75 ${item.isCompleted ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-100' : 'border-slate-200 bg-white'}`}
            >
              {item.isCompleted && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="4"><polyline points="20 6 9 17 4 12"></polyline></svg>}
            </button>
            
            <div className="flex-1 min-w-0 flex items-center gap-3">
              <span className="text-2xl drop-shadow-sm">{item.emoji || '🛒'}</span>
              <span className={`block font-bold text-lg truncate ${item.isCompleted ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                {item.name}
              </span>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="relative">
                <input 
                  type="number"
                  value={item.price || ''}
                  onChange={(e) => onUpdateItem(item.id, { price: parseFloat(e.target.value) || 0 })}
                  className="w-24 text-left pl-9 pr-3 py-2 bg-slate-50 border-2 border-slate-100 rounded-xl text-base font-black focus:ring-4 focus:ring-blue-50 focus:border-blue-400 outline-none transition-all"
                />
                <span className="absolute left-2.5 top-2.5 text-[11px] text-slate-400 font-black">ج.م</span>
              </div>

              <button 
                onClick={() => setItemToDelete(item.id)}
                className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl transition-all active:scale-90"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAIAssistant && (
        <AIAssistant 
          onClose={() => setShowAIAssistant(false)} 
          onConfirm={(items) => {
            onAddBulkItems(items);
            setShowAIAssistant(false);
          }} 
        />
      )}

      {itemToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[250] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="mb-6 text-center">
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </div>
              <h3 className="text-2xl font-bold text-slate-800">حذف الطلب؟</h3>
              <p className="text-slate-500 mt-3 text-lg leading-relaxed">هل تود حذف هذا العنصر من القائمة؟ لا يمكن التراجع عن هذه الخطوة.</p>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => { onDeleteItem(itemToDelete); setItemToDelete(null); }}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-2xl transition-all active:scale-95 shadow-xl shadow-red-100"
              >
                نعم، احذف
              </button>
              <button 
                onClick={() => setItemToDelete(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl transition-all"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationDetail;
