
import { PersistentLRUCache } from './PersistentLRUCache.js';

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
        },
        // Adding purely for test inspection if needed, though simpler to inspect 'store' if exposed or just trust the mock logic
        _getStore: () => store
    };
})();

// Assign to global object so PersistentLRUCache can see it
Object.defineProperty(global, 'localStorage', {
    value: mockLocalStorage,
    writable: true
});

async function runTests() {
    console.log('--- Starting PersistentLRUCache Tests ---');

    // Test 1: Basic Set and Get
    console.log('\nTest 1: Basic Set and Get');
    const cache1 = new PersistentLRUCache<string, string>(3, 1000, 'test1');
    cache1.set('a', '1');
    cache1.set('b', '2');

    if (cache1.get('a') === '1' && cache1.get('b') === '2') {
        console.log('✅ Passed');
    } else {
        console.error('❌ Failed: Retrieve failed');
    }

    // Test 2: LRU Eviction
    console.log('\nTest 2: LRU Eviction');
    const cache2 = new PersistentLRUCache<string, number>(2, 1000, 'test2');
    cache2.set('x', 10);
    cache2.set('y', 20);
    cache2.get('x'); // Access x, making y the least recently used
    cache2.set('z', 30); // Should evict y

    if (cache2.get('y') === null && cache2.get('x') === 10 && cache2.get('z') === 30) {
        console.log('✅ Passed');
    } else {
        console.error('❌ Failed: LRU eviction incorrect');
        console.log('x:', cache2.get('x')); // should be 10
        console.log('y:', cache2.get('y')); // should be null
        console.log('z:', cache2.get('z')); // should be 30
    }

    // Test 3: TTL Expiration
    console.log('\nTest 3: TTL Expiration');
    const cache3 = new PersistentLRUCache<string, string>(3, 100, 'test3'); // 100ms TTL
    cache3.set('quick', 'expire');

    await new Promise(resolve => setTimeout(resolve, 150));

    if (cache3.get('quick') === null) {
        console.log('✅ Passed');
    } else {
        console.error('❌ Failed: Item did not expire');
    }

    // Test 4: Persistence
    console.log('\nTest 4: Persistence');
    mockLocalStorage.clear();
    const cache4 = new PersistentLRUCache<string, string>(3, 5000, 'persist_test');
    cache4.set('data', 'saved');

    // Create new instance with same storage key
    const cache4Reborn = new PersistentLRUCache<string, string>(3, 5000, 'persist_test');

    if (cache4Reborn.get('data') === 'saved') {
        console.log('✅ Passed');
    } else {
        console.error('❌ Failed: Data not persisted');
        console.log('Stored:', mockLocalStorage.getItem('persist_test'));
    }

    console.log('\n--- Tests Completed ---');
}

runTests().catch(err => console.error(err));
