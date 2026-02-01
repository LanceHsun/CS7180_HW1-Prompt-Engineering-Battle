/**
 * PersistentLRUCache - A robust caching layer with LRU eviction and localStorage persistence
 * 
 * ## LRU Implementation Strategy
 * 
 * This implementation uses JavaScript's native **Map** data structure for LRU tracking.
 * Maps maintain insertion order, which we leverage for LRU behavior:
 * 
 * 1. **Insertion Order**: When items are added to a Map, they're appended to the end
 * 2. **LRU Tracking**: On every `get()`, we delete and re-insert the entry, moving it to the end
 * 3. **Eviction**: The first entry in the Map is always the least recently used
 * 4. **Performance**: All operations (get, set, delete) are O(1) average case
 * 
 * This approach is simpler than a doubly-linked list while maintaining the same
 * performance characteristics, and it leverages built-in JavaScript optimizations.
 * 
 * ## Features
 * - Generic types for storing any data type
 * - TTL (Time-to-Live) for automatic expiration
 * - LRU eviction when cache exceeds maxSize
 * - localStorage persistence across page refreshes
 * - Automatic cleanup of expired entries
 * 
 * @template T - The type of values stored in the cache
 */

interface CacheEntry<T> {
    value: T;
    expiry: number;        // Timestamp when entry expires
    lastAccessed: number;  // Timestamp of last access (for LRU tracking)
}

interface CacheOptions {
    maxSize: number;           // Maximum number of items in cache
    defaultTTL?: number;       // Default TTL in milliseconds
    storageKey?: string;       // Key for localStorage
    enablePersistence?: boolean; // Enable/disable localStorage
}

interface CacheStats {
    size: number;
    maxSize: number;
    utilizationPercent: number;
    oldestEntry: number | null;
    newestEntry: number | null;
}

export default class PersistentLRUCache<T = any> {
    private cache: Map<string, CacheEntry<T>>;
    private readonly maxSize: number;
    private readonly defaultTTL: number;
    private readonly storageKey: string;
    private readonly enablePersistence: boolean;

    /**
     * Create a new PersistentLRUCache
     * 
     * @param options - Configuration options
     * @param options.maxSize - Maximum number of items (required)
     * @param options.defaultTTL - Default TTL in milliseconds (default: 5 minutes)
     * @param options.storageKey - localStorage key (default: 'persistent-lru-cache')
     * @param options.enablePersistence - Enable localStorage (default: true)
     * 
     * @example
     * ```typescript
     * const cache = new PersistentLRUCache<User>({
     *   maxSize: 100,
     *   defaultTTL: 5 * 60 * 1000, // 5 minutes
     *   storageKey: 'user-cache'
     * });
     * ```
     */
    constructor(options: CacheOptions) {
        this.maxSize = options.maxSize;
        this.defaultTTL = options.defaultTTL ?? 5 * 60 * 1000; // Default: 5 minutes
        this.storageKey = options.storageKey ?? 'persistent-lru-cache';
        this.enablePersistence = options.enablePersistence ?? true;
        this.cache = new Map();

        // Load persisted data on initialization
        if (this.enablePersistence) {
            this.loadFromStorage();
        }
    }

    /**
     * Set a value in the cache with optional TTL
     * 
     * If the cache is at capacity, the least recently used item will be evicted.
     * Expired entries are cleaned up first before evicting LRU items.
     * 
     * @param key - Cache key
     * @param value - Value to cache
     * @param ttl - Time-to-live in milliseconds (optional, uses defaultTTL if not provided)
     * 
     * @example
     * ```typescript
     * cache.set('user:123', userData);
     * cache.set('session:abc', sessionData, 10000); // 10 second TTL
     * ```
     */
    set(key: string, value: T, ttl?: number): void {
        const now = Date.now();
        const timeToLive = ttl ?? this.defaultTTL;

        // Remove existing entry if present (to update position in Map)
        if (this.cache.has(key)) {
            this.cache.delete(key);
        }

        // Check if cache is at capacity
        if (this.cache.size >= this.maxSize) {
            this.evictLRU();
        }

        // Create and add new entry
        const entry: CacheEntry<T> = {
            value,
            expiry: now + timeToLive,
            lastAccessed: now
        };

        this.cache.set(key, entry);

        // Persist to localStorage
        if (this.enablePersistence) {
            this.saveToStorage();
        }
    }

