import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // Load cart on initial load
  useEffect(() => {
    const savedCart = localStorage.getItem('luxury_cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (error) {
        console.error('Failed to parse cart items:', error);
      }
    }
  }, []);

  // Save cart to local storage when it changes
  useEffect(() => {
    if (cartItems.length > 0) {
      localStorage.setItem('luxury_cart', JSON.stringify(cartItems));
    } else {
      localStorage.removeItem('luxury_cart');
    }
  }, [cartItems]);

  const addToCart = (item) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => (i._id || i.id) === (item._id || item.id));
      if (existingItem) {
        return prevItems.map((i) =>
          (i._id || i.id) === (item._id || item.id) ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevItems, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => (i._id || i.id) === itemId);
      if (existingItem.quantity === 1) {
        return prevItems.filter((i) => (i._id || i.id) !== itemId);
      }
      return prevItems.map((i) =>
        (i._id || i.id) === itemId ? { ...i, quantity: i.quantity - 1 } : i
      );
    });
  };

  const deleteFromCart = (itemId) => {
    setCartItems((prevItems) => prevItems.filter((i) => (i._id || i.id) !== itemId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getCartCount = () => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  };

  const getCartTotal = () => {
    return cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        deleteFromCart,
        clearCart,
        cartCount: getCartCount(),
        cartTotal: getCartTotal()
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
