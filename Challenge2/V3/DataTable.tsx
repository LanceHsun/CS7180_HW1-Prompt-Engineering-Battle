import React, { useState, useMemo } from 'react';

// ============================================================================
// TypeScript Interfaces & Types
// ============================================================================

/**
 * Column configuration for the DataTable
 * @template T - The type of data being displayed
 */
export interface Column<T> {
    /** Unique key for the column (must be a key of T) */
    key: keyof T;
    /** Display header text */
    header: string;
    /** Whether the column is sortable (default: true) */
    sortable?: boolean;
    /** Custom render function for cell content */
    render?: (value: T[keyof T], row: T) => React.ReactNode;
    /** Custom CSS classes for the column */
    className?: string;
}

/**
 * Sort configuration for a single column
 */
export interface SortConfig<T> {
    /** The column key being sorted */
    key: keyof T;
    /** Sort direction */
    order: 'asc' | 'desc';
}

/**
 * Props for the DataTable component
 * @template T - The type of data being displayed
 */
export interface TableProps<T> {
    /** Array of data to display */
    data: T[];
    /** Column configurations */
    columns: Column<T>[];
    /** Initial page size (default: 10) */
    initialPageSize?: number;
    /** Available page size options (default: [5, 10, 20, 50]) */
    pageSizeOptions?: number[];
    /** Custom CSS class for the table container */
    className?: string;
    /** Function to extract unique key from row data */
    getRowKey: (row: T) => string | number;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Filters data based on search text across all columns
 * @template T - The type of data being filtered
 */
export function filterData<T>(data: T[], searchText: string): T[] {
    if (!searchText.trim()) return data;

    const lowerSearch = searchText.toLowerCase();
    return data.filter((row) =>
        Object.values(row as Record<string, unknown>).some((value) =>
            String(value).toLowerCase().includes(lowerSearch)
        )
    );
}

/**
 * Sorts data based on multiple sort configurations
 * @template T - The type of data being sorted
 */
export function sortData<T>(data: T[], sortConfigs: SortConfig<T>[]): T[] {
    if (sortConfigs.length === 0) return data;

    return [...data].sort((a, b) => {
        for (const config of sortConfigs) {
            const aValue = a[config.key];
            const bValue = b[config.key];

            if (aValue === bValue) continue;

            let comparison = 0;
            if (aValue > bValue) {
                comparison = 1;
            } else if (aValue < bValue) {
                comparison = -1;
            }

            if (comparison !== 0) {
                return config.order === 'asc' ? comparison : -comparison;
            }
        }
        return 0;
    });
}

/**
 * Paginates data array
 * @template T - The type of data being paginated
 */
export function paginateData<T>(
    data: T[],
    currentPage: number,
    pageSize: number
): T[] {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return data.slice(startIndex, endIndex);
}

/**
 * Calculates total number of pages
 */
export function calculateTotalPages(totalItems: number, pageSize: number): number {
    return Math.ceil(totalItems / pageSize);
}

// ============================================================================
// Main DataTable Component
// ============================================================================

/**
 * High-performance, type-safe DataTable component with sorting, filtering, and pagination
 * @template T - The type of data being displayed
 */
export function DataTable<T>({
    data,
    columns,
    initialPageSize = 10,
    pageSizeOptions = [5, 10, 20, 50],
    className = '',
    getRowKey,
}: TableProps<T>): JSX.Element {
    // ============================================================================
    // State Management
    // ============================================================================

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(initialPageSize);
    const [sortConfigs, setSortConfigs] = useState<SortConfig<T>[]>([]);
    const [searchText, setSearchText] = useState('');

    // ============================================================================
    // Memoized Data Processing (Performance Optimization)
    // ============================================================================

    // Step 1: Filter data based on search text
    const filteredData = useMemo(
        () => filterData(data, searchText),
        [data, searchText]
    );

    // Step 2: Sort filtered data
    const sortedData = useMemo(
        () => sortData(filteredData, sortConfigs),
        [filteredData, sortConfigs]
    );

    // Step 3: Paginate sorted data
    const paginatedData = useMemo(
        () => paginateData(sortedData, currentPage, pageSize),
        [sortedData, currentPage, pageSize]
    );

    // Calculate total pages
    const totalPages = useMemo(
        () => calculateTotalPages(sortedData.length, pageSize),
        [sortedData.length, pageSize]
    );

    // ============================================================================
    // Event Handlers
    // ============================================================================

    /**
     * Handles column header click for sorting
     * Supports multi-column sorting with Shift key
     */
    const handleSort = (key: keyof T, shiftKey: boolean) => {
        const column = columns.find((col) => col.key === key);
        if (column?.sortable === false) return;

        setSortConfigs((prevConfigs) => {
            const existingIndex = prevConfigs.findIndex((config) => config.key === key);

            if (shiftKey) {
                // Multi-column sort: Add or update this column in the sort list
                if (existingIndex >= 0) {
                    // Toggle existing sort
                    const newConfigs = [...prevConfigs];
                    const currentOrder = newConfigs[existingIndex].order;
                    if (currentOrder === 'asc') {
                        newConfigs[existingIndex].order = 'desc';
                    } else {
                        // Remove this sort
                        newConfigs.splice(existingIndex, 1);
                    }
                    return newConfigs;
                } else {
                    // Add new sort
                    return [...prevConfigs, { key, order: 'asc' }];
                }
            } else {
                // Single-column sort: Replace all sorts with this one
                if (existingIndex >= 0 && prevConfigs.length === 1) {
                    // Toggle existing single sort
                    const currentOrder = prevConfigs[0].order;
                    if (currentOrder === 'asc') {
                        return [{ key, order: 'desc' }];
                    } else {
                        return [];
                    }
                } else {
                    // Set new single sort
                    return [{ key, order: 'asc' }];
                }
            }
        });

        setCurrentPage(1);
    };

    /**
     * Handles search input change
     */
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchText(e.target.value);
        setCurrentPage(1);
    };

