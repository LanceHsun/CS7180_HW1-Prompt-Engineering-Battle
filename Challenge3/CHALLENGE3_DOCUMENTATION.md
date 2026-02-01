# Challenge 3: Caching Layer with TTL, LRU Eviction, and Persistence - Documentation

## Prompt Versions & Results

### Version 1 (V1)

#### Prompt
```
Create a TypeScript class for a caching layer. It should support Time-to-Live (TTL) for each entry and use a Least Recently Used (LRU) eviction policy when the cache reaches its maximum size. Also, implement a way to persist the data to localStorage so it survives page refreshes.
```

#### Files
- **PersistentLRUCache.ts** 
- **PersistentLRUCache.test.ts** 
#### Results
- **File**: `PersistentLRUCache.ts` (TypeScript)
- **Total Tests**: 4
- **Passed**: 4
- **Success Rate**: 100.00% 
#### What V1 got right:
- Successfully implemented TTL, LRU, and Persistence.
- Correctly used `Map` for O(1) LRU eviction.
- Used `<K, V>` generics, which is actually more flexible than V2's single `<T>`.
- Included a working test suite covering basic scenarios.
- Included try-catch blocks for localStorage operations.

---

### Version 2 (V2)

#### Prompt
```
Context: I am developing a frontend application that needs to cache API responses to reduce network traffic.

Task: Build a robust Caching Layer in TypeScript using an LRU (Least Recently Used) strategy based on code in   and generate code in new folder

Constraints:

TTL: Every entry must have an expiration time. Expired items should be ignored or deleted upon access.

LRU Eviction: When the cache exceeds a maxSize (configurable), it must remove the least recently accessed item.

Persistence: Implement a method to save the current cache state to localStorage and load it back on initialization.

Types: Use generic types so the cache can store any data type.

Format: Provide the code as a single TypeScript class named PersistentLRUCache. Include a brief explanation of how the LRU tracking is implemented (e.g., using a Map or Doubly Linked List).
```

#### Files
- **PersistentLRUCache.ts** 
- **PersistentLRUCache.test.ts** 
- **api-caching-examples.ts** 
- **test.html** 
- **README.md** 

#### Results
- **File**: `PersistentLRUCache.ts` (TypeScript)
- **Total Tests**: 42
- **Passed**: 42
- **Success Rate**: 100.00% 

#### What V2 got right:
- Includes `has`, `delete`, `keys`, `values`, `getStats`.
- Constructor uses a configuration object interface.
- Dedicated file for real-world patterns.
- Detailed README with usage instructions.


#### What made this prompt better than V1:
- This keyword likely led to the expanded API surface (`has`, `delete`, etc.).
- "Frontend application API responses" gave the AI a clear mental model, leading to better examples.
- Explicitly listing constraints formatted the requirements clearly.

---

### Version 3 (V3)

#### Prompt
```
You are a Senior Systems Engineer. We need a high-performance caching utility for a mission-critical web application.Task: generate code in V3 folder based on code in 
Challenge3
 Implement a SmartCache<K, V> class in TypeScript that combines TTL, LRU eviction, and persistence.Constraints:Max Size: The cache must have a configurable maxSize.Efficiency: Use a Map to maintain $O(1)$ access time for the LRU logic.TTL Logic: Check for expiration during every get() operation.Persistence: Automatically sync to localStorage whenever a set() or delete() occurs, but use debouncing to avoid performance hits.Examples:Initialization: const cache = new SmartCache({ maxSize: 100, defaultTTL: 3600 });Usage: cache.set('user_1', data, 500); // TTL of 500msFormat: > 1. Definition of the CacheEntry<V> interface.2. The SmartCache class implementation.3. Comprehensive unit tests covering:- Exceeding maxSize triggers LRU eviction.- Items are null/undefined after TTL expires.- Data is successfully restored from localStorage.
```

#### Files
- **SmartCache.ts**
- **SmartCache.test.ts** 
- **test.html** 
- **README.md** 

#### Results
- **File**: `SmartCache.ts` (TypeScript)
- **Total Tests**: 48
- **Passed**: 48
- **Success Rate**: 100.00% 

#### What's better in V3:
- Debouncing implemented (fixing V1/V2's main flaw).
- Restored `<K, V>` support that was lost in V2.
- Enhanced tracking with hit/miss rates.
- The prompt provided usage examples, ensuring the API matched expectations exactly.
- Most comprehensive test suite.

#### What made this prompt better than V2:
- "Senior Systems Engineer" + "mission-critical" moved the focus from just "working code" to "high-performance engineering".
- Explicitly asking for `Map` for O(1) and "debouncing" for persistence directly addressed the performance bottlenecks of previous versions.
- Providing initialization and usage examples (`const cache = new ...`) removed ambiguity about the API design, ensuring the AI built exactly what was needed (e.g., options object in constructor).
- Listing specific test cases (eviction, TTL, persistence) ensured a robust verification suite was generated automatically.

#### Overall Progression

| Feature | V1 (Basic) | V2 (Robust) | V3 (Engineered) |
|---------|------------|-------------|-----------------|
| **Generics** | `<K, V>` | `<T>` (String keys) | `<K, V>` |
| **Persistence** | Synchronous (On Get/Set)  | Synchronous (On Set/Del) | Debounced (Async)  |
| **API Surface** | Minimal (`get`/`set`) | Rich (`has`/`delete`...) | Rich + `flush()` |
| **Config** | Arguments | Options Object | Options Object |
| **Performance** | Poor (Write on Read) | Good | Excellent |
