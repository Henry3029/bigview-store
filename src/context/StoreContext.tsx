'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Item, StoreInfo, Order, CartItem, UserAccount } from '@/types';
import { calculateDiscount } from '@/lib/pricing';
import {
  getItems,
  addItemAction,
  updateItemAction,
  deleteItemAction,
  updateStoreBranding,
  placeOrderAction,
  verifyOrderPinAction,
  loginOwnerAction,
  resetPasswordAction,
  registerCustomerAction,
  loginCustomerAction,
  registerOwnerAction,
} from '@/app/actions';

export type NewItemInput = Omit<Item, 'id' | 'createdAt'>;

const CUSTOMER_SESSION_KEY = 'bigview_customer_session';

interface StoreContextType {
  store: StoreInfo;
  items: Item[];
  cart: CartItem[];
  orders: Order[];
  isOwner: boolean;
  isCustomer: boolean;
  ownerAccount: UserAccount | null;
  customerAccount: UserAccount | null;
  setIsOwner: (val: boolean) => void;
  setIsCustomer: (val: boolean) => void;
  signOut: () => void;

  // Owner Actions
  registerOwner: (
    email: string,
    pass: string,
    storeName: string,
    firstName: string,
    surname: string,
    phone: string
  ) => Promise<{ ok: boolean; code?: string; message?: string }>;
  loginOwner: (email: string, pass: string) => Promise<boolean>;

  // Customer Actions
  registerCustomer: (
    email: string,
    pass: string,
    firstName: string,
    surname: string,
    phone: string
  ) => Promise<{ ok: boolean; code?: string; message?: string }>;
  loginCustomer: (email: string, pass: string) => Promise<boolean>;