    /**
     * Get a value from the cache
     * 
     * Returns undefined if:
     * - Key doesn't exist
     * - Entry has expired (expired entry is automatically deleted)
     * 
     * On successful retrieval, the entry is marked as most recently used.
     * 
     * @param key - Cache key
     * @returns The cached value or undefined if not found/expired
     * 
     * @example
     * ```typescript
     * const user = cache.get('user:123');
     * if (user) {
     *   console.log('Cache hit!', user);
     * } else {
     *   console.log('Cache miss - fetch from API');
     * }
     * ```
     */
    get(key: string): T | undefined {
        const entry = this.cache.get(key);

        if (!entry) {
            return undefined;
        }

        const now = Date.now();

        // Check if entry has expired
        if (now > entry.expiry) {
            this.cache.delete(key);
            if (this.enablePersistence) {
                this.saveToStorage();
            }
            return undefined;
        }

        // Update last accessed time and move to end (most recently used)
        entry.lastAccessed = now;
        this.cache.delete(key);
        this.cache.set(key, entry);

        if (this.enablePersistence) {
            this.saveToStorage();
        }

        return entry.value;
    }

    /**
     * Check if a key exists in the cache and is not expired
     * 
     * @param key - Cache key
     * @returns true if key exists and is valid, false otherwise
     * 
     * @example
     * ```typescript
     * if (cache.has('user:123')) {
     *   console.log('User is cached');
     * }
     * ```
     */
    has(key: string): boolean {
        const entry = this.cache.get(key);

        if (!entry) {
            return false;
        }

        const now = Date.now();
        if (now > entry.expiry) {
            this.cache.delete(key);
            if (this.enablePersistence) {
                this.saveToStorage();
            }
            return false;
        }

        return true;
    }

    /**
     * Delete a specific key from the cache
     * 
     * @param key - Cache key to delete
     * @returns true if the key was deleted, false if it didn't exist
     * 
     * @example
     * ```typescript
     * cache.delete('user:123');
     * ```
     */
    delete(key: string): boolean {
        const result = this.cache.delete(key);

        if (result && this.enablePersistence) {
            this.saveToStorage();
        }

        return result;
    }

    /**
     * Clear all entries from the cache
     * 
     * @example
     * ```typescript
     * cache.clear(); // Remove all cached items
     * ```
     */
    clear(): void {
        this.cache.clear();

        if (this.enablePersistence) {
            this.saveToStorage();
        }
    }

    /**
     * Get the current size of the cache (excluding expired entries)
     * 
     * @returns Number of valid entries in the cache
     * 
     * @example
     * ```typescript
     * console.log(`Cache has ${cache.size()} items`);
     * ```
     */
    size(): number {
        this.cleanupExpired();
        return this.cache.size;
    }

    /**
     * Get all keys in the cache (excluding expired entries)
     * 
     * @returns Array of cache keys
     * 
     * @example
     * ```typescript
     * const keys = cache.keys();
     * console.log('Cached keys:', keys);
     * ```
     */
    keys(): string[] {
        this.cleanupExpired();
        return Array.from(this.cache.keys());
    }

    /**
     * Get all values in the cache (excluding expired entries)
     * 
     * @returns Array of cache values
     * 
     * @example
     * ```typescript
     * const allUsers = cache.values();
     * ```
     */
    values(): T[] {
        this.cleanupExpired();
        return Array.from(this.cache.values()).map(entry => entry.value);
    }