    /**
     * Handles page change
     */
    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    /**
     * Handles page size change
     */
    const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setPageSize(Number(e.target.value));
        setCurrentPage(1);
    };

    /**
     * Gets sort indicator for a column
     */
    const getSortIndicator = (key: keyof T): string => {
        const sortIndex = sortConfigs.findIndex((config) => config.key === key);
        if (sortIndex < 0) return '';

        const config = sortConfigs[sortIndex];
        const arrow = config.order === 'asc' ? '↑' : '↓';
        const priority = sortConfigs.length > 1 ? ` ${sortIndex + 1}` : '';
        return ` ${arrow}${priority}`;
    };

    // ============================================================================
    // Render
    // ============================================================================

    return (
        <div className={`w-full ${className}`}>
            {/* Search Filter */}
            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Search across all columns..."
                    value={searchText}
                    onChange={handleSearchChange}
                    className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-lg shadow-md">
                <table className="min-w-full bg-white">
                    {/* Table Header */}
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={String(column.key)}
                                    onClick={(e) => handleSort(column.key, e.shiftKey)}
                                    className={`px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider select-none ${column.sortable !== false
                                            ? 'cursor-pointer hover:bg-gray-100 transition-colors'
                                            : ''
                                        } ${column.className || ''}`}
                                >
                                    <div className="flex items-center gap-1">
                                        <span>{column.header}</span>
                                        {column.sortable !== false && (
                                            <span className="text-gray-400 font-normal">
                                                {getSortIndicator(column.key) || '⇅'}
                                            </span>
                                        )}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>

                    {/* Table Body */}
                    <tbody className="divide-y divide-gray-200">
                        {paginatedData.length > 0 ? (
                            paginatedData.map((row) => (
                                <tr
                                    key={getRowKey(row)}
                                    className="hover:bg-gray-50 transition-colors"
                                >
                                    {columns.map((column) => (
                                        <td
                                            key={String(column.key)}
                                            className={`px-6 py-4 text-sm text-gray-900 ${column.className || ''
                                                }`}
                                        >
                                            {column.render
                                                ? column.render(row[column.key], row)
                                                : String(row[column.key])}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-6 py-8 text-center text-gray-500 italic"
                                >
                                    No data found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                {/* Info */}
                <div className="text-sm text-gray-600">
                    Showing{' '}
                    <span className="font-medium">
                        {sortedData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}
                    </span>{' '}
                    to{' '}
                    <span className="font-medium">
                        {Math.min(currentPage * pageSize, sortedData.length)}
                    </span>{' '}
                    of <span className="font-medium">{sortedData.length}</span> entries
                    {searchText && (
                        <span className="ml-1 text-gray-500">
                            (filtered from {data.length} total)
                        </span>
                    )}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-4">
                    {/* Page Size Selector */}
                    <div className="flex items-center gap-2">
                        <label htmlFor="pageSize" className="text-sm text-gray-600">
                            Show:
                        </label>
                        <select
                            id="pageSize"
                            value={pageSize}
                            onChange={handlePageSizeChange}
                            className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        >
                            {pageSizeOptions.map((size) => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Page Navigation */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>

                        <span className="px-3 text-sm text-gray-700">
                            Page <span className="font-medium">{currentPage}</span> of{' '}
                            <span className="font-medium">{totalPages || 1}</span>
                        </span>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages || totalPages === 0}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* Multi-sort hint */}
            {sortConfigs.length > 0 && (
                <div className="mt-2 text-xs text-gray-500 italic">
                    💡 Tip: Hold Shift and click column headers to sort by multiple columns
                </div>
            )}
        </div>
    );
}

export default DataTable;
