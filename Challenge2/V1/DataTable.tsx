import React, { useState, useMemo } from 'react';

// Type definitions
export interface Column<T> {
    key: keyof T;
    header: string;
    sortable?: boolean;
    render?: (value: any, row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    pageSize?: number;
    searchPlaceholder?: string;
}

type SortDirection = 'asc' | 'desc' | null;

interface SortConfig<T> {
    key: keyof T | null;
    direction: SortDirection;
}

export function DataTable<T extends Record<string, any>>({
    data,
    columns,
    pageSize = 10,
    searchPlaceholder = 'Search...',
}: DataTableProps<T>) {
    const [currentPage, setCurrentPage] = useState(1);
    const [sortConfig, setSortConfig] = useState<SortConfig<T>>({
        key: null,
        direction: null,
    });
    const [filterText, setFilterText] = useState('');

    // Filter data based on search text
    const filteredData = useMemo(() => {
        if (!filterText) return data;

        return data.filter((row) =>
            Object.values(row).some((value) =>
                String(value).toLowerCase().includes(filterText.toLowerCase())
            )
        );
    }, [data, filterText]);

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
    const handleSort = (key: keyof T) => {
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
        setCurrentPage(1); // Reset to first page when sorting
    };

    // Handle filter change
    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilterText(e.target.value);
        setCurrentPage(1); // Reset to first page when filtering
    };

    // Handle page change
    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    // Get sort indicator
    const getSortIndicator = (key: keyof T) => {
        if (sortConfig.key !== key) return ' ↕';
        if (sortConfig.direction === 'asc') return ' ↑';
        if (sortConfig.direction === 'desc') return ' ↓';
        return ' ↕';
    };

    return (
        <div className="data-table-container">
            {/* Filter Input */}
            <div className="data-table-filter">
                <input
                    type="text"
                    placeholder={searchPlaceholder}
                    value={filterText}
                    onChange={handleFilterChange}
                    className="filter-input"
                />
            </div>

            {/* Table */}
            <table className="data-table">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={String(column.key)}
                                onClick={() => handleSort(column.key)}
                                className={column.sortable !== false ? 'sortable' : ''}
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
                            <tr key={rowIndex}>
                                {columns.map((column) => (
                                    <td key={String(column.key)}>
                                        {column.render
                                            ? column.render(row[column.key], row)
                                            : String(row[column.key])}
                                    </td>
                                ))}
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={columns.length} className="no-data">
                                No data found
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Pagination */}
            <div className="data-table-pagination">
                <div className="pagination-info">
                    Showing {sortedData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}{' '}
                    to {Math.min(currentPage * pageSize, sortedData.length)} of{' '}
                    {sortedData.length} entries
                </div>
                <div className="pagination-controls">
                    <button
                        onClick={() => handlePageChange(1)}
                        disabled={currentPage === 1}
                        className="pagination-button"
                    >
                        ««
                    </button>
                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="pagination-button"
                    >
                        ‹
                    </button>
                    <span className="pagination-current">
                        Page {currentPage} of {totalPages || 1}
                    </span>
                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages || totalPages === 0}
                        className="pagination-button"
                    >
                        ›
                    </button>
                    <button
                        onClick={() => handlePageChange(totalPages)}
                        disabled={currentPage === totalPages || totalPages === 0}
                        className="pagination-button"
                    >
                        »»
                    </button>
                </div>
            </div>
        </div>
    );
}
