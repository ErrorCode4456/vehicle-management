import React, { useEffect, useState } from 'react'
import Swal from 'sweetalert2'
import { supabase } from '../services/supabase'
import { authService } from '../services/auth'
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
  const { isAdmin, refreshUser, pauseAuthListener, resumeAuthListener } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [filterRole, setFilterRole] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const [formData, setFormData] = useState({
    email: '',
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

      // Fallback: load profiles with email
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id,
          email,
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
        email: profile.email,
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
      // ⏸️ Pause auth listener to prevent context from updating to new user
      pauseAuthListener()

      if (selectedUser) {
        // Update user profile
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            email: formData.email,
            full_name: formData.full_name,
            role: formData.role,
            phone: formData.phone,
          })
          .eq('id', selectedUser.id)

        if (updateError) throw updateError
      } else {
        // Create new user
        if (!formData.email || !formData.password || !formData.full_name) {
          throw new Error('กรุณากรอกข้อมูลให้ครบถ้วน')
        }

        // Use authService
        const result = await authService.createUserDirect(
          formData.email,
          formData.password,
          formData.full_name,
          formData.role,
          formData.phone
        )

        if (!result.success) {
          throw new Error('ไม่สามารถสร้างผู้ใช้')
        }
      }

      await loadUsers()
      
      // ✅ Wait ให้ session restore สำเร็จ
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // ✅ Force refresh admin user in context
      await refreshUser()
      
      // ▶️ Resume listening for future auth changes
      resumeAuthListener()
      
      setFormData({
        email: '',
        full_name: '',
        password: '',
        role: 'technician',
        phone: '',
      })
      handleCancel()
      
      await Swal.fire({
        title: 'สำเร็จ',
        text: 'สร้างผู้ใช้สำเร็จแล้ว',
        icon: 'success',
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#10b981',
      })
    } catch (err) {
      resumeAuthListener() // Resume on error too
      const errorMsg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาด'
      setFormError(errorMsg)
    } finally {
      setFormLoading(false)
    }
  }

  const handleEdit = (user: User) => {
    setSelectedUser(user)
    setFormData({
      email: (user as any).email || user.id,
      full_name: user.full_name,
      password: '',
      role: user.role,
      phone: user.phone || '',
    })
    setShowForm(true)
  }

  const handleDelete = async (userId: string, userName: string) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบ',
      text: `ลบผู้ใช้ ${userName}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#ef4444',
    })

    if (!result.isConfirmed) return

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

      await Swal.fire({
        title: 'สำเร็จ',
        text: 'ลบผู้ใช้สำเร็จแล้ว',
        icon: 'success',
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#10b981',
      })
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาด'
      setFormError(errorMsg)

      await Swal.fire({
        title: 'ผิดพลาด',
        text: errorMsg,
        icon: 'error',
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#ef4444',
      })
    } finally {
      setFormLoading(false)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setSelectedUser(null)
    setFormData({
      email: '',
      full_name: '',
      password: '',
      role: 'technician',
      phone: '',
    })
    setFormError(null)
  }

  const filteredUsers = users.filter((user) => {
    const matchesRole = filterRole ? user.role === filterRole : true
    const matchesSearch = searchQuery
      ? (user.username?.toLowerCase() ?? '').includes(searchQuery.toLowerCase()) ||
        (user.full_name?.toLowerCase() ?? '').includes(searchQuery.toLowerCase()) ||
        (user.phone?.toLowerCase() ?? '').includes(searchQuery.toLowerCase())
      : true
    return matchesRole && matchesSearch
  })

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
              <label>อีเมล <span className="required">*</span></label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                disabled={!!selectedUser}
                placeholder="user@example.com"
              />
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
      <div className="search-filter-container">
        <div className="search-input-group">
          <input
            type="text"
            className="search-input"
            placeholder="ค้นหา ชื่อผู้ใช้ ชื่อเต็ม หรือเบอร์โทร..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>ตำแหน่ง</label>
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
            <option value="">ทั้งหมด</option>
            <option value="admin">Admin</option>
            <option value="technician">Technician</option>
          </select>
        </div>
      </div>

      {/* Users List */}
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
            <div className="users-table">
              <table>
                <colgroup>
                  <col className="col-fullname" />
                  <col className="col-role" />
                  <col className="col-phone" />
                  <col className="col-date" />
                  <col className="col-actions" />
                </colgroup>
                <thead>
                  <tr>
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
            <div className="users-cards">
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
    </div>
  )
}
