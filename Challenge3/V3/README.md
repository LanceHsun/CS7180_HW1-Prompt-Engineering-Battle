# SmartCache V3 - Mission-Critical Caching Utility

A high-performance caching utility designed for mission-critical web applications, combining TTL (Time-to-Live), LRU (Least Recently Used) eviction, and debounced localStorage persistence.

## 🎯 Overview

`SmartCache<K, V>` is a production-ready TypeScript class that provides enterprise-grade caching with optimal performance characteristics. It's specifically designed to handle high-throughput scenarios while maintaining data consistency and minimizing performance overhead.

## ✨ Key Features

### Core Requirements ✅

1. **Max Size with LRU Eviction**
   - Configurable `maxSize` parameter
   - Automatic eviction of least recently used items when capacity is reached
   - O(1) time complexity for eviction operations

2. **Efficiency - O(1) Access Time**
   - Uses JavaScript `Map` for maintaining LRU logic
   - All operations (get, set, delete) are O(1) average case
   - Optimal performance for mission-critical applications

3. **TTL Logic**
   - Expiration check during **every** `get()` operation
   - Items return `null`/`undefined` after TTL expires
   - Automatic cleanup of expired entries

4. **Debounced Persistence**
   - Automatic sync to localStorage on `set()` and `delete()`
   - Configurable debounce delay (default: 300ms)
   - Prevents performance hits from frequent writes
   - Batch multiple rapid changes into single write operation

### Additional Features

- 📊 **Statistics Tracking**: Hit/miss rates, utilization metrics
- 🔒 **Type Safety**: Full TypeScript generics support
- 🧹 **Automatic Cleanup**: Expired entries don't count toward size
- 💾 **Graceful Degradation**: Continues working if localStorage fails
- ⚡ **Flush Method**: Force immediate persistence when needed

## 📦 Installation & Usage

### Basic Initialization

```typescript
import SmartCache from './SmartCache';

// Example from requirements
const cache = new SmartCache({ 
  maxSize: 100, 
  defaultTTL: 3600 
});

// Usage with custom TTL
cache.set('user_1', data, 500); // TTL of 500ms
```

### Advanced Configuration

```typescript
const cache = new SmartCache<string, User>({
  maxSize: 100,              // Maximum 100 items
  defaultTTL: 5000,          // 5 seconds default TTL
  storageKey: 'user-cache',  // localStorage key
  enablePersistence: true,   // Enable localStorage
  debounceDelay: 300         // 300ms debounce delay
});
```

## 🏗️ Architecture

### CacheEntry Interface

```typescript
interface CacheEntry<V> {
  value: V;              // The cached value
  expiry: number;        // Timestamp when entry expires
  lastAccessed: number;  // Timestamp of last access (LRU tracking)
}
```

### LRU Implementation Strategy

The implementation uses JavaScript's native **Map** data structure:

1. **Insertion Order**: Maps maintain insertion order (ES6+ guarantee)
2. **LRU Tracking**: On every `get()`, we delete and re-insert the entry, moving it to the end
3. **Eviction**: The first entry in the Map is always the least recently used
4. **Performance**: O(1) for all operations

**Why Map over Doubly-Linked List?**
- Simpler implementation
- Same O(1) performance
- Leverages built-in JavaScript optimizations
- More maintainable code

### Debouncing Strategy

```typescript
// Multiple rapid writes are batched
cache.set('key1', 'value1');  // Starts debounce timer
cache.set('key2', 'value2');  // Resets timer
cache.set('key3', 'value3');  // Resets timer
// ... only one write to localStorage after debounceDelay
```

## 📖 API Reference

### Constructor

```typescript
new SmartCache<K, V>(options: SmartCacheOptions)
```

**Options:**
- `maxSize: number` - Maximum number of items (required)
- `defaultTTL?: number` - Default TTL in milliseconds (default: 3600ms)
- `storageKey?: string` - localStorage key (default: 'smart-cache')
- `enablePersistence?: boolean` - Enable localStorage (default: true)
- `debounceDelay?: number` - Debounce delay in ms (default: 300ms)

### Methods

| Method | Time Complexity | Description |
|--------|----------------|-------------|
| `set(key, value, ttl?)` | O(1) | Add/update an item |
| `get(key)` | O(1) | Retrieve an item (checks TTL) |
| `has(key)` | O(1) | Check if key exists and is valid |
| `delete(key)` | O(1) | Remove a specific item |
| `clear()` | O(n) | Remove all items |
| `size()` | O(n)* | Get current number of items |
| `keys()` | O(n) | Get all keys |
| `values()` | O(n) | Get all values |
| `entries()` | O(n) | Get all [key, value] pairs |
| `getStats()` | O(n)* | Get cache statistics |
| `flush()` | O(1) | Force immediate persistence |

*O(n) due to expired entry cleanup

### Statistics Object

```typescript
interface CacheStats {
  size: number;              // Current number of items
  maxSize: number;           // Maximum capacity
  utilizationPercent: number; // Percentage full
  hitRate: number;           // Cache hit rate (%)
  missRate: number;          // Cache miss rate (%)
  totalHits: number;         // Total cache hits
  totalMisses: number;       // Total cache misses
}
```

## 🧪 Test Coverage

### Comprehensive Unit Tests

The test suite covers all requirements:

#### 1. LRU Eviction Tests
- ✅ Exceeding maxSize triggers LRU eviction
- ✅ LRU eviction respects access patterns
- ✅ Multiple consecutive evictions work correctly

#### 2. TTL Expiration Tests
- ✅ Items are null/undefined after TTL expires
- ✅ TTL checked on every get() operation
- ✅ Default TTL is used when not specified

