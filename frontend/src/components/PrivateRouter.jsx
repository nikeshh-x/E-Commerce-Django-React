import React from 'react'
import {Navigate, Outlet} from "react-router-dom"

const IsAuthenticated = () => !!localStorage.getItem("access_token");

export default function PrivateRouter({ redirectTo = "/login" }) {
  return IsAuthenticated() ? <Outlet /> : <Navigate to={redirectTo} />
}