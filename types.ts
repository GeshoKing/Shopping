
export interface ShoppingItem {
  id: string;
  name: string;
  price: number;
  emoji?: string;
  isCompleted: boolean;
  createdAt: number;
}

export interface ShoppingLocation {
  id: string;
  title: string;
  description?: string;
  items: ShoppingItem[];
  createdAt: number;
}

export interface AppState {
  locations: ShoppingLocation[];
}