#### 3. Persistence Tests
- ✅ Data is successfully restored from localStorage
- ✅ Expired items not restored from localStorage
- ✅ Debounced persistence avoids performance hits

#### 4. Additional Tests
- ✅ Statistics tracking (hit/miss rates)
- ✅ Type safety with complex objects
- ✅ Error handling for invalid options
- ✅ Flush method for immediate persistence

### Test Results

```
📊 Test Results Summary
═══════════════════════════════════════════════════════════════════
✅ Tests Passed: 17
❌ Tests Failed: 0
📈 Success Rate: 100.0%
═══════════════════════════════════════════════════════════════════

🎉 All tests passed! SmartCache is production-ready.

✅ Verified:
   • Exceeding maxSize triggers LRU eviction
   • Items are null/undefined after TTL expires
   • Data is successfully restored from localStorage
   • O(1) access time maintained
   • Debounced persistence avoids performance hits
```

## 💡 Usage Examples

### Example 1: User Session Cache

```typescript
interface UserSession {
  userId: string;
  token: string;
  expiresAt: number;
}

const sessionCache = new SmartCache<string, UserSession>({
  maxSize: 1000,
  defaultTTL: 30 * 60 * 1000, // 30 minutes
  storageKey: 'user-sessions'
});

// Store session
sessionCache.set('session_123', {
  userId: 'user_456',
  token: 'abc123',
  expiresAt: Date.now() + 1800000
}, 30 * 60 * 1000);

// Retrieve session
const session = sessionCache.get('session_123');
```

### Example 2: API Response Cache

```typescript
interface ApiResponse<T> {
  data: T;
  timestamp: number;
  etag: string;
}

const apiCache = new SmartCache<string, ApiResponse<any>>({
  maxSize: 200,
  defaultTTL: 5 * 60 * 1000, // 5 minutes
  debounceDelay: 500 // Higher delay for API cache
});

async function fetchWithCache(url: string) {
  const cached = apiCache.get(url);
  if (cached) {
    console.log('Cache hit!');
    return cached.data;
  }

  const response = await fetch(url);
  const data = await response.json();
  
  apiCache.set(url, {
    data,
    timestamp: Date.now(),
    etag: response.headers.get('etag') || ''
  });

  return data;
}
```

### Example 3: Computed Value Cache

```typescript
const computeCache = new SmartCache<string, number>({
  maxSize: 50,
  defaultTTL: 10 * 60 * 1000, // 10 minutes
  enablePersistence: false // Don't persist computed values
});

function expensiveComputation(input: string): number {
  const cached = computeCache.get(input);
  if (cached !== undefined) {
    return cached;
  }

  // Perform expensive computation
  const result = /* ... */;
  
  computeCache.set(input, result);
  return result;
}
```

## 📊 Performance Characteristics

### Time Complexity

| Operation | Average Case | Worst Case | Notes |
|-----------|-------------|------------|-------|
| `set()` | O(1) | O(1) | Constant time insertion |
| `get()` | O(1) | O(1) | Constant time retrieval |
| `delete()` | O(1) | O(1) | Constant time deletion |
| `has()` | O(1) | O(1) | Constant time check |
| `evictLRU()` | O(1) | O(n) | Usually O(1), O(n) if cleanup needed |
| `cleanupExpired()` | O(n) | O(n) | Iterates all entries |

### Space Complexity

- **Memory**: O(n) where n is the number of cached items
- **localStorage**: Limited by browser (typically 5-10MB)

### Debouncing Benefits

Without debouncing:
```
100 rapid writes = 100 localStorage operations
```

With debouncing (300ms):
```
100 rapid writes = 1 localStorage operation
```

**Performance Improvement**: ~99% reduction in localStorage writes

## 🚨 Important Notes

### localStorage Limitations

- **Size Limit**: Most browsers limit localStorage to 5-10MB
- **Synchronous**: localStorage operations block the main thread
- **Per-Origin**: Each domain has its own localStorage
- **Browser Only**: Requires browser environment

### Best Practices

1. **Choose Appropriate TTL**
   - Short TTL (seconds) for frequently changing data
   - Long TTL (hours) for rarely changing data

2. **Size Cache Appropriately**
   - Consider memory constraints
   - Monitor utilization with `getStats()`

3. **Use Flush Before Unload**
   ```typescript
   window.addEventListener('beforeunload', () => {
     cache.flush(); // Ensure data is saved
   });
   ```

4. **Monitor Statistics**
   ```typescript
   const stats = cache.getStats();
   if (stats.hitRate < 50) {
     console.warn('Low cache hit rate - consider increasing maxSize or TTL');
   }
   ```

## 📁 Files

- **`SmartCache.ts`** - Main implementation with full documentation
- **`SmartCache.test.ts`** - Comprehensive unit tests (17 tests)
- **`test.html`** - Interactive browser test page
- **`README.md`** - This documentation

## 🎓 Learning Outcomes

This implementation demonstrates:
- Advanced TypeScript patterns (generics, interfaces)
- Data structure optimization (Map for LRU)
- Performance optimization (debouncing)
- Browser API integration (localStorage)
- Comprehensive testing strategies
- Production-ready error handling

## 📝 License

This is a demonstration project for CS7180 - Prompt Engineering.

---

**Created for CS7180 - Challenge 3 V3**  
*High-Performance Caching Utility for Mission-Critical Applications*

## 🚀 Quick Start

```typescript
// 1. Import
import SmartCache from './SmartCache';

// 2. Initialize
const cache = new SmartCache({ maxSize: 100, defaultTTL: 3600 });

// 3. Use
cache.set('user_1', data, 500);
const user = cache.get('user_1');

// 4. Monitor
const stats = cache.getStats();
console.log(`Hit rate: ${stats.hitRate}%`);
```

**Ready for production use! 🎉**
