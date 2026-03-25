import React from 'react'
import { useCart } from '../context/CardContext';
import { Link, useNavigate } from 'react-router-dom';
import { clearToken, getAccessToken } from '../utils/auth';

const Navbar = () => {
    const {cartItems} = useCart();
    const navigate = useNavigate();
    const isLoggedIn = !!getAccessToken();

    const handleLogout = () => {
      clearToken();
      navigate("/login");
    }
    const cartCount =  cartItems.reduce((total, item) => total + item.quantity, 0);
  return (
    <nav className="bg-white shadow-md px-6 py-4 flex justify-between item-center fixed w-full top-0 z-50">
        <Link to="/" className='text-2xl font-bold text-gray-800'>
            Ecommerce
        </Link>

        <div className="flex items-center gap-6">
          {isLoggedIn ? (
            <>
              <button onClick={handleLogout} className='text-gray-800 hover:text-gray-600 font-medium'>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className='text-gray-800 hover:text-gray-600 font-medium'>
                Login
              </Link>
              <Link to="/signup" className='text-gray-800 hover:text-gray-600 font-medium'>
                Sign Up
              </Link>
            </>
        )}
        </div>

        <Link to="/cart" className='relative text-gray-800 hover:text-gray-600 font-medium'>
          Cart
          {cartCount > 0 && (
            <span className='absolute -top-2 -right-3 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center'>
              {cartCount}
            </span>
          )}
        </Link>
        
    </nav>

  )
}

export default Navbar;