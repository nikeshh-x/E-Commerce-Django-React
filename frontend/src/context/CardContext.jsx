import { createContext, useState, useContext, useEffect } from "react";
import { authFetch, getAccessToken } from "../utils/auth";
const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const BaseURL = import.meta.env.VITE_DJANGO_BASE_URL;
  const [cartItems, setCartItems] = useState([]);
  const [total, setTotal] = useState(0);

  const clearCart = () => {
    setCartItems([]);
    setTotal(0);
  }

  const fetchCart = async ()=>{
    if (!getAccessToken()) {
      clearCart();
      return;
    }

    try{
      const res = await authFetch(`${BaseURL}/api/cart/`)
      if (!res.ok){
        throw new Error("Failed to fetch Cart");
      }
      const data = await res.json();
      setCartItems(data.items || []);
      setTotal(data.total || 0);
    }
    catch (error){
      console.error("Error fetching cart:", error)
    }
  }

  useEffect(() => {
    const syncCartWithAuth = () => {
      fetchCart();
    };

    syncCartWithAuth();
    window.addEventListener("auth-changed", syncCartWithAuth);

    return () => {
      window.removeEventListener("auth-changed", syncCartWithAuth);
    };
  }, []);
  

  const addToCart = async (productID) => {
    try{
      const res = await authFetch(`${BaseURL}/api/cart/add/`,{
        method: "POST",
        headers: {
          "Content-Type":"application/json",
        },
        body: JSON.stringify({product_id: productID})
      });
      if (!res.ok) {
        throw new Error("Failed to add item to cart");
      }
      fetchCart();
    }
    catch (error){
      console.error("Error adding to cart", error);
      
    }
  };

  const removeFromCart = async (itemID) => {
    try{
      const res = await authFetch(`${BaseURL}/api/cart/remove/`, {
        method:"POST",
        headers: {
          "Content-Type":"application/json",
        },
        body: JSON.stringify({item_id: itemID})
      });
      if (!res.ok) {
        throw new Error("Failed to remove item from cart");
      }
      fetchCart();
    }
    catch (error){
      console.error("Error removing Item", error);
      
    }
  };

  const updateQuantity = async (itemID, quantity) => {
    if (quantity < 1){
      await removeFromCart(itemID);
      return;
    }
   try{
    const res = await authFetch(`${BaseURL}/api/cart/update/`,{
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({item_id: itemID, quantity}),
    });
    if (!res.ok) {
      throw new Error("Failed to update cart item");
    }
    fetchCart();
   }
  catch (error){
   console.error("Error updating quantity", error);
    
   }  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart ,total }}>
      {children}
    </CartContext.Provider>
  );};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};
