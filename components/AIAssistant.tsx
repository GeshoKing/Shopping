
import React, { useState } from 'react';
import { parseRawTextToList } from '../services/geminiService';
import { ShoppingItem } from '../types';

interface AIAssistantProps {
  onClose: () => void;
  onConfirm: (items: Partial<ShoppingItem>[]) => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ onClose, onConfirm }) => {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedItems, setParsedItems] = useState<Partial<ShoppingItem>[]>([]);

  const handleProcess = async () => {
    if (!input.trim()) return;
    setIsProcessing(true);
    const result = await parseRawTextToList(input);
    setParsedItems(result);
    setIsProcessing(false);
  };

  const handleClearAll = () => {
    setParsedItems([]);
    setInput('');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-purple-600 text-white p-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            المساعد الذكي للطلبات
          </h3>
          <p className="text-purple-100 text-sm mt-1">انسخ قائمة طلباتك من واتساب أو أي مكان وسيقوم الذكاء الاصطناعي بتنظيمها لك.</p>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          {parsedItems.length === 0 ? (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">أدخل النص المراد تنظيمه:</label>
              <textarea 
                autoFocus
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="مثال: عاوزين لبن ب 30 جنيه، وجبنة رومي ب 50، وعلبة تونة.."
                className="w-full h-48 border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-purple-500 outline-none transition-all resize-none bg-slate-50"
              />
              <div className="flex gap-3 mt-4">
                <button 
                  onClick={handleProcess}
                  disabled={isProcessing || !input.trim()}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold py-3 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      جاري المعالجة...
                    </>
                  ) : 'تنظيم القائمة بالذكاء الاصطناعي'}
                </button>
                <button 
                  onClick={onClose}
                  className="px-6 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-2xl transition-all"
                >
                  إلغاء
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm font-semibold text-slate-600">القائمة المستخرجة:</p>
                <button 
                  onClick={handleClearAll}
                  className="text-red-500 hover:text-red-600 text-xs font-bold flex items-center gap-1 bg-red-50 px-3 py-1 rounded-full transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  مسح الكل
                </button>
              </div>
              
              <div className="space-y-2 border border-slate-100 rounded-2xl p-3 bg-slate-50">
                {parsedItems.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{item.emoji}</span>
                      <span className="font-bold text-slate-800">{item.name}</span>
                    </div>
                    <span className="text-purple-600 font-bold">{item.price || 0} ج.م</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => onConfirm(parsedItems)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-2xl shadow-lg transition-all active:scale-95"
                >
                  تأكيد وإضافة {parsedItems.length} طلب
                </button>
                <button 
                  onClick={() => setParsedItems([])}
                  className="px-6 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-2xl transition-all"
                >
                  تعديل النص
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