    /**
     * Get all entries in the cache as [key, value] pairs (excluding expired entries)
     * 
     * @returns Array of [key, value] tuples
     * 
     * @example
     * ```typescript
     * for (const [key, value] of cache.entries()) {
     *   console.log(`${key}: ${value}`);
     * }
     * ```
     */
    entries(): [string, T][] {
        this.cleanupExpired();
        return Array.from(this.cache.entries()).map(([key, entry]) => [key, entry.value]);
    }

    /**
     * Get cache statistics
     * 
     * @returns Object containing cache statistics
     * 
     * @example
     * ```typescript
     * const stats = cache.getStats();
     * console.log(`Cache: ${stats.size}/${stats.maxSize} (${stats.utilizationPercent}%)`);
     * ```
     */
    getStats(): CacheStats {
        this.cleanupExpired();

        let oldestAccess: number | null = null;
        let newestAccess: number | null = null;

        for (const entry of this.cache.values()) {
            if (oldestAccess === null || entry.lastAccessed < oldestAccess) {
                oldestAccess = entry.lastAccessed;
            }
            if (newestAccess === null || entry.lastAccessed > newestAccess) {
                newestAccess = entry.lastAccessed;
            }
        }

        return {
            size: this.cache.size,
            maxSize: this.maxSize,
            utilizationPercent: (this.cache.size / this.maxSize) * 100,
            oldestEntry: oldestAccess,
            newestEntry: newestAccess
        };
    }

    /**
     * Evict the least recently used entry
     * 
     * This method is called automatically when the cache reaches capacity.
     * It first attempts to remove expired entries, then removes the LRU item.
     * 
     * @private
     */
    private evictLRU(): void {
        // First, try to remove expired entries
        this.cleanupExpired();

        // If still at capacity, remove the first (oldest) entry
        if (this.cache.size >= this.maxSize) {
            const firstKey = this.cache.keys().next().value;
            if (firstKey !== undefined) {
                this.cache.delete(firstKey);
            }
        }
    }

    /**
     * Remove all expired entries from the cache
     * 
     * This method is called automatically during various operations
     * to ensure expired entries don't count toward cache size.
     * 
     * @private
     */
    private cleanupExpired(): void {
        const now = Date.now();
        const keysToDelete: string[] = [];

        for (const [key, entry] of this.cache.entries()) {
            if (now > entry.expiry) {
                keysToDelete.push(key);
            }
        }

        for (const key of keysToDelete) {
            this.cache.delete(key);
        }

        if (keysToDelete.length > 0 && this.enablePersistence) {
            this.saveToStorage();
        }
    }

    /**
     * Save the cache to localStorage
     * 
     * Serializes the entire cache state to JSON and stores it in localStorage.
     * Called automatically after modifications when persistence is enabled.
     * 
     * @private
     */
    private saveToStorage(): void {
        try {
            const data = Array.from(this.cache.entries());
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        } catch (error) {
            console.error('Failed to save cache to localStorage:', error);
            // Continue execution even if persistence fails
        }
    }

    /**
     * Load the cache from localStorage
     * 
     * Deserializes cache state from localStorage and restores valid entries.
     * Expired entries are automatically filtered out during load.
     * Called automatically during construction when persistence is enabled.
     * 
     * @private
     */
    private loadFromStorage(): void {
        try {
            const stored = localStorage.getItem(this.storageKey);

            if (!stored) {
                return;
            }

            const data: [string, CacheEntry<T>][] = JSON.parse(stored);
            const now = Date.now();

            // Only load non-expired entries
            for (const [key, entry] of data) {
                if (now <= entry.expiry) {
                    this.cache.set(key, entry);
                }
            }

            // If we filtered out expired entries, save the cleaned cache
            if (this.cache.size < data.length) {
                this.saveToStorage();
            }
        } catch (error) {
            console.error('Failed to load cache from localStorage:', error);
            // Start with empty cache if load fails
        }
    }
}
