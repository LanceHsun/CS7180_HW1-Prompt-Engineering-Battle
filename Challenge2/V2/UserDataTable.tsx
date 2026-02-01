import React, { useState, useMemo, CSSProperties } from 'react';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
}

interface Column<T> {
    key: keyof T;
    header: string;
    sortable?: boolean;
    render?: (value: any, row: T) => React.ReactNode;
}

interface UserDataTableProps {
    users: User[];
}

type SortDirection = 'asc' | 'desc' | null;

interface SortConfig {
    key: keyof User | null;
    direction: SortDirection;
}

// ============================================================================
// Styles (CSS-in-JS)
// ============================================================================

const styles: { [key: string]: CSSProperties } = {
    container: {
        width: '100%',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif',
        padding: '1rem',
    },
    filterContainer: {
        marginBottom: '1rem',
    },
    filterInput: {
        width: '100%',
        maxWidth: '300px',
        padding: '0.5rem 0.75rem',
        fontSize: '0.95rem',
        border: '1px solid #d1d5db',
        borderRadius: '0.375rem',
        outline: 'none',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        backgroundColor: 'white',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        borderRadius: '0.5rem',
        overflow: 'hidden',
    },
    thead: {
        backgroundColor: '#f9fafb',
        borderBottom: '2px solid #e5e7eb',
    },
    th: {
        padding: '0.75rem 1rem',
        textAlign: 'left' as const,
        fontWeight: 600,
        fontSize: '0.875rem',
        color: '#374151',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
        userSelect: 'none' as const,
        cursor: 'pointer',
    },
    thHover: {
        backgroundColor: '#f3f4f6',
    },
    tr: {
        borderBottom: '1px solid #e5e7eb',
    },
    td: {
        padding: '0.75rem 1rem',
        fontSize: '0.875rem',
        color: '#1f2937',
    },
    noData: {
        textAlign: 'center' as const,
        color: '#6b7280',
        fontStyle: 'italic' as const,
        padding: '2rem',
    },
    paginationContainer: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '1rem',
        flexWrap: 'wrap' as const,
        gap: '1rem',
    },
    paginationInfo: {
        fontSize: '0.875rem',
        color: '#6b7280',
    },
    paginationControls: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
    },
    paginationButton: {
        padding: '0.375rem 0.75rem',
        fontSize: '0.875rem',
        fontWeight: 500,
        color: '#374151',
        backgroundColor: 'white',
        border: '1px solid #d1d5db',
        borderRadius: '0.375rem',
        cursor: 'pointer',
    },
    paginationButtonDisabled: {
        opacity: 0.5,
        cursor: 'not-allowed',
    },
    paginationCurrent: {
        padding: '0 0.5rem',
        fontSize: '0.875rem',
        color: '#374151',
        fontWeight: 500,
    },
    pageSizeSelector: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        fontSize: '0.875rem',
        color: '#374151',
    },
    select: {
        padding: '0.375rem 0.5rem',
        fontSize: '0.875rem',
        border: '1px solid #d1d5db',
        borderRadius: '0.375rem',
        backgroundColor: 'white',
        cursor: 'pointer',
        outline: 'none',
    },
};

// ============================================================================
// Main Component
// ============================================================================

