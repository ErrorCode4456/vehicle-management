import React, { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { useAuth } from '../contexts/AuthContext'
import '../styles/UserManagement.css'

interface User {
  id: string
  username: string
  full_name: string
  role: 'admin' | 'technician'
  phone?: string
  created_at: string
}

export const UserManagement: React.FC = () => {
  const { isAdmin } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [filterRole, setFilterRole] = useState('')
  const [activeTab, setActiveTab] = useState<'system' | 'personal'>('system')

  const [formData, setFormData] = useState({
    username: '',
    full_name: '',
    password: '',
    role: 'technician' as 'admin' | 'technician',
    phone: '',
  })

  useEffect(() => {
    if (!isAdmin) return
    loadUsers()
  }, [isAdmin])

  const loadUsers = async () => {
    setLoading(true)
    try {
      // Try to use RPC function first
      try {
        const { data, error } = await supabase
          .rpc('get_users_with_email')

        if (!error && data) {
          setUsers(data)
          return
        }
      } catch (rpcErr) {
        console.log('RPC not available, using fallback')
      }

      // Fallback: load profiles only
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          role,
          phone,
          created_at
        `)
        .order('created_at', { ascending: false })

      if (error) throw error

      // Map to User format
      const users = data?.map(profile => ({
        id: profile.id,
        username: profile.id.substring(0, 8), // Show first 8 chars of ID
        full_name: profile.full_name,
        role: profile.role,
        phone: profile.phone,
        created_at: profile.created_at,
      })) || []

      setUsers(users)
    } catch (err) {
      console.error('Error loading users:', err)
      setFormError('ไม่สามารถโหลดข้อมูลผู้ใช้')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setFormLoading(true)

    try {
      if (selectedUser) {
        // Update user
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            full_name: formData.full_name,
            role: formData.role,
            phone: formData.phone,
          })
          .eq('id', selectedUser.id)

        if (updateError) throw updateError
      } else {
        // Create new user
        if (!formData.username || !formData.password || !formData.full_name) {
          throw new Error('กรุณากรอกข้อมูลให้ครบถ้วน')
        }

        // ใช้ username เป็น email สำหรับ auth
        const tempEmail = `${formData.username}@local.app`

        // Use RPC function that runs with elevated permissions
        const { data, error: rpcError } = await supabase
          .rpc('create_user_with_profile', {
            p_email: tempEmail,
            p_password: formData.password,
            p_full_name: formData.full_name,
            p_username: formData.username,
            p_role: formData.role,
            p_phone: formData.phone,
          })

        if (rpcError) throw new Error(rpcError.message)
        if (!data?.success) throw new Error(data?.message || 'ไม่สามารถสร้างผู้ใช้')
      }

      await loadUsers()
      handleCancel()
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาด'
      setFormError(errorMsg)
    } finally {
      setFormLoading(false)
    }
  }

  const handleEdit = (user: User) => {
    setSelectedUser(user)
    setFormData({
      username: user.username,
      full_name: user.full_name,
      password: '',
      role: user.role,
      phone: user.phone || '',
    })
    setShowForm(true)
  }

  const handleDelete = async (userId: string, userName: string) => {
    if (!confirm(`ยืนยันการลบผู้ใช้ ${userName}?`)) return

    try {
      setFormLoading(true)

      // Use RPC function that runs with elevated permissions
      const { data, error: rpcError } = await supabase
        .rpc('delete_user_by_id', {
          p_user_id: userId,
        })

      if (rpcError) throw new Error(rpcError.message)
      if (!data?.success) throw new Error(data?.message || 'ไม่สามารถลบผู้ใช้')

      await loadUsers()
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาด'
      setFormError(errorMsg)
    } finally {
      setFormLoading(false)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setSelectedUser(null)
    setFormData({
      username: '',
      full_name: '',
      password: '',
      role: 'technician',
      phone: '',
    })
    setFormError(null)
  }

  const filteredUsers = filterRole ? users.filter(u => u.role === filterRole) : users

  if (!isAdmin) {
    return (
      <div className="user-management-container">
        <div className="unauthorized">
          <p>คุณไม่มีสิทธิ์เข้าถึงหน้านี้</p>
        </div>
      </div>
    )
  }

  return (
    <div className="user-management-container">
      <div className="user-management-header">
        <h1>จัดการผู้ใช้</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'ปิด' : '+ เพิ่มผู้ใช้ใหม่'}
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="form-container">
          <h2>{selectedUser ? 'แก้ไขผู้ใช้' : 'เพิ่มผู้ใช้ใหม่'}</h2>

          {formError && <div className="error-message">{formError}</div>}

          <form onSubmit={handleSubmit} className="user-form">
            <div className="form-group">
              <label>ชื่อผู้ใช้ {!selectedUser && <span className="required">*</span>}</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                disabled={selectedUser ? true : false}
                placeholder="เช่น admin123, tech01"
                required={!selectedUser}
              />
              {selectedUser && <small>ไม่สามารถแก้ไขชื่อผู้ใช้</small>}
            </div>

            <div className="form-group">
              <label>ชื่อเต็ม <span className="required">*</span></label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleInputChange}
                required
              />
            </div>

            {!selectedUser && (
              <div className="form-group">
                <label>รหัสผ่าน <span className="required">*</span></label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required={!selectedUser}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                />
              </div>
            )}

            <div className="form-group">
              <label>ตำแหน่ง <span className="required">*</span></label>
              <select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
              >
                <option value="technician">Technician (ช่าง)</option>
                <option value="admin">Admin (ผู้ดูแล)</option>
              </select>
            </div>

            <div className="form-group">
              <label>เบอร์โทรศัพท์</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={formLoading}>
                {formLoading ? 'กำลังบันทึก...' : selectedUser ? 'บันทึกการแก้ไข' : 'สร้างผู้ใช้'}
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel} disabled={formLoading}>
                ยกเลิก
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="filters">
        <div className="filter-group">
          <label>ตำแหน่ง</label>
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
            <option value="">ทั้งหมด</option>
            <option value="admin">Admin</option>
            <option value="technician">Technician</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <div className="tabs">
          <button 
            className={`tab-button ${activeTab === 'system' ? 'active' : ''}`}
            onClick={() => setActiveTab('system')}
          >
            รายชื่อในระบบ
          </button>
          <button 
            className={`tab-button ${activeTab === 'personal' ? 'active' : ''}`}
            onClick={() => setActiveTab('personal')}
          >
            รายชื่อรายบุคคล
          </button>
        </div>
      </div>

      {/* Users List */}
      {activeTab === 'system' && (
      <div className="users-list">
        {loading ? (
          <div className="loading">กำลังโหลด...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">
            <p>ไม่มีผู้ใช้</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="users-table desktop-view">
              <table>
                <colgroup>
                  <col className="col-username" />
                  <col className="col-fullname" />
                  <col className="col-role" />
                  <col className="col-phone" />
                  <col className="col-date" />
                  <col className="col-actions" />
                </colgroup>
                <thead>
                  <tr>
                    <th>ชื่อผู้ใช้</th>
                    <th>ชื่อเต็ม</th>
                    <th>ตำแหน่ง</th>
                    <th>เบอร์โทร</th>
                    <th>วันที่สร้าง</th>
                    <th>การดำเนินการ</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="email">{user.username}</td>
                      <td className="full-name">{user.full_name}</td>
                      <td className="role">
                        <span className={`badge ${user.role}`}>
                          {user.role === 'admin' ? 'Admin' : 'Technician'}
                        </span>
                      </td>
                      <td className="phone">{user.phone || '-'}</td>
                      <td className="date">
                        {new Date(user.created_at).toLocaleDateString('th-TH')}
                      </td>
                      <td className="actions">
                        <button
                          className="btn-link btn-edit"
                          onClick={() => handleEdit(user)}
                        >
                          แก้ไข
                        </button>
                        <button
                          className="btn-link btn-delete"
                          onClick={() => handleDelete(user.id, user.username)}
                        >
                          ลบ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="users-cards mobile-view">
              {filteredUsers.map((user) => (
                <div key={user.id} className="user-card">
                  <div className="card-header">
                    <div>
                      <h3>{user.full_name}</h3>
                      <p className="username">@{user.username}</p>
                    </div>
                    <span className={`badge ${user.role}`}>
                      {user.role === 'admin' ? 'Admin' : 'Technician'}
                    </span>
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <span className="label">เบอร์โทร:</span>
                      <span className="value">{user.phone || '-'}</span>
                    </div>
                    <div className="info-row">
                      <span className="label">สร้างเมื่อ:</span>
                      <span className="value">
                        {new Date(user.created_at).toLocaleDateString('th-TH')}
                      </span>
                    </div>
                  </div>
                  <div className="card-footer">
                    <button
                      className="btn-link btn-edit"
                      onClick={() => handleEdit(user)}
                    >
                      แก้ไข
                    </button>
                    <button
                      className="btn-link btn-delete"
                      onClick={() => handleDelete(user.id, user.username)}
                    >
                      ลบ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      )}

      {/* Personal List Tab */}
      {activeTab === 'personal' && (
      <div className="users-list">
        <div className="empty-state">
          <p>ยังไม่มีรายชื่อรายบุคคล</p>
        </div>
      </div>
      )}
    </div>
  )
}