  resetPassword: (email: string) => Promise<boolean>;
  updateStoreInfo: (info: Partial<StoreInfo>) => Promise<void>;
  updateStoreBranding: (
    name: string,
    bannerUrl: string,
    profileUrl: string
  ) => Promise<void>;
  addItem: (newItemData: NewItemInput) => Promise<void>;
  updateItem: (id: string, updates: Partial<Item>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  addToCart: (item: Item) => void;
  removeFromCart: (id: string) => void;
  updateCartQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  placeOrder: (customerName: string, customerPhone: string) => Promise<Order>;
  verifyOrderPin: (pin: string) => Promise<boolean>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{
  children: React.ReactNode;
  initialItems: Item[];
  initialStore: StoreInfo;
}> = ({ children, initialItems, initialStore }) => {
  const [store, setStore] = useState<StoreInfo>(initialStore);
  const [items, setItems] = useState<Item[]>(initialItems);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cartToast, setCartToast] = useState<string | null>(null);

  // Session states
  const [isOwner, setIsOwner] = useState<boolean>(false);
  const [isCustomer, setIsCustomer] = useState<boolean>(false);

  const [ownerAccount, setOwnerAccount] = useState<UserAccount | null>({
    email: initialStore.ownerEmail || 'mom@eldgate.ng',
    storeName: initialStore.name || 'EL.D.Gate',
  });

  const [customerAccount, setCustomerAccount] = useState<UserAccount | null>(
    null
  );
  
  useEffect(() => {
  if (!cartToast) return;
  const timer = setTimeout(() => setCartToast(null), 2000);
  return () => clearTimeout(timer);
}, [cartToast]);

  // Sync state when initialStore or initialItems load asynchronously
  useEffect(() => {
    if (initialStore) {
      setStore(initialStore);
    }
  }, [initialStore]);

  useEffect(() => {
    if (initialItems) {
      setItems(initialItems);
    }
  }, [initialItems]);

  // Hydrate saved customer session on mount (safe non-sensitive profile fields only)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CUSTOMER_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as UserAccount;
        if (parsed?.email) {
          setCustomerAccount(parsed);
          setIsCustomer(true);
        }
      }
    } catch (err) {
      console.error('Failed to restore customer session:', err);
    }
  }, []);

  const signOut = () => {
    setIsCustomer(false);
    setIsOwner(false);
    setCustomerAccount(null);
    try {
      window.localStorage.removeItem(CUSTOMER_SESSION_KEY);
    } catch (err) {
      console.error('Failed to clear customer session:', err);
    }
  };

  // --- Store Owner Auth ---
  const registerOwner = async (
    email: string,
    pass: string,
    storeName: string,
    firstName: string,
    surname: string,
    phone: string
  ): Promise<{ ok: boolean; code?: string; message?: string }> => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const cleanFirstName = firstName.trim();
      const cleanSurname = surname.trim();
      const fullName = [cleanFirstName, cleanSurname].filter(Boolean).join(' ');
      const resolvedStoreName = storeName.trim() || store.name || 'EL.D.Gate';

      const result = await registerOwnerAction(
        normalizedEmail,
        pass,
        resolvedStoreName,
        cleanFirstName,
        cleanSurname,
        phone.trim()
      );

      if (!result?.success) {
        return {
          ok: false,
          code: result?.code,
          message: result?.message,
        };
      }

      setOwnerAccount({
        email: normalizedEmail,
        name: fullName || resolvedStoreName,
        role: 'owner',
        phone: phone.trim(),
        storeName: resolvedStoreName,
      });
      setStore((prev) => ({
        ...prev,
        name: resolvedStoreName,
        ownerEmail: normalizedEmail,
      }));
      setIsOwner(true);

      return {
        ok: true,
        message: result.message,
      };
    } catch (err) {
      console.error('Error registering owner:', err);
      return {
        ok: false,
        code: 'SERVER_ERROR',
        message:
          "We couldn't complete your registration right now due to a system issue. Please try again in a moment, or reach out for help if the problem continues.",
      };
    }
  };

  const loginOwner = async (email: string, pass: string): Promise<boolean> => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const result = await loginOwnerAction(normalizedEmail, pass);
      if (result.success) {
        const resolvedStoreName = result.storeName || store.name;
        setIsOwner(true);
        setOwnerAccount({
          email: normalizedEmail,
          role: 'owner',
          storeName: resolvedStoreName,
        });
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error logging in owner:', err);
      return false;
    }
  };

  // --- Customer Auth ---
  const registerCustomer = async (
    email: string,
    pass: string,
    firstName: string,
    surname: string,
    phone: string
  ): Promise<{ ok: boolean; code?: string; message?: string }> => {
    try {
      const result = await registerCustomerAction(
        email,
        pass,
        firstName,
        surname,
        phone
      );

      if (result.success) {
        const normalizedEmail = email.trim().toLowerCase();
        const fullName = [firstName.trim(), surname.trim()]
          .filter(Boolean)
          .join(' ');

        const accountData: UserAccount = {
          email: normalizedEmail,
          name: fullName || normalizedEmail,
          role: 'customer',
          phone: phone.trim(),
          storeName: '',
        };

        setCustomerAccount(accountData);
        setIsCustomer(true);

        try {
          window.localStorage.setItem(
            CUSTOMER_SESSION_KEY,
            JSON.stringify(accountData)
          );
        } catch (storageErr) {
          console.error('Failed to save customer session:', storageErr);
        }

        return { ok: true, message: result.message };
      }

      return {
        ok: false,
        code: result.code,
        message: result.message,
      };
    } catch (err) {
      console.error('Error registering customer:', err);
      return {
        ok: false,
        code: 'SERVER_ERROR',
        message:
          "We couldn't complete your registration right now due to a system issue. Please try again in a moment, or reach out for help if the problem continues.",
      };
    }
  };

  const loginCustomer = async (
    email: string,
    pass: string
  ): Promise<boolean> => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const result = loginCustomerAction
        ? await loginCustomerAction(normalizedEmail, pass)
        : { success: true };

      if (result.success) {
        const accountData: UserAccount = {
          email: normalizedEmail,
          role: 'customer',
          storeName: '',
        };

        setIsCustomer(true);
        setCustomerAccount(accountData);

        try {
          window.localStorage.setItem(
            CUSTOMER_SESSION_KEY,
            JSON.stringify(accountData)
          );
        } catch (storageErr) {
          console.error('Failed to save customer session:', storageErr);
        }

        return true;
      }
      return false;
    } catch (err) {
      console.error('Error logging in customer:', err);
      return false;
    }
  };

  const resetPassword = async (email: string): Promise<boolean> => {
    try {
      const result = await resetPasswordAction(email);
      if (result.success) {
        alert(
          `Password reset successful! Your temporary password is: ${result.tempPassword}`
        );
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error resetting password:', err);
      return false;
    }
  };

  // --- Store Branding ---
  const handleUpdateStoreBranding = async (
    name: string,
    bannerUrl: string,
    profileUrl: string
  ) => {
    await updateStoreBranding(name, bannerUrl, profileUrl);
    setStore((prev: StoreInfo) => ({ ...prev, name, bannerUrl, profileUrl }));
  };

  const updateStoreInfo = async (updates: Partial<StoreInfo>) => {
    const newName = updates.name || store.name;
    const newBanner = updates.bannerUrl || store.bannerUrl;
    const newProfile = updates.profileUrl || store.profileUrl;

    await updateStoreBranding(newName, newBanner, newProfile);
    setStore((prev: StoreInfo) => ({ ...prev, ...updates }));
  };

  // --- Inventory / Items ---
  const addItem = async (newItemData: NewItemInput) => {
    await addItemAction({
      name: newItemData.name,
      price: newItemData.price,
      category: newItemData.category,
      imageUrl: newItemData.imageUrl,
    });
    const updatedItems: Item[] = await getItems();
    setItems(updatedItems);
  };

  const updateItem = async (id: string, updates: Partial<Item>) => {
    const target = items.find((i: Item) => i.id === id);
    if (!target) return;

    const merged = {
      name: updates.name ?? target.name,
      price: updates.price ?? target.price,
      category: updates.category ?? target.category,
      imageUrl: updates.imageUrl ?? target.imageUrl,
    };

    await updateItemAction(id, merged);
    const updatedItems: Item[] = await getItems();
    setItems(updatedItems);
  };

  const deleteItem = async (id: string) => {
    await deleteItemAction(id);
    setItems((prev: Item[]) => prev.filter((item: Item) => item.id !== id));
  };

  // --- Cart ---
  const addToCart = (item: Item) => {
    setCart((prev: CartItem[]) => {
      const existing = prev.find((i: CartItem) => i.id === item.id);
      if (existing) {
        return prev.map((i: CartItem) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setCartToast('Added Successfully');
  };

  const removeFromCart = (id: string) => {
    setCart((prev: CartItem[]) => prev.filter((i: CartItem) => i.id !== id));
    setCartToast('Remove Successfully');
    
    const updateCartQuantity = (id: string, quantity: number) => {
  if (quantity <= 0) {
    removeFromCart(id);
    return;
  }
  
  setCart((prev: CartItem[]) =>
    prev.map((i: CartItem) =>
      String(i.id || i._id) === id ? { ...i, quantity } : i
    )
  );
  
  };

  const clearCart = () => setCart([]);

  // --- Orders ---
  const placeOrder = async (
    customerName: string,
    customerPhone: string
  ): Promise<Order> => {
    const totalAmount = cart.reduce((sum: number, item: CartItem) => {
      const { finalPrice } = calculateDiscount(item.price);
      return sum + finalPrice * item.quantity;
    }, 0);

    const newOrder: Order = await placeOrderAction(
      customerName,
      customerPhone,
      cart,
      totalAmount
    );
    setOrders((prev: Order[]) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const verifyOrderPin = async (pin: string): Promise<boolean> => {
    return await verifyOrderPinAction(pin);
  };

  return (
    <StoreContext.Provider
      value={{
        store,
        items,
        cart,
        orders,
        isOwner,
        isCustomer,
        ownerAccount,
        customerAccount,
        setIsOwner,
        setIsCustomer,
        signOut,
        registerOwner,
        loginOwner,
        registerCustomer,
        loginCustomer,
        resetPassword,
        updateStoreInfo,
        updateStoreBranding: handleUpdateStoreBranding,
        addItem,
        updateItem,
        deleteItem,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        placeOrder,
        verifyOrderPin,
      }}
    >
      {children}
      {cartToast && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center pointer-events-none px-4">
        <div className="bg-skin-base/50 backdrop-blur-md text-skin-base border border-skin-base/40 px-5 py-3 rounded-xl shadow-lg text-sm font-bold text-center animate-in fade-in zoom-in-95 duration-150">
          {cartToast}
        </div>
      </div>
    )}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
};