export const UserDataTable: React.FC<UserDataTableProps> = ({ users }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [sortConfig, setSortConfig] = useState<SortConfig>({
        key: null,
        direction: null,
    });
    const [filterText, setFilterText] = useState('');
    const [hoveredHeader, setHoveredHeader] = useState<keyof User | null>(null);

    // Define columns
    const columns: Column<User>[] = [
        { key: 'id', header: 'ID', sortable: true },
        { key: 'name', header: 'Name', sortable: true },
        { key: 'email', header: 'Email', sortable: true },
        { key: 'role', header: 'Role', sortable: true },
    ];

    // Filter data based on search text
    const filteredData = useMemo(() => {
        if (!filterText) return users;

        return users.filter((user) =>
            Object.values(user).some((value) =>
                String(value).toLowerCase().includes(filterText.toLowerCase())
            )
        );
    }, [users, filterText]);

    // Sort filtered data
    const sortedData = useMemo(() => {
        if (!sortConfig.key || !sortConfig.direction) return filteredData;

        const sorted = [...filteredData].sort((a, b) => {
            const aValue = a[sortConfig.key!];
            const bValue = b[sortConfig.key!];

            if (aValue === bValue) return 0;

            let comparison = 0;
            if (aValue > bValue) {
                comparison = 1;
            } else if (aValue < bValue) {
                comparison = -1;
            }

            return sortConfig.direction === 'asc' ? comparison : -comparison;
        });

        return sorted;
    }, [filteredData, sortConfig]);

    // Paginate sorted data
    const paginatedData = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        return sortedData.slice(startIndex, endIndex);
    }, [sortedData, currentPage, pageSize]);

    // Calculate total pages
    const totalPages = Math.ceil(sortedData.length / pageSize);

    // Handle sort
    const handleSort = (key: keyof User) => {
        const column = columns.find((col) => col.key === key);
        if (column?.sortable === false) return;

        let direction: SortDirection = 'asc';

        if (sortConfig.key === key) {
            if (sortConfig.direction === 'asc') {
                direction = 'desc';
            } else if (sortConfig.direction === 'desc') {
                direction = null;
            }
        }

        setSortConfig({ key: direction ? key : null, direction });
        setCurrentPage(1);
    };

    // Handle filter change
    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilterText(e.target.value);
        setCurrentPage(1);
    };

    // Handle page change
    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    // Handle page size change
    const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setPageSize(Number(e.target.value));
        setCurrentPage(1);
    };

    // Get sort indicator
    const getSortIndicator = (key: keyof User) => {
        if (sortConfig.key !== key) return ' ↕';
        if (sortConfig.direction === 'asc') return ' ↑';
        if (sortConfig.direction === 'desc') return ' ↓';
        return ' ↕';
    };

    return (
        <div style={styles.container}>
            {/* Filter Input */}
            <div style={styles.filterContainer}>
                <input
                    type="text"
                    placeholder="Search users..."
                    value={filterText}
                    onChange={handleFilterChange}
                    style={styles.filterInput}
                    onFocus={(e) => {
                        e.target.style.borderColor = '#3b82f6';
                        e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = '#d1d5db';
                        e.target.style.boxShadow = 'none';
                    }}
                />
            </div>

            {/* Table */}
            <table style={styles.table}>
                <thead style={styles.thead}>
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={String(column.key)}
                                onClick={() => handleSort(column.key)}
                                onMouseEnter={() => setHoveredHeader(column.key)}
                                onMouseLeave={() => setHoveredHeader(null)}
                                style={{
                                    ...styles.th,
                                    ...(hoveredHeader === column.key ? styles.thHover : {}),
                                }}
                            >
                                {column.header}
                                {column.sortable !== false && getSortIndicator(column.key)}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {paginatedData.length > 0 ? (
                        paginatedData.map((row, rowIndex) => (
                            <tr key={row.id} style={styles.tr}>
                                {columns.map((column) => (
                                    <td key={String(column.key)} style={styles.td}>
                                        {column.render
                                            ? column.render(row[column.key], row)
                                            : String(row[column.key])}
                                    </td>
                                ))}
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={columns.length} style={styles.noData}>
                                No data found
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Pagination */}
            <div style={styles.paginationContainer}>
                <div style={styles.paginationInfo}>
                    Showing {sortedData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}{' '}
                    to {Math.min(currentPage * pageSize, sortedData.length)} of{' '}
                    {sortedData.length} entries
                </div>

                <div style={styles.paginationControls}>
                    {/* Page Size Selector */}
                    <div style={styles.pageSizeSelector}>
                        <label htmlFor="pageSize">Show:</label>
                        <select
                            id="pageSize"
                            value={pageSize}
                            onChange={handlePageSizeChange}
                            style={styles.select}
                        >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                        </select>
                    </div>

                    {/* Previous Button */}
                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        style={{
                            ...styles.paginationButton,
                            ...(currentPage === 1 ? styles.paginationButtonDisabled : {}),
                        }}
                        onMouseEnter={(e) => {
                            if (currentPage !== 1) {
                                e.currentTarget.style.backgroundColor = '#f9fafb';
                                e.currentTarget.style.borderColor = '#9ca3af';
                            }
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'white';
                            e.currentTarget.style.borderColor = '#d1d5db';
                        }}
                    >
                        Previous
                    </button>

                    <span style={styles.paginationCurrent}>
                        Page {currentPage} of {totalPages || 1}
                    </span>

                    {/* Next Button */}
                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages || totalPages === 0}
                        style={{
                            ...styles.paginationButton,
                            ...(currentPage === totalPages || totalPages === 0
                                ? styles.paginationButtonDisabled
                                : {}),
                        }}
                        onMouseEnter={(e) => {
                            if (currentPage !== totalPages && totalPages !== 0) {
                                e.currentTarget.style.backgroundColor = '#f9fafb';
                                e.currentTarget.style.borderColor = '#9ca3af';
                            }
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'white';
                            e.currentTarget.style.borderColor = '#d1d5db';
                        }}
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
};

// ============================================================================
// Sample Data for Testing
// ============================================================================

export const sampleUsers: User[] = [
    { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin' },
    { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'User' },
    { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', role: 'Editor' },
    { id: 4, name: 'Diana Prince', email: 'diana@example.com', role: 'Admin' },
    { id: 5, name: 'Ethan Hunt', email: 'ethan@example.com', role: 'User' },
    { id: 6, name: 'Fiona Green', email: 'fiona@example.com', role: 'Editor' },
    { id: 7, name: 'George Wilson', email: 'george@example.com', role: 'User' },
    { id: 8, name: 'Hannah Lee', email: 'hannah@example.com', role: 'Admin' },
    { id: 9, name: 'Ian Malcolm', email: 'ian@example.com', role: 'User' },
    { id: 10, name: 'Julia Roberts', email: 'julia@example.com', role: 'Editor' },
    { id: 11, name: 'Kevin Hart', email: 'kevin@example.com', role: 'User' },
    { id: 12, name: 'Laura Palmer', email: 'laura@example.com', role: 'Admin' },
    { id: 13, name: 'Michael Scott', email: 'michael@example.com', role: 'Manager' },
    { id: 14, name: 'Nina Williams', email: 'nina@example.com', role: 'User' },
    { id: 15, name: 'Oscar Martinez', email: 'oscar@example.com', role: 'Accountant' },
];

// ============================================================================
// Example Usage Component
// ============================================================================

export const App = () => {
    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '1.5rem', fontSize: '1.875rem', fontWeight: 700 }}>
                User Management Dashboard
            </h1>
            <UserDataTable users={sampleUsers} />
        </div>
    );
};

export default UserDataTable;
