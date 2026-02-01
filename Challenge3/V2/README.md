# PersistentLRUCache - Robust API Response Caching Layer

A production-ready TypeScript implementation of an LRU (Least Recently Used) cache with TTL (Time-to-Live) support and localStorage persistence, specifically designed for caching API responses in frontend applications.

## 🎯 Overview

`PersistentLRUCache` is a generic, type-safe caching solution that helps reduce network traffic by intelligently caching API responses with automatic expiration and eviction policies.

## ✨ Features

### Core Requirements ✅
- ✅ **TTL (Time-to-Live)**: Every entry has an expiration time; expired items are automatically removed
- ✅ **LRU Eviction**: When cache exceeds `maxSize`, least recently accessed items are removed
- ✅ **Persistence**: Cache state is saved to localStorage and restored on initialization
- ✅ **Generic Types**: Works with any data type using TypeScript generics

### Additional Features
- 🚀 **O(1) Performance**: All operations (get, set, delete) are constant time
- 🧹 **Automatic Cleanup**: Expired entries don't count toward cache size
- 📊 **Statistics API**: Monitor cache utilization and performance
- 🔒 **Type Safety**: Full TypeScript support with comprehensive interfaces
- 💾 **Graceful Degradation**: Continues working even if localStorage fails

## 🏗️ LRU Implementation Strategy

This implementation uses JavaScript's native **Map** data structure for LRU tracking:

### How It Works

1. **Insertion Order**: Maps maintain insertion order in JavaScript
2. **LRU Tracking**: On every `get()`, we delete and re-insert the entry, moving it to the end
3. **Eviction**: The first entry in the Map is always the least recently used
4. **Performance**: All operations are O(1) average case

### Why Map Instead of Doubly-Linked List?

- ✅ Simpler implementation
- ✅ Same O(1) performance characteristics
- ✅ Leverages built-in JavaScript optimizations
- ✅ More maintainable code
- ✅ Native insertion-order guarantee (ES6+)

## 🚀 Quick Start

### Installation

Simply import the class into your TypeScript project:

```typescript
import PersistentLRUCache from './PersistentLRUCache';
```

### Basic Usage

```typescript
// Create a cache for user data
interface User {
  id: number;
  name: string;
  email: string;
}

const userCache = new PersistentLRUCache<User>({
  maxSize: 100,                    // Store up to 100 users
  defaultTTL: 5 * 60 * 1000,      // 5 minutes default
  storageKey: 'user-cache',        // localStorage key
  enablePersistence: true          // Enable localStorage
});

// Set a value (uses default TTL)
userCache.set('user:123', {
  id: 123,
  name: 'John Doe',
  email: 'john@example.com'
});

// Set with custom TTL (10 seconds)
userCache.set('user:456', userData, 10000);

// Get a value
const user = userCache.get('user:123');

// Check if exists
if (userCache.has('user:123')) {
  console.log('User is cached');
}

// Delete a key
userCache.delete('user:123');

// Clear all
userCache.clear();
```

## 📖 API Reference

### Constructor

```typescript
new PersistentLRUCache<T>(options: CacheOptions)
```

**Options:**
- `maxSize: number` - Maximum number of items (required)
- `defaultTTL?: number` - Default TTL in milliseconds (default: 5 minutes)
- `storageKey?: string` - localStorage key (default: 'persistent-lru-cache')
- `enablePersistence?: boolean` - Enable localStorage (default: true)

### Methods

| Method | Description | Returns |
|--------|-------------|---------|
| `set(key, value, ttl?)` | Add or update an item | `void` |
| `get(key)` | Retrieve an item (updates LRU order) | `T \| undefined` |
| `has(key)` | Check if key exists and is valid | `boolean` |
| `delete(key)` | Remove a specific item | `boolean` |
| `clear()` | Remove all items | `void` |
| `size()` | Get current number of items | `number` |
| `keys()` | Get all keys | `string[]` |
| `values()` | Get all values | `T[]` |
| `entries()` | Get all [key, value] pairs | `[string, T][]` |
| `getStats()` | Get cache statistics | `CacheStats` |

### Statistics Object

```typescript
interface CacheStats {
  size: number;              // Current number of items
  maxSize: number;           // Maximum capacity
  utilizationPercent: number; // Percentage full
  oldestEntry: number | null; // Timestamp of oldest access
  newestEntry: number | null; // Timestamp of newest access
}
```

## 💡 Real-World Examples

### Example 1: API Response Caching

```typescript
interface ApiResponse<T> {
  data: T;
  timestamp: number;
  status: number;
}

class UserApiClient {
  private cache = new PersistentLRUCache<ApiResponse<User>>({
    maxSize: 100,
    defaultTTL: 5 * 60 * 1000,
    storageKey: 'user-api-cache'
  });

  async getUser(userId: number): Promise<User> {
    const cacheKey = `user:${userId}`;
    
    // Try cache first
    const cached = this.cache.get(cacheKey);
    if (cached) {
      console.log('✅ Cache HIT');
      return cached.data;
    }

    // Cache miss - fetch from API
    console.log('❌ Cache MISS - fetching from API');
    const response = await fetch(`/api/users/${userId}`);
    const data = await response.json();

    // Store in cache
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now(),
      status: response.status
    });

    return data;
  }

  async updateUser(userId: number, updates: Partial<User>): Promise<User> {
    const response = await fetch(`/api/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });

    // Invalidate cache after update
    this.cache.delete(`user:${userId}`);

    return response.json();
  }
}
```

### Example 2: Search Results Caching

```typescript
class SearchApiClient {
  private cache = new PersistentLRUCache<SearchResponse>({
    maxSize: 200,
    defaultTTL: 10 * 60 * 1000, // 10 minutes
    storageKey: 'search-cache'
  });

