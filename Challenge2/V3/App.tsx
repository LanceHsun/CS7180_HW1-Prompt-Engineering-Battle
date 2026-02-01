import React from 'react';
import { DataTable, Column } from './DataTable';

// ============================================================================
// User Interface
// ============================================================================

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    department: string;
    status: 'Active' | 'Inactive' | 'Pending';
    joinDate: string;
    salary: number;
}

// ============================================================================
// Mock Data Generator
// ============================================================================

const firstNames = [
    'Alice', 'Bob', 'Charlie', 'Diana', 'Ethan', 'Fiona', 'George', 'Hannah',
    'Ian', 'Julia', 'Kevin', 'Laura', 'Michael', 'Nina', 'Oscar', 'Patricia',
    'Quinn', 'Rachel', 'Samuel', 'Tina', 'Uma', 'Victor', 'Wendy', 'Xavier',
    'Yara', 'Zachary', 'Amber', 'Brian', 'Chloe', 'David', 'Emma', 'Frank',
    'Grace', 'Henry', 'Iris', 'Jack', 'Kelly', 'Liam', 'Mia', 'Nathan',
    'Olivia', 'Peter', 'Quincy', 'Rose', 'Steve', 'Tara', 'Ulysses', 'Violet',
    'William', 'Xena'
];

const lastNames = [
    'Johnson', 'Smith', 'Brown', 'Prince', 'Hunt', 'Green', 'Wilson', 'Lee',
    'Malcolm', 'Roberts', 'Hart', 'Palmer', 'Scott', 'Williams', 'Martinez',
    'Davis', 'Garcia', 'Rodriguez', 'Miller', 'Anderson', 'Taylor', 'Thomas',
    'Moore', 'Jackson', 'Martin', 'Thompson', 'White', 'Harris', 'Clark',
    'Lewis', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Lopez',
    'Hill', 'Adams', 'Baker', 'Nelson', 'Carter', 'Mitchell', 'Perez', 'Roberts',
    'Turner', 'Phillips', 'Campbell', 'Parker', 'Evans'
];

const roles = [
    'Admin', 'User', 'Editor', 'Manager', 'Developer', 'Designer',
    'Analyst', 'Accountant', 'HR Specialist', 'Sales Rep'
];

const departments = [
    'Engineering', 'Marketing', 'Sales', 'HR', 'Finance',
    'Operations', 'Product', 'Design', 'Support', 'Legal'
];

const statuses: User['status'][] = ['Active', 'Inactive', 'Pending'];

/**
 * Generates a random date between 2020 and 2024
 */
function randomDate(): string {
    const start = new Date(2020, 0, 1);
    const end = new Date(2024, 11, 31);
    const date = new Date(
        start.getTime() + Math.random() * (end.getTime() - start.getTime())
    );
    return date.toISOString().split('T')[0];
}

/**
 * Generates a random salary between 40k and 150k
 */
function randomSalary(): number {
    return Math.floor(Math.random() * (150000 - 40000 + 1)) + 40000;
}

/**
 * Generates an array of mock users
 */
export function generateMockUsers(count: number): User[] {
    const users: User[] = [];

    for (let i = 1; i <= count; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const name = `${firstName} ${lastName}`;
        const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@company.com`;

        users.push({
            id: i,
            name,
            email,
            role: roles[Math.floor(Math.random() * roles.length)],
            department: departments[Math.floor(Math.random() * departments.length)],
            status: statuses[Math.floor(Math.random() * statuses.length)],
            joinDate: randomDate(),
            salary: randomSalary(),
        });
    }

    return users;
}

// ============================================================================
// Column Configurations
// ============================================================================

const userColumns: Column<User>[] = [
    {
        key: 'id',
        header: 'ID',
        className: 'font-mono text-gray-500',
    },
    {
        key: 'name',
        header: 'Name',
        render: (value, row) => (
            <div className="flex flex-col">
                <span className="font-medium text-gray-900">{String(value)}</span>
                <span className="text-xs text-gray-500">{row.email}</span>
            </div>
        ),
    },
    {
        key: 'role',
        header: 'Role',
        render: (value) => (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {String(value)}
            </span>
        ),
    },
    {
        key: 'department',
        header: 'Department',
    },
    {
        key: 'status',
        header: 'Status',
        render: (value) => {
            const statusColors = {
                Active: 'bg-green-100 text-green-800',
                Inactive: 'bg-gray-100 text-gray-800',
                Pending: 'bg-yellow-100 text-yellow-800',
            };
            return (
                <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[value as User['status']]
                        }`}
                >
                    {String(value)}
                </span>
            );
        },
    },
    {
        key: 'joinDate',
        header: 'Join Date',
        render: (value) => new Date(String(value)).toLocaleDateString(),
    },
    {
        key: 'salary',
        header: 'Salary',
        render: (value) => (
            <span className="font-mono">
                ${Number(value).toLocaleString()}
            </span>
        ),
    },
];

// ============================================================================
// App Component
// ============================================================================

export const App: React.FC = () => {
    // Generate 50 mock users
    const users = React.useMemo(() => generateMockUsers(50), []);

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        User Management Dashboard
                    </h1>
                    <p className="text-gray-600">
                        High-performance DataTable with multi-column sorting, filtering, and pagination
                    </p>
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h2 className="text-sm font-semibold text-blue-900 mb-2">
                            Features Demonstration:
                        </h2>
                        <ul className="text-sm text-blue-800 space-y-1">
                            <li>✓ <strong>Multi-column sorting:</strong> Hold Shift and click headers to sort by multiple columns</li>
                            <li>✓ <strong>Global search:</strong> Filter across all columns simultaneously</li>
                            <li>✓ <strong>Pagination:</strong> Navigate through data with customizable page sizes</li>
                            <li>✓ <strong>Type-safe:</strong> Generic TypeScript implementation works with any data type</li>
                            <li>✓ <strong>Performance optimized:</strong> Uses React.useMemo to prevent unnecessary re-renders</li>
                        </ul>
                    </div>
                </div>

                {/* DataTable */}
                <DataTable
                    data={users}
                    columns={userColumns}
                    initialPageSize={10}
                    pageSizeOptions={[5, 10, 20, 50]}
                    getRowKey={(user) => user.id}
                />

                {/* Footer */}
                <div className="mt-8 text-center text-sm text-gray-500">
                    <p>
                        Displaying {users.length} mock users • Built with React, TypeScript, and Tailwind CSS
                    </p>
                </div>
            </div>
        </div>
    );
};

export default App;
