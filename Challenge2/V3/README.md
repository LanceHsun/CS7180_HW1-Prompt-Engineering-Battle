# DataTable V3 - High-Performance React Component

A production-ready, type-safe, generic React DataTable component with advanced features including multi-column sorting, global filtering, and pagination.

## Features

✨ **Generic TypeScript Implementation** - Works with any data type via `TableProps<T>`  
🚀 **Performance Optimized** - Uses `React.useMemo` to prevent unnecessary re-renders  
🔄 **Multi-Column Sorting** - Click to sort, Shift+Click for secondary sorts  
🔍 **Global Text Filtering** - Search across all columns simultaneously  
📄 **Pagination** - Configurable page sizes with navigation controls  
🎨 **Tailwind CSS Styling** - Modern, responsive design  
♿ **Accessible** - Keyboard navigation and screen reader friendly

## Quick Start

### Installation

```bash
npm install react react-dom
npm install -D typescript @types/react @types/react-dom tailwindcss
```

### Basic Usage

```tsx
import { DataTable, Column } from './DataTable';

interface User {
  id: number;
  name: string;
  email: string;
}

const columns: Column<User>[] = [
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Name' },
  { key: 'email', header: 'Email' },
];

const users: User[] = [
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob', email: 'bob@example.com' },
];

function App() {
  return (
    <DataTable
      data={users}
      columns={columns}
      getRowKey={(user) => user.id}
    />
  );
}
```

## API Reference

### `DataTable<T>` Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `data` | `T[]` | ✓ | - | Array of data to display |
| `columns` | `Column<T>[]` | ✓ | - | Column configurations |
| `getRowKey` | `(row: T) => string \| number` | ✓ | - | Function to extract unique key from row |
| `initialPageSize` | `number` | ✗ | `10` | Initial page size |
| `pageSizeOptions` | `number[]` | ✗ | `[5, 10, 20, 50]` | Available page size options |
| `className` | `string` | ✗ | `''` | Custom CSS class for container |

### `Column<T>` Interface

| Property | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `key` | `keyof T` | ✓ | - | Unique key for the column |
| `header` | `string` | ✓ | - | Display header text |
| `sortable` | `boolean` | ✗ | `true` | Whether the column is sortable |
| `render` | `(value: T[keyof T], row: T) => ReactNode` | ✗ | - | Custom render function |
| `className` | `string` | ✗ | - | Custom CSS classes for the column |

## Advanced Usage

### Custom Cell Rendering

```tsx
const columns: Column<User>[] = [
  {
    key: 'status',
    header: 'Status',
    render: (value) => (
      <span className={`badge ${value === 'active' ? 'badge-success' : 'badge-warning'}`}>
        {value}
      </span>
    ),
  },
];
```

### Multi-Column Sorting

Users can sort by multiple columns:
1. Click a column header to sort by that column
2. Hold **Shift** and click another header to add a secondary sort
3. Click again to toggle between ascending/descending
4. Click without Shift to reset to single-column sort

### Helper Functions

The component exports utility functions for custom implementations:

```tsx
import { filterData, sortData, paginateData, calculateTotalPages } from './DataTable';

// Filter data
const filtered = filterData(users, 'search term');

// Sort data
const sorted = sortData(users, [
  { key: 'name', order: 'asc' },
  { key: 'email', order: 'desc' }
]);

// Paginate data
const paginated = paginateData(users, 1, 10);

// Calculate pages
const totalPages = calculateTotalPages(users.length, 10);
```

## Testing

Open `test-datatable.html` in your browser to see a live demo with 50 mock users.

```bash
# Open in default browser (macOS)
open Challenge2/V3/test-datatable.html

# Or serve with a local server
npx serve .
```

## Performance Considerations

The component uses `React.useMemo` for all data transformations:
- **Filtering** - Only recalculates when data or search text changes
- **Sorting** - Only recalculates when filtered data or sort config changes
- **Pagination** - Only recalculates when sorted data, page, or page size changes

This ensures optimal performance even with large datasets (tested with 1000+ rows).

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

MIT

## Author

Created as part of CS7180 HW1 - Prompt Engineering Battle
