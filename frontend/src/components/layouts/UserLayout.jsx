import React from 'react'
import { Outlet } from 'react-router-dom'
import Menu from '../Menu.jsx'

export default function UserLayout() {
  return (
    <div className="layout layout-user">    
      <Menu />
      <main className="p-4">
        <Outlet />
      </main>
    </div>
  )
}
