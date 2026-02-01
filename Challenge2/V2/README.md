# UserDataTable Component - V2 Documentation

## 📋 Overview

This is an enhanced React functional component built with TypeScript that displays a sortable, filterable, and paginated list of users. The component is designed for internal admin dashboards and includes all functionality in a single file with CSS-in-JS styling.

## ✨ Features

### ✅ All Requirements Met

- **React Hooks**: Uses `useState` and `useMemo` for efficient state management
- **TypeScript**: Full TypeScript support with proper interfaces
- **Client-Side Sorting**: Click column headers to toggle ascending/descending sort
- **Search/Filter**: Real-time filtering across all text fields (ID, Name, Email, Role)
- **Pagination**: Previous/Next buttons with page indicators
- **Page Size Selector**: Dropdown to change items per page (5, 10, 20)
- **No External UI Libraries**: Pure CSS-in-JS styling, no MUI or Tailwind
- **Single File**: Complete component in one file for easy integration

## 📁 Files

- **`UserDataTable.tsx`** - Main component file (single file with everything)
- **`test-datatable.html`** - Standalone test file (no build required)

## 🚀 Usage

### Basic Implementation

```tsx
import { UserDataTable, sampleUsers } from './UserDataTable';

function App() {
  return <UserDataTable users={sampleUsers} />;
}
```

### TypeScript Interface

```tsx
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface UserDataTableProps {
  users: User[];
}
```

## 🎯 Key Features Explained

### 1. Sorting
- Click any column header to sort
- First click: Ascending (↑)
- Second click: Descending (↓)
- Third click: Reset to original order (↕)

### 2. Filtering
- Type in the search box to filter
- Searches across all fields: ID, Name, Email, Role
- Real-time filtering as you type
- Automatically resets to page 1 when filtering

### 3. Pagination
- **Previous/Next buttons** for navigation
- **Page size dropdown** with options: 5, 10, 20
- Shows current page and total pages
- Displays entry count: "Showing X to Y of Z entries"
- Buttons disabled when at first/last page

## 🧪 Testing

### Quick Test (No Build Required)

```bash
cd Challenge2/V2
open test-datatable.html
```

The test file loads React from CDN and demonstrates all features with 15 sample users.

### Verified Features

All features have been tested and verified:

✅ **Page Size Selector** - Changes from 10 to 5, 20 work correctly  
✅ **Sorting** - All columns sort ascending/descending/reset  
✅ **Filtering** - Search works across all fields  
✅ **Pagination** - Previous/Next buttons navigate correctly  
✅ **State Management** - React Hooks manage state efficiently  
✅ **TypeScript** - Full type safety with interfaces  

## 🎨 Styling

The component uses CSS-in-JS with inline styles for:
- Clean, modern table design
- Hover effects on headers and buttons
- Focus states on inputs
- Disabled button states
- Responsive layout
- Professional color scheme

## 📊 Sample Data

Includes 15 sample users with various roles:
- Admin
- User
- Editor
- Manager
- Accountant

## 🔧 Customization

### Modify Columns

Edit the `columns` array in the component:

```tsx
const columns: Column<User>[] = [
  { key: 'id', header: 'ID', sortable: true },
  { key: 'name', header: 'Name', sortable: true },
  { key: 'email', header: 'Email', sortable: true },
  { key: 'role', header: 'Role', sortable: true },
];
```

### Change Page Size Options

Modify the select options in the render method:

```tsx
<select id="pageSize" value={pageSize} onChange={handlePageSizeChange}>
  <option value={5}>5</option>
  <option value={10}>10</option>
  <option value={20}>20</option>
  <option value={50}>50</option>  {/* Add more options */}
</select>
```

### Customize Styles

All styles are defined in the `styles` object at the top of the file. Modify any style property to match your design system.

## 🆚 Differences from V1

### New Features in V2:
- ✨ **Page size dropdown selector** (5, 10, 20 options)
- ✨ **Previous/Next buttons** instead of first/last/prev/next
- ✨ **Single-file implementation** with CSS-in-JS
- ✨ **Simplified pagination controls**
- ✨ **User-specific interface** (hardcoded User type)

### V1 Features:
- Generic type support for any data
- Separate CSS file
- More pagination buttons (««, ‹, ›, »»)
- Configurable columns via props

## 💡 Best Practices

1. **Performance**: Uses `useMemo` to prevent unnecessary recalculations
2. **Type Safety**: Full TypeScript support with proper interfaces
3. **User Experience**: Resets to page 1 when filtering or changing page size
4. **Accessibility**: Proper labels and disabled states
5. **Code Organization**: Clear separation of concerns with helper functions

## 📝 Notes

- Component is designed for internal admin tools
- No external dependencies beyond React
- All state management uses React Hooks
- Fully self-contained in a single file
- Easy to integrate into existing projects

---

**Created**: January 31, 2026  
**Version**: 2.0  
**Based on**: Challenge2/V1 with enhancements
