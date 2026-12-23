import React from 'react'
import { useNavigate } from 'react-router-dom'
import './Error.css'

export const Unauthorized: React.FC = () => {
  const navigate = useNavigate()

  return (
    <div className="error-container">
      <div className="error-content">
        <div className="error-code">!</div>
        <h1>ไม่มีสิทธิ์เข้าถึง</h1>
        <p>คุณไม่มีสิทธิ์เข้าถึงหน้านี้</p>
        <button onClick={() => navigate('/dashboard')}>
          กลับไปที่แดชบอร์ด
        </button>
      </div>
    </div>
  )
}
