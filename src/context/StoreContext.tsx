import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuthState,
  CartItem,
  CategoryItem,
  ChatbotSettings,
  ChatMessage,
  CustomerProfile,
  Order,
  OrderStatus,
  PageRoute,
  Product,
  ProductReview,
  StoreSettings,
  ToastMessage,
} from '../types';
import {
  createInitialChatMessages,
  DEFAULT_AUTH_STATE,
  DEFAULT_CATEGORIES,
  DEFAULT_CHATBOT_SETTINGS,
  DEFAULT_CUSTOMERS,
  DEFAULT_ORDERS,
  DEFAULT_PRODUCTS,
  DEFAULT_STORE_SETTINGS,
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from '../lib/storage';

interface StoreContextValue {
  currentRoute: PageRoute;
  selectedProductId: string | null;
  quickViewProductId: string | null;
  setQuickViewProductId: (id: string | null) => void;
  shopCategoryFilter: string;
  shopSearchQuery: string;
  navigate: (
    route: PageRoute,
    options?: { productId?: string; category?: string; search?: string }
  ) => void;
  setShopCategoryFilter: (cat: string) => void;
  setShopSearchQuery: (q: string) => void;

  products: Product[];
  categories: CategoryItem[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  customers: CustomerProfile[];
  storeSettings: StoreSettings;
  chatbotSettings: ChatbotSettings;
  chatMessages: ChatMessage[];
  auth: AuthState;

  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (
    product: Product,
    size: string,
    color: string,
    quantity?: number,
    openDrawer?: boolean
  ) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;

  toggleWishlist: (productId: string) => void;
  addReview: (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => void;

  createOrder: (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'status'>) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  addProduct: (product: Omit<Product, 'id' | 'slug' | 'salesCount' | 'createdAt'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateStock: (id: string, stock: number) => void;
  addCategory: (cat: Omit<CategoryItem, 'id' | 'slug'>) => void;
  updateCategory: (id: string, updates: Partial<CategoryItem>) => void;
  deleteCategory: (id: string) => void;
  updateStoreSettings: (updates: Partial<StoreSettings>) => void;
  updateChatbotSettings: (updates: Partial<ChatbotSettings>) => void;
  resetDemoData: () => void;

  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  clearChatHistory: () => void;

  signInCustomer: (email: string, name?: string) => void;
  signUpCustomer: (profile: Omit<CustomerProfile, 'id' | 'createdAt'>) => void;
  signInAdminDemo: (email: string) => void;
  logout: () => void;

  toasts: ToastMessage[];
  showToast: (title: string, type?: ToastMessage['type']) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currentRoute, setCurrentRoute] = useState<PageRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [shopCategoryFilter, setShopCategoryFilter] = useState<string>('All');
  const [shopSearchQuery, setShopSearchQuery] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage<Product[]>(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS)
  );
  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    loadFromStorage<CategoryItem[]>(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage<CartItem[]>(STORAGE_KEYS.CART, [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.WISHLIST, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage<Order[]>(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS)
  );
  const [customers, setCustomers] = useState<CustomerProfile[]>(() =>
    loadFromStorage<CustomerProfile[]>(STORAGE_KEYS.CUSTOMERS, DEFAULT_CUSTOMERS)
  );
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() =>
    loadFromStorage<StoreSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_STORE_SETTINGS)
  );
  const [chatbotSettings, setChatbotSettings] = useState<ChatbotSettings>(() =>
    loadFromStorage<ChatbotSettings>(STORAGE_KEYS.CHATBOT_SETTINGS, DEFAULT_CHATBOT_SETTINGS)
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = loadFromStorage<ChatMessage[] | null>(STORAGE_KEYS.CHAT_HISTORY, null);
    if (saved && saved.length > 0) return saved;
    const settings = loadFromStorage<ChatbotSettings>(
      STORAGE_KEYS.CHATBOT_SETTINGS,
      DEFAULT_CHATBOT_SETTINGS
    );
    return createInitialChatMessages(settings);
  });
  const [auth, setAuth] = useState<AuthState>(() =>
    loadFromStorage<AuthState>(STORAGE_KEYS.AUTH, DEFAULT_AUTH_STATE)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => saveToStorage(STORAGE_KEYS.PRODUCTS, products), [products]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CATEGORIES, categories), [categories]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CART, cart), [cart]);
  useEffect(() => saveToStorage(STORAGE_KEYS.WISHLIST, wishlist), [wishlist]);
  useEffect(() => saveToStorage(STORAGE_KEYS.ORDERS, orders), [orders]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CUSTOMERS, customers), [customers]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SETTINGS, storeSettings), [storeSettings]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CHATBOT_SETTINGS, chatbotSettings), [chatbotSettings]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CHAT_HISTORY, chatMessages), [chatMessages]);
  useEffect(() => saveToStorage(STORAGE_KEYS.AUTH, auth), [auth]);

  useEffect(() => {
    const base = storeSettings.brandName || 'Stride & Sole';
    const titles: Record<PageRoute, string> = {
      home: `${base} — Premium Footwear & Performance Sneakers`,
      shop: `Shop Footwear | ${base}`,
      product: `${products.find((p) => p.id === selectedProductId)?.name || 'Shoe Details'} | ${base}`,
      wishlist: `Saved Wishlist | ${base}`,
      checkout: `Checkout | ${base}`,
      auth: `Account & Studio Access | ${base}`,
      admin: `Store Admin Dashboard | ${base}`,
    };
    document.title = titles[currentRoute];
  }, [currentRoute, selectedProductId, products, storeSettings.brandName]);

  const showToast = (title: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const navigate = (
    route: PageRoute,
    options?: { productId?: string; category?: string; search?: string }
  ) => {
    if (options?.productId) setSelectedProductId(options.productId);
    if (options?.category !== undefined) setShopCategoryFilter(options.category);
    if (options?.search !== undefined) setShopSearchQuery(options.search);
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (
    product: Product,
    size: string,
    color: string,
    quantity = 1,
    openDrawer = true
  ) => {
    if (product.stock <= 0 || product.status === 'Out of Stock') {
      showToast('This shoe is currently out of stock.', 'error');
      return;
    }
    const effectivePrice = product.salePrice ?? product.price;
    const itemId = `${product.id}_${size}_${color}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) =>
          i.id === itemId
            ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) }
            : i
        );
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          price: effectivePrice,
          image: product.images[0] || '',
          size,
          color,
          quantity: Math.min(quantity, product.stock),
        },
      ];
    });
    showToast(`Added "${product.name}" (EU ${size}) to your bag.`);
    if (openDrawer) setIsCartOpen(true);
  };

  const updateCartQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.id !== cartItemId) return item;
        const prod = products.find((p) => p.id === item.productId);
        const maxStock = prod ? Math.max(prod.stock, 1) : 99;
        return { ...item, quantity: Math.min(quantity, maxStock) };
      })
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
    showToast('Removed item from bag.', 'info');
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Removed from wishlist.', 'info');
        return prev.filter((id) => id !== productId);
      }
      showToast('Saved to wishlist.');
      return [...prev, productId];
    });
  };

  const addReview = (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const updatedReviews = [newReview, ...p.reviews];
        const newCount = p.reviewCount + 1;
        const newRating =
          Math.round(((p.rating * p.reviewCount + review.rating) / newCount) * 10) / 10;
        return {
          ...p,
          reviews: updatedReviews,
          reviewCount: newCount,
          rating: newRating,
        };
      })
    );
    showToast('Thank you! Your shoe review has been published.');
  };

  const createOrder = (
    orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'status'>
  ): Order => {
    const newOrder: Order = {
      ...orderData,
      id: `ord-${Date.now()}`,
      orderNumber: `SS-${Math.floor(26200 + Math.random() * 8000)}`,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [newOrder, ...prev]);

    setProducts((prev) =>
      prev.map((prod) => {
        const orderedQty = newOrder.items
          .filter((item) => item.productId === prod.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (orderedQty === 0) return prod;
        const nextStock = Math.max(0, prod.stock - orderedQty);
        return {
          ...prod,
          stock: nextStock,
          status: nextStock === 0 ? 'Out of Stock' : prod.status,
          salesCount: prod.salesCount + orderedQty,
        };
      })
    );

    setCustomers((prev) => {
      const exists = prev.some(
        (c) =>
          c.phone.replace(/\D/g, '') === newOrder.phone.replace(/\D/g, '') ||
          c.name.toLowerCase() === newOrder.customerName.toLowerCase()
      );
      if (exists) return prev;
      return [
        {
          id: `cust-${Date.now()}`,
          name: newOrder.customerName,
          email: `${newOrder.customerName.toLowerCase().replace(/\s+/g, '.')}@guest.pk`,
          phone: newOrder.phone,
          whatsapp: newOrder.whatsapp,
          city: newOrder.city,
          address: newOrder.address,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Order status updated to ${status}.`);
  };

  const addProduct = (productData: Omit<Product, 'id' | 'slug' | 'salesCount' | 'createdAt'>) => {
    const newProduct: Product = {
      ...productData,
      id: `shoe-${Date.now()}`,
      slug: productData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
      salesCount: 0,
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`Added "${newProduct.name}" to storefront.`);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    showToast('Product updated.');
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.productId !== id));
    setWishlist((prev) => prev.filter((w) => w !== id));
    showToast('Product deleted from catalog.', 'info');
  };

  const updateStock = (id: string, stock: number) => {
    const clean = Math.max(0, stock);
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, stock: clean, status: clean === 0 ? 'Out of Stock' : 'Active' }
          : p
      )
    );
    showToast('Stock quantity updated.');
  };

  const addCategory = (cat: Omit<CategoryItem, 'id' | 'slug'>) => {
    const newCat: CategoryItem = {
      ...cat,
      id: `cat-${Date.now()}`,
      slug: cat.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
    };
    setCategories((prev) => [...prev, newCat]);
    showToast(`Category "${newCat.name}" added.`);
  };

  const updateCategory = (id: string, updates: Partial<CategoryItem>) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    showToast('Category updated.');
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    showToast('Category removed.', 'info');
  };

  const updateStoreSettings = (updates: Partial<StoreSettings>) => {
    setStoreSettings((prev) => ({ ...prev, ...updates }));
    showToast('Website settings saved.');
  };

  const updateChatbotSettings = (updates: Partial<ChatbotSettings>) => {
    setChatbotSettings((prev) => ({ ...prev, ...updates }));
    showToast('Chatbot settings saved.');
  };

  const resetDemoData = () => {
    setProducts(DEFAULT_PRODUCTS);
    setCategories(DEFAULT_CATEGORIES);
    setOrders(DEFAULT_ORDERS);
    setCustomers(DEFAULT_CUSTOMERS);
    setStoreSettings(DEFAULT_STORE_SETTINGS);
    setChatbotSettings(DEFAULT_CHATBOT_SETTINGS);
    setChatMessages(createInitialChatMessages(DEFAULT_CHATBOT_SETTINGS));
    showToast('Demo footwear catalog, orders, and settings restored.');
  };

  const clearChatHistory = () => {
    setChatMessages(createInitialChatMessages(chatbotSettings));
    showToast('Conversation cleared.', 'info');
  };

  const signInCustomer = (email: string, name?: string) => {
    const existing = customers.find((c) => c.email.toLowerCase() === email.toLowerCase());
    const profile: CustomerProfile = existing || {
      id: `cust-${Date.now()}`,
      name: name || email.split('@')[0],
      email,
      phone: '',
      whatsapp: '',
      city: 'Lahore',
      address: '',
      createdAt: new Date().toISOString(),
    };
    if (!existing) setCustomers((prev) => [profile, ...prev]);
    setAuth((prev) => ({ ...prev, customer: profile }));
    showToast(`Welcome back, ${profile.name}.`);
  };

  const signUpCustomer = (profileData: Omit<CustomerProfile, 'id' | 'createdAt'>) => {
    const newProfile: CustomerProfile = {
      ...profileData,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [newProfile, ...prev]);
    setAuth((prev) => ({ ...prev, customer: newProfile }));
    showToast(`Account created for ${newProfile.name}.`);
  };

  const signInAdminDemo = (email: string) => {
    setAuth((prev) => ({ ...prev, isAdminDemo: true, adminEmail: email }));
    showToast('Signed in to Store Admin Studio (Demo Mode).');
    navigate('admin');
  };

  const logout = () => {
    setAuth(DEFAULT_AUTH_STATE);
    showToast('Signed out.', 'info');
    if (currentRoute === 'admin') {
      navigate('home');
    }
  };

  return (
    <StoreContext.Provider
      value={{
        currentRoute,
        selectedProductId,
        quickViewProductId,
        setQuickViewProductId,
        shopCategoryFilter,
        shopSearchQuery,
        navigate,
        setShopCategoryFilter,
        setShopSearchQuery,
        products,
        categories,
        cart,
        wishlist,
        orders,
        customers,
        storeSettings,
        chatbotSettings,
        chatMessages,
        auth,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        addReview,
        createOrder,
        updateOrderStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        updateStock,
        addCategory,
        updateCategory,
        deleteCategory,
        updateStoreSettings,
        updateChatbotSettings,
        resetDemoData,
        setChatMessages,
        clearChatHistory,
        signInCustomer,
        signUpCustomer,
        signInAdminDemo,
        logout,
        toasts,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