  async search(query: string): Promise<SearchResponse> {
    const cacheKey = `search:${query}`;
    
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const response = await fetch(`/api/search?q=${query}`);
    const data = await response.json();

    this.cache.set(cacheKey, data);
    return data;
  }

  getRecentSearches(limit = 10): string[] {
    return this.cache.keys()
      .filter(key => key.startsWith('search:'))
      .map(key => key.replace('search:', ''))
      .slice(0, limit);
  }
}
```

### Example 3: Stale-While-Revalidate Pattern

```typescript
class SmartApiClient {
  private cache = new PersistentLRUCache<any>({
    maxSize: 100,
    defaultTTL: 5 * 60 * 1000
  });

  async getWithRevalidate<T>(url: string, key: string): Promise<T> {
    const cached = this.cache.get(key);
    
    if (cached) {
      // Return cached data immediately
      this.revalidateInBackground(url, key);
      return cached;
    }

    // No cache - fetch synchronously
    return this.fetchAndCache(url, key);
  }

  private async revalidateInBackground(url: string, key: string) {
    try {
      await this.fetchAndCache(url, key);
    } catch (error) {
      console.error('Background revalidation failed:', error);
    }
  }

  private async fetchAndCache<T>(url: string, key: string): Promise<T> {
    const response = await fetch(url);
    const data = await response.json();
    this.cache.set(key, data);
    return data;
  }
}
```

## 📁 Files in This Directory

- **`PersistentLRUCache.ts`** - Main cache implementation
- **`PersistentLRUCache.test.ts`** - Comprehensive test suite (15 tests)
- **`api-caching-examples.ts`** - Real-world API caching patterns
- **`README.md`** - This documentation

## 🧪 Testing

The test suite includes 15 comprehensive tests covering:

1. ✅ Basic set and get operations
2. ✅ LRU eviction at capacity
3. ✅ LRU with access patterns
4. ✅ TTL expiration
5. ✅ has() method
6. ✅ delete() method
7. ✅ clear() method
8. ✅ keys(), values(), entries()
9. ✅ localStorage persistence
10. ✅ Type safety with complex objects
11. ✅ getStats() method
12. ✅ Expired entries cleanup
13. ✅ API response caching use case
14. ✅ Default TTL usage
15. ✅ Updating existing keys

Run tests by opening `PersistentLRUCache.test.ts` in a browser environment with localStorage support.

## 🎯 Use Cases

### Perfect For:
- ✅ Caching API responses
- ✅ Reducing network traffic
- ✅ Improving app performance
- ✅ Offline-first applications
- ✅ Search result caching
- ✅ User data caching
- ✅ Configuration caching

### Not Ideal For:
- ❌ Server-side caching (requires localStorage)
- ❌ Very large datasets (localStorage has 5-10MB limit)
- ❌ Shared state across tabs (each tab has its own cache)

## ⚡ Performance

| Operation | Time Complexity | Notes |
|-----------|----------------|-------|
| `set()` | O(1) | Constant time insertion |
| `get()` | O(1) | Constant time retrieval |
| `delete()` | O(1) | Constant time deletion |
| `has()` | O(1) | Constant time check |
| `evictLRU()` | O(1) | Removes first Map entry |
| `cleanupExpired()` | O(n) | Iterates all entries |

## 🔧 Configuration Best Practices

### Choose the Right TTL

```typescript
// Frequently changing data (2 minutes)
const postCache = new PersistentLRUCache({
  maxSize: 200,
  defaultTTL: 2 * 60 * 1000
});

// Moderately changing data (5 minutes)
const userCache = new PersistentLRUCache({
  maxSize: 100,
  defaultTTL: 5 * 60 * 1000
});

// Rarely changing data (1 hour)
const configCache = new PersistentLRUCache({
  maxSize: 20,
  defaultTTL: 60 * 60 * 1000
});
```

### Choose the Right Size

```typescript
// Small cache for config/settings
maxSize: 20

// Medium cache for user data
maxSize: 100

// Large cache for search results
maxSize: 200-500
```

## 🚨 Important Notes

### localStorage Limitations

- **Size Limit**: Most browsers limit localStorage to 5-10MB
- **Synchronous**: localStorage operations block the main thread
- **Per-Origin**: Each domain has its own localStorage
- **Browser Only**: Requires browser environment

### Cache Invalidation

Always invalidate cache when data changes:

```typescript
// After creating/updating/deleting
await api.updateUser(123, updates);
cache.delete('user:123'); // Invalidate

// Or clear related caches
cache.clear();
```

## 🎓 Learning Resources

This implementation demonstrates:
- Advanced TypeScript patterns (generics, interfaces)
- Data structure usage (Map for LRU)
- Browser API integration (localStorage)
- Cache invalidation strategies
- Performance optimization techniques

## 📝 License

This is a demonstration project for CS7180 - Prompt Engineering.

---

**Created for CS7180 - Challenge 3 V2**  
*Demonstrating production-ready caching patterns for frontend applications*
