import React from 'react'
import ProductList from './pages/ProductList'
import ProductDetail from './pages/ProductDetail'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import PrivateRouter from './components/PrivateRouter'
import Login from './pages/Login'
import SignUp from './pages/SignUp'

const App = () => {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path='/' element={<ProductList/>} />
        <Route path='/product/:id' element={<ProductDetail/>} />
        <Route path='/cart' element={<CartPage/>} />
        <Route element={<PrivateRouter/>}>
          <Route path='/checkout' element={<CheckoutPage/>} />
        </Route>
        <Route path='/login' element={<Login/>} />
        <Route path='/signup' element={<SignUp/>} />
      </Routes>
    </Router>
  )
}

export default App