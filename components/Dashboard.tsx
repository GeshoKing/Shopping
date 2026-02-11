
import React, { useState } from 'react';
import { ShoppingLocation } from '../types';

interface DashboardProps {
  locations: ShoppingLocation[];
  onSelectLocation: (id: string) => void;
  onAddLocation: (title: string, description?: string) => void;
  onDeleteLocation: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ locations, onSelectLocation, onAddLocation, onDeleteLocation }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [locationToDelete, setLocationToDelete] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddLocation(newTitle, newDesc);
    setNewTitle('');
    setNewDesc('');
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (locationToDelete) {
      onDeleteLocation(locationToDelete);
      setLocationToDelete(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center px-1">
        <h2 className="text-2xl font-bold text-slate-800">أماكن الشراء</h2>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-2xl flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-blue-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          <span className="font-bold">إضافة مكان</span>
        </button>
      </div>

      {locations.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-[2.5rem] p-16 text-center text-slate-400 smooth-animate">
          <div className="mb-6 flex justify-center">
             <div className="bg-slate-50 p-6 rounded-full">
               <svg className="w-20 h-20 opacity-30" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
               </svg>
             </div>
          </div>
          <p className="text-xl font-medium">ابدأ بإضافة أول وجهة شراء لك</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="mt-6 text-blue-600 font-bold underline"
          >
            اضغط هنا للإضافة
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {locations.map((loc) => {
            const completedCount = loc.items.filter(i => i.isCompleted).length;
            const totalCost = loc.items.reduce((acc, i) => acc + (i.isCompleted ? i.price : 0), 0);
            
            return (
              <div 
                key={loc.id}
                className="bg-white rounded-[2rem] p-6 shadow-sm hover:shadow-xl border border-slate-100 transition-all cursor-pointer group flex flex-col justify-between smooth-animate active:scale-[0.98]"
                onClick={() => onSelectLocation(loc.id)}
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-2xl text-slate-800 group-hover:text-blue-600 transition-colors">{loc.title}</h3>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setLocationToDelete(loc.id);
                      }}
                      className="text-slate-300 hover:text-red-500 p-2 hover:bg-red-50 rounded-full transition-all"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                  </div>
                  {loc.description && <p className="text-slate-500 text-base mb-6 line-clamp-2 leading-relaxed">{loc.description}</p>}
                </div>

                <div className="mt-2 pt-5 border-t border-slate-50 flex justify-between items-center">
                  <div className="flex gap-4">
                    <span className="flex items-center gap-2 text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl text-sm">
                      <span className="font-bold text-lg">{completedCount}/{loc.items.length}</span> طلب
                    </span>
                    <span className="flex items-center gap-1 text-green-700 bg-green-50 px-3 py-1.5 rounded-xl font-bold">
                      {totalCost} ج.م
                    </span>
                  </div>
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"></path></svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-bold mb-6 text-slate-800">إضافة مكان جديد</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 mr-1">اسم المكان</label>
                <input 
                  autoFocus
                  type="text" 
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full border-slate-200 border-2 rounded-2xl px-5 py-3 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all text-lg"
                  placeholder="سوبر ماركت، خضري..."
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 mr-1">وصف (اختياري)</label>
                <textarea 
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  className="w-full border-slate-200 border-2 rounded-2xl px-5 py-3 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all h-28 resize-none text-lg"
                  placeholder="ملاحظات عن هذا المكان..."
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="submit"
                  className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-100 transition-all active:scale-95"
                >
                  حفظ المكان
                </button>
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-[1] bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl transition-all"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {locationToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[250] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="mb-6 text-center">
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </div>
              <h3 className="text-2xl font-bold text-slate-800">حذف مكان الشراء؟</h3>
              <p className="text-slate-500 mt-3 text-lg leading-relaxed">سيتم حذف جميع الطلبات والبيانات الخاصة بهذا المكان نهائياً.</p>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={confirmDelete}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-2xl transition-all active:scale-95 shadow-xl shadow-red-100"
              >
                نعم، احذف
              </button>
              <button 
                onClick={() => setLocationToDelete(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl transition-all"
              >
                تراجع
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
