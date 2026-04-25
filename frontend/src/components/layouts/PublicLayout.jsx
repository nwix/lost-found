import React from 'react'
import { Outlet } from 'react-router-dom'
import Menu from '../Menu.jsx'

export default function PublicLayout() {
  return (
    <div className="layout layout-public">
      <Menu />
      <main className="p-4">
        <Outlet />
      </main>
    </div>
  )
}

