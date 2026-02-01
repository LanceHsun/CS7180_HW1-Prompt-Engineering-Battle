
import { filterData, sortData, paginateData, calculateTotalPages } from './DataTable';

// Test Data
interface User {
    id: number;
    name: string;
    role: string;
}

const users: User[] = [
    { id: 1, name: 'Alice', role: 'Admin' },
    { id: 2, name: 'Bob', role: 'User' },
    { id: 3, name: 'Charlie', role: 'Editor' },
    { id: 4, name: 'David', role: 'User' },
    { id: 5, name: 'Eve', role: 'Admin' }
];

let testsPassed = 0;
let testsFailed = 0;

function assert(condition: boolean, message: string) {
    if (condition) {
        console.log(`✅ PASS: ${message}`);
        testsPassed++;
    } else {
        console.error(`❌ FAIL: ${message}`);
        testsFailed++;
    }
}

console.log('--- Testing Helper Functions ---');

// Test filterData
console.log('\nTesting filterData:');
const filtered = filterData(users, 'Admin');
assert(filtered.length === 2, 'Should find 2 admins');
assert(filtered.every(u => u.role === 'Admin'), 'All results should be admins');

const filteredCase = filterData(users, 'alice');
assert(filteredCase.length === 1, 'Should be case insensitive');
assert(filteredCase[0].name === 'Alice', 'Should find Alice');

// Test sortData
console.log('\nTesting sortData:');
const sortedAsc = sortData(users, [{ key: 'name', order: 'asc' }]);
assert(sortedAsc[0].name === 'Alice', 'First should be Alice');
assert(sortedAsc[4].name === 'Eve', 'Last should be Eve');

const sortedDesc = sortData(users, [{ key: 'name', order: 'desc' }]);
assert(sortedDesc[0].name === 'Eve', 'First should be Eve (desc)');

// Test paginateData
console.log('\nTesting paginateData:');
const page1 = paginateData(users, 1, 2);
assert(page1.length === 2, 'Page 1 should have 2 items');
assert(page1[0].id === 1, 'Page 1 start correct');

const page3 = paginateData(users, 3, 2);
assert(page3.length === 1, 'Page 3 should have 1 item');
assert(page3[0].id === 5, 'Page 3 start correct');

// Test calculateTotalPages
console.log('\nTesting calculateTotalPages:');
assert(calculateTotalPages(5, 2) === 3, '5 items, 2 per page = 3 pages');
assert(calculateTotalPages(4, 2) === 2, '4 items, 2 per page = 2 pages');

console.log('\n--- Test Summary ---');
console.log(`Total: ${testsPassed + testsFailed}`);
console.log(`Passed: ${testsPassed}`);
console.log(`Failed: ${testsFailed}`);
