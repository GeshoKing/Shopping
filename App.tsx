
import React, { useState, useEffect, useCallback } from 'react';
import { ShoppingLocation, ShoppingItem } from './types';
import Dashboard from './components/Dashboard';
import LocationDetail from './components/LocationDetail';
import Navbar from './components/Navbar';

const LOCAL_STORAGE_KEY = 'shopper_app_data';

const App: React.FC = () => {
  const [locations, setLocations] = useState<ShoppingLocation[]>([]);
  const [activeLocationId, setActiveLocationId] = useState<string | null>(null);

  // Load data on mount
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        setLocations(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved data", e);
      }
    }
  }, []);

  // Save data on change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(locations));
  }, [locations]);

  const addLocation = (title: string, description?: string) => {
    const newLoc: ShoppingLocation = {
      id: crypto.randomUUID(),
      title,
      description,
      items: [],
      createdAt: Date.now()
    };
    setLocations(prev => [newLoc, ...prev]);
  };

  const deleteLocation = (id: string) => {
    setLocations(prev => prev.filter(l => l.id !== id));
    if (activeLocationId === id) setActiveLocationId(null);
  };

  const addItemToLocation = (locId: string, item: { name: string, price: number, emoji?: string }) => {
    setLocations(prev => prev.map(loc => {
      if (loc.id !== locId) return loc;
      const newItem: ShoppingItem = {
        id: crypto.randomUUID(),
        name: item.name,
        price: item.price,
        emoji: item.emoji || '🛒',
        isCompleted: false,
        createdAt: Date.now()
      };
      return { ...loc, items: [newItem, ...loc.items] };
    }));
  };

  const updateItem = (locId: string, itemId: string, updates: Partial<ShoppingItem>) => {
    setLocations(prev => prev.map(loc => {
      if (loc.id !== locId) return loc;
      return {
        ...loc,
        items: loc.items.map(item => item.id === itemId ? { ...item, ...updates } : item)
      };
    }));
  };

  const reorderItems = (locId: string, newItems: ShoppingItem[]) => {
    setLocations(prev => prev.map(loc => loc.id === locId ? { ...loc, items: newItems } : loc));
  };

  const deleteItem = (locId: string, itemId: string) => {
    setLocations(prev => prev.map(loc => {
      if (loc.id !== locId) return loc;
      return {
        ...loc,
        items: loc.items.filter(i => i.id !== itemId)
      };
    }));
  };

  const activeLocation = locations.find(l => l.id === activeLocationId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <Navbar onHome={() => setActiveLocationId(null)} />
      
      <main className="max-w-4xl mx-auto px-4 pt-4">
        {activeLocationId && activeLocation ? (
          <LocationDetail 
            location={activeLocation} 
            onBack={() => setActiveLocationId(null)}
            onAddItem={(name, price, emoji) => addItemToLocation(activeLocationId, { name, price, emoji })}
            onUpdateItem={(itemId, updates) => updateItem(activeLocationId, itemId, updates)}
            onDeleteItem={(itemId) => deleteItem(activeLocationId, itemId)}
            onReorderItems={(newItems) => reorderItems(activeLocationId, newItems)}
            onAddBulkItems={(items) => {
               items.forEach(item => addItemToLocation(activeLocationId, { 
                 name: item.name || '', 
                 price: item.price || 0,
                 emoji: item.emoji 
               }));
            }}
          />
        ) : (
          <Dashboard 
            locations={locations} 
            onSelectLocation={setActiveLocationId}
            onAddLocation={addLocation}
            onDeleteLocation={deleteLocation}
          />
        )}
      </main>
    </div>
  );
};

export default App;
