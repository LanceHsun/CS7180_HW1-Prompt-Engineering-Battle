/**
 * Test suite for PersistentLRUCache
 * Comprehensive tests covering all functionality
 */

import PersistentLRUCache from './PersistentLRUCache';

// Test utilities
let testsPassed = 0;
let testsFailed = 0;

// Mock localStorage
const mockLocalStorage = (() => {
    let store: Record<string, string> = {};
    return {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => {
            store[key] = value.toString();
        },
        removeItem: (key: string) => {
            delete store[key];
        },
        clear: () => {
            store = {};
        }
    };
})();

Object.defineProperty(global, 'localStorage', {
    value: mockLocalStorage,
    writable: true
});

function assert(condition: boolean, message: string): void {
    if (condition) {
        console.log(`✅ PASS: ${message}`);
        testsPassed++;
    } else {
        console.error(`❌ FAIL: ${message}`);
        testsFailed++;
    }
}

function assertEquals<T>(actual: T, expected: T, message: string): void {
    const isEqual = JSON.stringify(actual) === JSON.stringify(expected);
    assert(isEqual, `${message} (expected: ${expected}, got: ${actual})`);
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Clear localStorage before tests
localStorage.clear();

console.log('🧪 Starting PersistentLRUCache Tests\n');
console.log('='.repeat(60));

// ============================================================================
// Test 1: Basic Set and Get Operations
// ============================================================================
console.log('\n📝 Test 1: Basic set and get operations');
const cache1 = new PersistentLRUCache<string>({
    maxSize: 3,
    enablePersistence: false
});

cache1.set('key1', 'value1');
cache1.set('key2', 'value2');

assertEquals(cache1.get('key1'), 'value1', 'Should retrieve first value');
assertEquals(cache1.get('key2'), 'value2', 'Should retrieve second value');
assertEquals(cache1.get('nonexistent'), undefined, 'Should return undefined for missing key');
assertEquals(cache1.size(), 2, 'Cache should have 2 items');

// ============================================================================
// Test 2: LRU Eviction at Capacity
// ============================================================================
console.log('\n📝 Test 2: LRU eviction when at capacity');
const cache2 = new PersistentLRUCache<number>({
    maxSize: 3,
    enablePersistence: false
});

cache2.set('a', 1);
cache2.set('b', 2);
cache2.set('c', 3);
assertEquals(cache2.size(), 3, 'Cache should have 3 items');

// Adding 4th item should evict 'a' (least recently used)
cache2.set('d', 4);
assertEquals(cache2.get('a'), undefined, 'Oldest item should be evicted');
assertEquals(cache2.get('b'), 2, 'Second item should still exist');
assertEquals(cache2.get('c'), 3, 'Third item should still exist');
assertEquals(cache2.get('d'), 4, 'New item should exist');
assertEquals(cache2.size(), 3, 'Cache size should remain at max');

// ============================================================================
// Test 3: LRU with Access Pattern
// ============================================================================
console.log('\n📝 Test 3: LRU with access pattern (get updates LRU order)');
const cache3 = new PersistentLRUCache<number>({
    maxSize: 3,
    enablePersistence: false
});

cache3.set('a', 1);
cache3.set('b', 2);
cache3.set('c', 3);

// Access 'a' to make it most recently used
cache3.get('a');

// Add new item - should evict 'b' (now least recently used)
cache3.set('d', 4);
assertEquals(cache3.get('a'), 1, 'Recently accessed item should still exist');
assertEquals(cache3.get('b'), undefined, 'Least recently used item should be evicted');
assertEquals(cache3.get('c'), 3, 'Other items should still exist');
assertEquals(cache3.get('d'), 4, 'New item should exist');

// ============================================================================
// Test 4: TTL Expiration
// ============================================================================
console.log('\n📝 Test 4: TTL expiration');
async function testTTL() {
    const cache4 = new PersistentLRUCache<string>({
        maxSize: 5,
        defaultTTL: 100,
        enablePersistence: false
    });

    cache4.set('short', 'expires soon', 100);
    cache4.set('long', 'expires later', 5000);

    assertEquals(cache4.get('short'), 'expires soon', 'Item should exist immediately');
    assertEquals(cache4.get('long'), 'expires later', 'Item should exist immediately');

    await sleep(150);

    assertEquals(cache4.get('short'), undefined, 'Item should expire after TTL');
    assertEquals(cache4.get('long'), 'expires later', 'Item with longer TTL should still exist');
}

// ============================================================================
// Test 5: has() Method
// ============================================================================
console.log('\n📝 Test 5: has() method');
const cache5 = new PersistentLRUCache<string>({
    maxSize: 3,
    enablePersistence: false
});

cache5.set('exists', 'value');
assert(cache5.has('exists'), 'Should return true for existing key');
assert(!cache5.has('missing'), 'Should return false for missing key');

// ============================================================================
// Test 6: delete() Method
// ============================================================================
console.log('\n📝 Test 6: delete() method');
const cache6 = new PersistentLRUCache<string>({
    maxSize: 3,
    enablePersistence: false
});

cache6.set('key1', 'value1');
cache6.set('key2', 'value2');
assert(cache6.delete('key1'), 'Should return true when deleting existing key');
assert(!cache6.delete('key1'), 'Should return false when deleting non-existent key');
assertEquals(cache6.size(), 1, 'Size should decrease after deletion');

// ============================================================================
// Test 7: clear() Method
// ============================================================================
console.log('\n📝 Test 7: clear() method');
const cache7 = new PersistentLRUCache<string>({
    maxSize: 3,
    enablePersistence: false
});

cache7.set('key1', 'value1');
cache7.set('key2', 'value2');
cache7.clear();
assertEquals(cache7.size(), 0, 'Cache should be empty after clear');

// ============================================================================
// Test 8: keys(), values(), entries()
// ============================================================================
console.log('\n📝 Test 8: keys(), values(), entries() methods');
const cache8 = new PersistentLRUCache<number>({
    maxSize: 5,
    enablePersistence: false
});

cache8.set('a', 1);
cache8.set('b', 2);
cache8.set('c', 3);

const keys = cache8.keys();
assert(keys.includes('a') && keys.includes('b') && keys.includes('c'), 'Should return all keys');

const values = cache8.values();
assert(values.includes(1) && values.includes(2) && values.includes(3), 'Should return all values');

const entries = cache8.entries();
assertEquals(entries.length, 3, 'Should return all entries');

// ============================================================================
// Test 9: localStorage Persistence
// ============================================================================
console.log('\n📝 Test 9: localStorage persistence');
localStorage.clear();

const cache9a = new PersistentLRUCache<string>({
    maxSize: 5,
    defaultTTL: 10000,
    storageKey: 'test-cache',
    enablePersistence: true
});

cache9a.set('persistent1', 'value1');
cache9a.set('persistent2', 'value2');

// Create new instance with same storage key - should load persisted data
const cache9b = new PersistentLRUCache<string>({
    maxSize: 5,
    defaultTTL: 10000,
    storageKey: 'test-cache',
    enablePersistence: true
});

assertEquals(cache9b.get('persistent1'), 'value1', 'Should load persisted data');
assertEquals(cache9b.get('persistent2'), 'value2', 'Should load persisted data');

// ============================================================================
// Test 10: Type Safety with Complex Objects
// ============================================================================
console.log('\n📝 Test 10: Type safety with complex objects');

interface User {
    id: number;
    name: string;
    email: string;
}

const userCache = new PersistentLRUCache<User>({
    maxSize: 3,
    enablePersistence: false
});

userCache.set('user1', { id: 1, name: 'Alice', email: 'alice@example.com' });
const user = userCache.get('user1');
assertEquals(user?.name, 'Alice', 'Should work with complex objects');
assertEquals(user?.email, 'alice@example.com', 'Should preserve all object properties');

// ============================================================================
// Test 11: getStats()
// ============================================================================
console.log('\n📝 Test 11: getStats() method');
const cache11 = new PersistentLRUCache<number>({
    maxSize: 10,
    enablePersistence: false
});

cache11.set('a', 1);
cache11.set('b', 2);
const stats = cache11.getStats();
assertEquals(stats.size, 2, 'Stats should show correct size');
assertEquals(stats.maxSize, 10, 'Stats should show correct max size');
assertEquals(stats.utilizationPercent, 20, 'Stats should show correct utilization');

// ============================================================================
// Test 12: Expired Entries Cleanup
// ============================================================================
console.log('\n📝 Test 12: Expired entries cleanup');
async function testExpiredCleanup() {
    const cache12 = new PersistentLRUCache<string>({
        maxSize: 3,
        enablePersistence: false
    });

    cache12.set('expire1', 'value1', 50);
    cache12.set('expire2', 'value2', 50);
    cache12.set('keep', 'value3', 5000);

    assertEquals(cache12.size(), 3, 'Should have 3 items initially');

    await sleep(100);

    assertEquals(cache12.size(), 1, 'Expired items should be cleaned up');
    cache12.set('new1', 'value4');
    cache12.set('new2', 'value5');
    assertEquals(cache12.size(), 3, 'Should be able to add items after cleanup');
}

// ============================================================================
// Test 13: API Response Caching Use Case
// ============================================================================
console.log('\n📝 Test 13: API response caching use case');

interface ApiResponse {
    data: any;
    timestamp: number;
}

const apiCache = new PersistentLRUCache<ApiResponse>({
    maxSize: 100,
    defaultTTL: 5 * 60 * 1000, // 5 minutes
    enablePersistence: false
});

// Simulate API response caching
apiCache.set('user:123', {
    data: { id: 123, name: 'John Doe' },
    timestamp: Date.now()
});

const cachedResponse = apiCache.get('user:123');
assert(cachedResponse !== undefined, 'Should cache API response');
assertEquals(cachedResponse?.data.name, 'John Doe', 'Should retrieve cached API data');

// ============================================================================
// Test 14: Default TTL
// ============================================================================
console.log('\n📝 Test 14: Default TTL usage');
const cache14 = new PersistentLRUCache<string>({
    maxSize: 5,
    defaultTTL: 100,
    enablePersistence: false
});

cache14.set('default-ttl', 'value');
assert(cache14.has('default-ttl'), 'Item should exist with default TTL');

// ============================================================================
// Test 15: Updating Existing Keys
// ============================================================================
console.log('\n📝 Test 15: Updating existing keys');
const cache15 = new PersistentLRUCache<string>({
    maxSize: 3,
    enablePersistence: false
});

cache15.set('key', 'value1');
cache15.set('key', 'value2'); // Update
assertEquals(cache15.get('key'), 'value2', 'Should update existing key');
assertEquals(cache15.size(), 1, 'Size should remain 1 after update');

// ============================================================================
// Run Async Tests
// ============================================================================
async function runAsyncTests() {
    await testTTL();
    await testExpiredCleanup();

    console.log('\n' + '='.repeat(60));
    console.log('📊 Test Results Summary');
    console.log('='.repeat(60));
    console.log(`✅ Tests Passed: ${testsPassed}`);
    console.log(`❌ Tests Failed: ${testsFailed}`);
    console.log(`📈 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%`);
    console.log('='.repeat(60));

    if (testsFailed === 0) {
        console.log('\n🎉 All tests passed! PersistentLRUCache is working correctly.');
    } else {
        console.log('\n⚠️  Some tests failed. Please review the failures above.');
    }
}

runAsyncTests();
