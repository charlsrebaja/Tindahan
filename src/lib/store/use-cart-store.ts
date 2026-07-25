import { create } from 'zustand'

export interface CartItem {
  id: string;
  sku: string;
  name: string;
  sellingPrice: number;
  quantity: number;
  maxStock: number;
  image?: string | null;
}

interface CartState {
  items: CartItem[];
  addItem: (product: { id: string; sku: string; name: string; sellingPrice: number; quantity: number; image?: string | null }) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  addItem: (product) => {
    set((state) => {
      const existingItem = state.items.find((item) => item.id === product.id);
      
      if (existingItem) {
        // If already in cart, increment quantity if stock allows
        if (existingItem.quantity < existingItem.maxStock) {
          return {
            items: state.items.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            ),
          };
        }
        return state; // Do nothing if max stock reached
      }
      
      // If not in cart and has stock
      if (product.quantity > 0) {
        return {
          items: [...state.items, {
            id: product.id,
            sku: product.sku,
            name: product.name,
            sellingPrice: product.sellingPrice,
            quantity: 1,
            maxStock: product.quantity,
            image: product.image,
          }],
        };
      }
      
      return state; // Out of stock
    });
  },
  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== productId),
    }));
  },
  updateQuantity: (productId, quantity) => {
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((item) => item.id !== productId) };
      }
      return {
        items: state.items.map((item) => {
          if (item.id === productId) {
            // Cap at maxStock
            const safeQuantity = Math.min(quantity, item.maxStock);
            return { ...item, quantity: safeQuantity };
          }
          return item;
        }),
      };
    });
  },
  clearCart: () => {
    set({ items: [] });
  },
  total: () => {
    const { items } = get();
    return items.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0);
  },
}));
