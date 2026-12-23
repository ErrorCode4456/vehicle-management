# Vehicle Fleet Management - Color Palette & Design System

## Vibrant Color Scheme (Updated)

### Primary Colors

#### Blue (Dashboard & Vehicles)
- **Hex**: `#3B82F6` (Primary), `#2563EB` (Darker), `#1D4ED8` (Darkest)
- **RGB**: `59, 130, 246`
- **Usage**: Dashboard buttons, vehicle actions, search, primary CTAs
- **Hex**: `#DBEAFE` (Light), `#E0E7FF` (Lighter)
- **Usage**: Button backgrounds, hover states

#### Green (Success & Active)
- **Hex**: `#10B981` (Primary), `#059669` (Darker)
- **RGB**: `16, 185, 129`
- **Usage**: Search button, active status, positive indicators
- **Hex**: `#D1FAE5` (Light)
- **Usage**: Success backgrounds

#### Orange/Amber (Maintenance & Maintenance)
- **Hex**: `#F59E0B` (Primary), `#D97706` (Darker), `#B45309` (Darkest)
- **RGB**: `245, 158, 11`
- **Usage**: Maintenance theme, warning status, secondary CTAs
- **Hex**: `#FEF3C7` (Light), `#FEE5B9` (Lighter)
- **Usage**: Button backgrounds, hover states

#### Red (Logout & Danger)
- **Hex**: `#EF4444` (Primary), `#DC2626` (Darker), `#991B1B` (Darkest)
- **RGB**: `239, 68, 68`
- **Usage**: Logout button, delete actions, errors
- **Hex**: `#FEE2E2` (Light), `#FED7D7` (Lighter)
- **Usage**: Error backgrounds

### Neutral Colors (Grayscale)

#### Text Colors
- **Primary Text**: `#1F2937` (Dark gray)
- **Secondary Text**: `#6B7280` (Medium gray)
- **Tertiary Text**: `#9CA3AF` (Light gray)
- **Disabled Text**: `#D1D5DB` (Very light gray)

#### Background Colors
- **Main Background**: `#f8f9fa` → `#e9ecef` (Gradient)
- **Card Background**: `#ffffff` (White)
- **Hover Background**: `#f3f4f6` (Off-white)
- **Disabled Background**: `#f9fafb` (Very light gray)

#### Border Colors
- **Primary Border**: `#e9ecef` (Light)
- **Secondary Border**: `#f3f4f6` (Lighter)
- **Focus Border**: Matches theme color (Blue, Green, Orange, Red)

### Gradient Combinations

#### Dashboard Gradients
```css
/* Header Title */
background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);

/* Primary Buttons */
background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);

/* User Role Badge */
background: linear-gradient(135deg, #10B981 0%, #059669 100%);

/* Logout Button */
background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);

/* Stat Card Icons (Blue) */
background: linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.05));

/* Stat Card Icons (Green) */
background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(16, 185, 129, 0.05));

/* Stat Card Icons (Orange) */
background: linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(245, 158, 11, 0.05));

/* Background */
background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
```

#### Vehicles Gradients
```css
/* Page Title */
background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);

/* Primary Button */
background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);

/* Search Button */
background: linear-gradient(135deg, #10B981 0%, #059669 100%);

/* Card Header */
background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);

/* Button Links */
background: linear-gradient(135deg, #DBEAFE 0%, #E0E7FF 100%);

/* Background */
background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
```

#### Maintenance Gradients
```css
/* Page Title */
background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);

/* Primary Button */
background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);

/* Table Header */
background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);

/* Button Links */
background: linear-gradient(135deg, #FEF3C7 0%, #FEE5B9 100%);

/* Modal Header */
background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);

/* Detail Description */
background: linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%);

/* Background */
background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
```

#### Error Gradient
```css
/* Background */
background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);

/* Button */
background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);

/* Hover */
background: linear-gradient(135deg, #DC2626 0%, #991B1B 100%);
```

### Shadow System

#### Light Shadow (Cards, Hover State 1)
```css
box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
```

#### Medium Shadow (Enhanced Hover, Modals)
```css
box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
```

#### Heavy Shadow (Modal Overlay)
```css
box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
```

#### Theme-Colored Shadows

##### Blue Shadow
```css
box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
/* Hover */
box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4);
```

##### Green Shadow
```css
box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
/* Hover */
box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
```

##### Orange Shadow
```css
box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
/* Hover */
box-shadow: 0 8px 24px rgba(245, 158, 11, 0.4);
```

##### Red Shadow
```css
box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
/* Hover */
box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
```

### Interactive Effects

#### Button Hover Transform
```css
transform: translateY(-2px);  /* Standard hover */
transform: translateY(-3px);  /* Enhanced hover on primary buttons */
transform: translateY(-4px);  /* Card hover on mobile */
```

#### Focus Ring (Form Elements)
```css
/* Blue focus */
border-color: #3B82F6;
box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);

/* Orange focus */
border-color: #F59E0B;
box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
```

### Typography

#### Heading Gradient (Optional - Used on Titles)
```css
background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
-webkit-background-clip: text;
-webkit-text-fill-color: transparent;
background-clip: text;
```

## Status Indicators (In Tables & Badges)

### Maintenance Status
- **Waiting (pending)**: Gray
- **In Progress (in_progress)**: Orange/Amber
- **Completed (done)**: Green

### Vehicle Status
- **Active (active)**: Green
- **Under Repair (maintenance)**: Orange/Amber
- **Waiting for Repair (inactive)**: Gray

## Accessibility Notes

- Minimum contrast ratio: 4.5:1 for text on backgrounds
- All interactive elements have clear focus states
- Color is not the only indicator (text labels included)
- Error messages use color + icons
- Form inputs have clear hover/focus/disabled states

## Usage Guidelines

1. **Dashboard**: Use Blue for primary actions and stat displays
2. **Vehicles**: Use Blue for vehicle management and listing
3. **Maintenance**: Use Orange for maintenance-related actions
4. **Errors**: Use Red for logout and destructive actions
5. **Success**: Use Green for search, active status, and positive indicators

## Future Customization

To adjust the color scheme:
1. Update CSS variables in `Dashboard.css`, `Vehicles.css`, `Maintenance.css`
2. Maintain gradient angles at `135deg` for consistency
3. Keep shadow opacity at `0.08`, `0.12`, `0.3` for depth
4. Test contrast ratios for accessibility compliance
