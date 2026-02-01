import React from 'react';
import { DataTable, Column } from './DataTable';
import './DataTable.css';

// Example data type
interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    status: 'active' | 'inactive';
    joinDate: string;
}

// Sample data
const sampleUsers: User[] = [
    { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'active', joinDate: '2023-01-15' },
    { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'User', status: 'active', joinDate: '2023-02-20' },
    { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', role: 'Editor', status: 'inactive', joinDate: '2023-03-10' },
    { id: 4, name: 'Diana Prince', email: 'diana@example.com', role: 'Admin', status: 'active', joinDate: '2023-04-05' },
    { id: 5, name: 'Ethan Hunt', email: 'ethan@example.com', role: 'User', status: 'active', joinDate: '2023-05-12' },
    { id: 6, name: 'Fiona Green', email: 'fiona@example.com', role: 'Editor', status: 'inactive', joinDate: '2023-06-18' },
    { id: 7, name: 'George Wilson', email: 'george@example.com', role: 'User', status: 'active', joinDate: '2023-07-22' },
    { id: 8, name: 'Hannah Lee', email: 'hannah@example.com', role: 'Admin', status: 'active', joinDate: '2023-08-30' },
    { id: 9, name: 'Ian Malcolm', email: 'ian@example.com', role: 'User', status: 'inactive', joinDate: '2023-09-14' },
    { id: 10, name: 'Julia Roberts', email: 'julia@example.com', role: 'Editor', status: 'active', joinDate: '2023-10-08' },
    { id: 11, name: 'Kevin Hart', email: 'kevin@example.com', role: 'User', status: 'active', joinDate: '2023-11-25' },
    { id: 12, name: 'Laura Palmer', email: 'laura@example.com', role: 'Admin', status: 'inactive', joinDate: '2023-12-03' },
];

// Define columns
const columns: Column<User>[] = [
    {
        key: 'id',
        header: 'ID',
        sortable: true,
    },
    {
        key: 'name',
        header: 'Name',
        sortable: true,
    },
    {
        key: 'email',
        header: 'Email',
        sortable: true,
    },
    {
        key: 'role',
        header: 'Role',
        sortable: true,
    },
    {
        key: 'status',
        header: 'Status',
        sortable: true,
        render: (value: 'active' | 'inactive') => (
            <span
                style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    backgroundColor: value === 'active' ? '#d1fae5' : '#fee2e2',
                    color: value === 'active' ? '#065f46' : '#991b1b',
                }}
            >
                {value.toUpperCase()}
            </span>
        ),
    },
    {
        key: 'joinDate',
        header: 'Join Date',
        sortable: true,
    },
];

export function DataTableExample() {
    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '1.5rem', fontSize: '1.875rem', fontWeight: '700' }}>
                User Management
            </h1>
            <DataTable
                data={sampleUsers}
                columns={columns}
                pageSize={5}
                searchPlaceholder="Search users..."
            />
        </div>
    );
}

export default DataTableExample;
