import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import '../styles/Navigation.css'

export const Navigation: React.FC = () => {
  const { user, isAdmin, isTechnician, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = React.useState(false)

  const handleLogout = async () => {
    try {
      await signOut()
      navigate('/login')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  const toggleMenu = () => {
    setMenuOpen(!menuOpen)
  }

  const closeMenu = () => {
    setMenuOpen(false)
  }

  return (
    <>
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <span className="logo-icon">▸</span>
            <span className="logo-text">ระบบบริหารยานพาหนะ</span>
          </div>

          <button className="nav-toggle" onClick={toggleMenu}>
            ☰
          </button>

          <ul className={`nav-menu ${menuOpen ? 'active' : ''}`}>
            <li className="nav-item">
              <a href="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`} onClick={closeMenu}>
                แดชบอร์ด
              </a>
            </li>

            <li className="nav-item">
              <a href="/vehicles" className={`nav-link ${location.pathname === '/vehicles' ? 'active' : ''}`} onClick={closeMenu}>
                รถลูกค้า
              </a>
            </li>

            <li className="nav-item">
              <a href="/maintenance" className={`nav-link ${location.pathname === '/maintenance' ? 'active' : ''}`} onClick={closeMenu}>
                ประวัติซ่อม
              </a>
            </li>

            {isAdmin && (
              <>
                <li className="nav-item nav-divider"></li>
                <li className="nav-item">
                  <span className="nav-title">ผู้ดูแลระบบ</span>
                </li>
                <li className="nav-item">
                  <a href="/admin/company-vehicles" className={`nav-link ${location.pathname === '/admin/company-vehicles' ? 'active' : ''}`} onClick={closeMenu}>
                    รถของบริษัท
                  </a>
                </li>
                <li className="nav-item">
                  <a href="/admin/reports" className={`nav-link ${location.pathname === '/admin/reports' ? 'active' : ''}`} onClick={closeMenu}>
                    รายงาน
                  </a>
                </li>
                <li className="nav-item">
                  <a href="/admin/users" className={`nav-link ${location.pathname === '/admin/users' ? 'active' : ''}`} onClick={closeMenu}>
                    จัดการผู้ใช้
                  </a>
                </li>
              </>
            )}

            <li className="nav-item nav-divider"></li>

            <li className="nav-item user-info">
              <div className="user-role">
                {isAdmin && 'ผู้ดูแลระบบ'}
                {isTechnician && 'ช่างซ่อม'}
              </div>
              <div className="user-email">{user?.email}</div>
            </li>

            <li className="nav-item">
              <button onClick={handleLogout} className="btn-logout">
                ออกจากระบบ
              </button>
            </li>
          </ul>
        </div>
      </nav>
      <main style={{ marginTop: '70px', paddingTop: '1rem', flex: 1, width: '100%', overflowY: 'auto', overflowX: 'hidden' }}>
        <Outlet />
      </main>
    </>
  )
}
