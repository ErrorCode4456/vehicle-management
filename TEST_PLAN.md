# Test Plan

## Admin User Testing

**Login:** admin@test.com / Test123456

### Dashboard
- [ ] Load successfully
- [ ] Show vehicle statistics
- [ ] Display "👨‍💼 Admin" role badge

### Vehicles Page
- [ ] Load vehicle list
- [ ] "➕ Add Vehicle" button visible
- [ ] Can create new vehicle
- [ ] Can edit vehicle
- [ ] Can delete vehicle
- [ ] Pagination works

### Maintenance Page
- [ ] Load all maintenance records
- [ ] Can view maintenance details
- [ ] Can see delete button (admin only)

## Technician User Testing

**Login:** tech@test.com / Test123456

### Dashboard
- [ ] Load successfully
- [ ] Display "🔧 Technician" role badge

### Vehicles Page
- [ ] Vehicle list loads (read-only)
- [ ] NO "➕ Add Vehicle" button
- [ ] NO delete buttons

### Maintenance Page
- [ ] "➕ Add Maintenance" button visible
- [ ] Can create maintenance record
- [ ] Can edit maintenance record
- [ ] NO delete button (admin only)
- [ ] New vehicle auto-creates in Vehicles page

## Status Mapping Tests

- [ ] pending → ⏳ รอการซ่อม
- [ ] in_progress → 🟡 ซ่อมแซม
- [ ] done → 🟢 ใช้งานได้

## Responsive Design Tests

- [ ] Mobile (375px) - hamburger menu works
- [ ] Tablet (768px) - layout adjusts
- [ ] Desktop (1920px) - full layout

## End-to-End Workflow

1. [ ] Technician adds maintenance with new vehicle
2. [ ] Vehicle auto-creates in Vehicles page
3. [ ] Status maps correctly
4. [ ] Admin can see new vehicle
5. [ ] Admin can edit vehicle details

