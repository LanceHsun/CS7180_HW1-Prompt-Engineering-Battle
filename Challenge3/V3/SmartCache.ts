/**
 * SmartCache - High-Performance Caching Utility for Mission-Critical Applications
 * 
 * Features:
 * - O(1) access time using Map for LRU logic
 * - TTL (Time-to-Live) with automatic expiration
 * - LRU (Least Recently Used) eviction policy
 * - Debounced localStorage persistence for optimal performance
 * - Generic types for type safety
 * 
 * @template K - Key type
 * @template V - Value type
 */

/**
 * CacheEntry interface representing a single cache item
 * @template V - The type of the cached value
 */
interface CacheEntry<V> {
    value: V;
    expiry: number;        // Timestamp when entry expires (ms since epoch)
    lastAccessed: number;  // Timestamp of last access for LRU tracking
}

/**
 * Configuration options for SmartCache
 */
interface SmartCacheOptions {
    maxSize: number;           // Maximum number of items in cache
    defaultTTL?: number;       // Default TTL in milliseconds (default: 3600ms = 1 hour)
    storageKey?: string;       // localStorage key for persistence
    enablePersistence?: boolean; // Enable/disable localStorage persistence
    debounceDelay?: number;    // Debounce delay for localStorage writes (default: 300ms)
}

/**
 * Cache statistics interface
 */
interface CacheStats {
    size: number;
    maxSize: number;
    utilizationPercent: number;
    hitRate: number;
    missRate: number;
    totalHits: number;
    totalMisses: number;
}

/**
 * SmartCache - A high-performance caching utility with TTL, LRU, and persistence
 * 
 * @example
 * ```typescript
 * const cache = new SmartCache<string, User>({ 
 *   maxSize: 100, 
 *   defaultTTL: 3600 
 * });
 * 
 * cache.set('user_1', userData, 500); // TTL of 500ms
 * const user = cache.get('user_1');
 * ```
 */
export default class SmartCache<K = string, V = any> {
    private cache: Map<K, CacheEntry<V>>;
    private readonly maxSize: number;
    private readonly defaultTTL: number;
    private readonly storageKey: string;
    private readonly enablePersistence: boolean;
    private readonly debounceDelay: number;

    // Debouncing
    private saveTimeout: NodeJS.Timeout | number | null = null;

    // Statistics tracking
    private totalHits: number = 0;
    private totalMisses: number = 0;

    /**
     * Create a new SmartCache instance
     * 
     * @param options - Configuration options
     */
    constructor(options: SmartCacheOptions) {
        // Validate required options
        if (!options.maxSize || options.maxSize <= 0) {
            throw new Error('maxSize must be a positive number');
        }

        this.maxSize = options.maxSize;
        this.defaultTTL = options.defaultTTL ?? 3600; // Default: 1 hour
        this.storageKey = options.storageKey ?? 'smart-cache';
        this.enablePersistence = options.enablePersistence ?? true;
        this.debounceDelay = options.debounceDelay ?? 300; // Default: 300ms
        this.cache = new Map();

        // Load persisted data on initialization
        if (this.enablePersistence) {
            this.loadFromStorage();
        }
    }

    /**
     * Set a value in the cache with optional TTL
     * 
     * Time Complexity: O(1)
     * 
     * @param key - Cache key
     * @param value - Value to cache
     * @param ttl - Time-to-live in milliseconds (optional)
     */
    set(key: K, value: V, ttl?: number): void {
        const now = Date.now();
        const timeToLive = ttl ?? this.defaultTTL;

        // Remove existing entry if present (to update LRU position)
        if (this.cache.has(key)) {
            this.cache.delete(key);
        }

        // Check if cache is at capacity - trigger LRU eviction
        if (this.cache.size >= this.maxSize) {
            this.evictLRU();
        }

        // Create and add new entry
        const entry: CacheEntry<V> = {
            value,
            expiry: now + timeToLive,
            lastAccessed: now
        };

        this.cache.set(key, entry);

        // Debounced persistence
        if (this.enablePersistence) {
            this.debouncedSave();
        }
    }

    /**
     * Get a value from the cache
     * 
     * Time Complexity: O(1)
     * 
     * Returns null/undefined if:
     * - Key doesn't exist
     * - Entry has expired (TTL check on every get)
     * 
     * @param key - Cache key
     * @returns The cached value or undefined if not found/expired
     */
    get(key: K): V | undefined {
        const entry = this.cache.get(key);

        if (!entry) {
            this.totalMisses++;
            return undefined;
        }

        const now = Date.now();

        // TTL Logic: Check for expiration during every get() operation
        if (now > entry.expiry) {
            this.cache.delete(key);
            this.totalMisses++;

            if (this.enablePersistence) {
                this.debouncedSave();
            }

            return undefined;
        }

        // Update LRU tracking - move to end (most recently used)
        entry.lastAccessed = now;
        this.cache.delete(key);
        this.cache.set(key, entry);

        this.totalHits++;

        if (this.enablePersistence) {
            this.debouncedSave();
        }

        return entry.value;
    }

    /**
     * Check if a key exists in the cache and is not expired
     * 
     * Time Complexity: O(1)
     * 
     * @param key - Cache key
     * @returns true if key exists and is valid
     */
    has(key: K): boolean {
        const entry = this.cache.get(key);

        if (!entry) {
            return false;
        }

        const now = Date.now();
        if (now > entry.expiry) {
            this.cache.delete(key);
            if (this.enablePersistence) {
                this.debouncedSave();
            }
            return false;
        }

        return true;
    }

    /**
     * Delete a specific key from the cache
     * 
     * Time Complexity: O(1)
     * 
     * @param key - Cache key to delete
     * @returns true if the key was deleted, false if it didn't exist
     */
    delete(key: K): boolean {
        const result = this.cache.delete(key);

        if (result && this.enablePersistence) {
            this.debouncedSave();
        }

        return result;
    }

    /**
     * Clear all entries from the cache
     */
    clear(): void {
        this.cache.clear();
        this.totalHits = 0;
        this.totalMisses = 0;

        if (this.enablePersistence) {
            this.saveToStorageNow();
        }
    }

    /**
     * Get the current size of the cache (excluding expired entries)
     * 
     * @returns Number of valid entries in the cache
     */
    size(): number {
        this.cleanupExpired();
        return this.cache.size;
    }

    /**
     * Get all keys in the cache (excluding expired entries)
     * 
     * @returns Array of cache keys
     */
    keys(): K[] {
        this.cleanupExpired();
        return Array.from(this.cache.keys());
    }

    /**
     * Get all values in the cache (excluding expired entries)
     * 
     * @returns Array of cache values
     */
    values(): V[] {
        this.cleanupExpired();
        return Array.from(this.cache.values()).map(entry => entry.value);
    }

    /**
     * Get all entries in the cache as [key, value] pairs (excluding expired entries)
     * 
     * @returns Array of [key, value] tuples
     */
    entries(): [K, V][] {
        this.cleanupExpired();
        return Array.from(this.cache.entries()).map(([key, entry]) => [key, entry.value]);
    }

    /**
     * Get cache statistics including hit/miss rates
     * 
     * @returns Object containing cache statistics
     */
    getStats(): CacheStats {
        this.cleanupExpired();

        const total = this.totalHits + this.totalMisses;
        const hitRate = total > 0 ? (this.totalHits / total) * 100 : 0;
        const missRate = total > 0 ? (this.totalMisses / total) * 100 : 0;

        return {
            size: this.cache.size,
            maxSize: this.maxSize,
            utilizationPercent: (this.cache.size / this.maxSize) * 100,
            hitRate,
            missRate,
            totalHits: this.totalHits,
            totalMisses: this.totalMisses
        };
    }

    /**
     * Evict the least recently used entry
     * 
     * Efficiency: O(1) - removes the first entry in the Map
     * The Map maintains insertion order, so the first entry is the LRU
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
     * @private
     */
    private cleanupExpired(): void {
        const now = Date.now();
        const keysToDelete: K[] = [];

        for (const [key, entry] of this.cache.entries()) {
            if (now > entry.expiry) {
                keysToDelete.push(key);
            }
        }

        for (const key of keysToDelete) {
            this.cache.delete(key);
        }

        if (keysToDelete.length > 0 && this.enablePersistence) {
            this.debouncedSave();
        }
    }

    /**
     * Debounced save to localStorage
     * 
     * Uses debouncing to avoid performance hits from frequent writes.
     * Multiple rapid calls will be batched into a single write.
     * 
     * @private
     */
    private debouncedSave(): void {
        // Clear existing timeout
        if (this.saveTimeout !== null) {
            clearTimeout(this.saveTimeout as number);
        }

        // Set new timeout
        this.saveTimeout = setTimeout(() => {
            this.saveToStorageNow();
            this.saveTimeout = null;
        }, this.debounceDelay);
    }

    /**
     * Immediately save the cache to localStorage
     * 
     * @private
     */
    private saveToStorageNow(): void {
        try {
            const data = Array.from(this.cache.entries()).map(([key, entry]) => ({
                key: this.serializeKey(key),
                entry
            }));

            const payload = {
                data,
                stats: {
                    totalHits: this.totalHits,
                    totalMisses: this.totalMisses
                }
            };

            localStorage.setItem(this.storageKey, JSON.stringify(payload));
        } catch (error) {
            console.error('Failed to save cache to localStorage:', error);
            // Continue execution even if persistence fails
        }
    }

    /**
     * Load the cache from localStorage
     * 
     * Data is successfully restored from localStorage on initialization.
     * Expired entries are automatically filtered out during load.
     * 
     * @private
     */
    private loadFromStorage(): void {
        try {
            const stored = localStorage.getItem(this.storageKey);

            if (!stored) {
                return;
            }

            const payload = JSON.parse(stored);
            const now = Date.now();

            // Restore cache entries (only non-expired ones)
            if (payload.data && Array.isArray(payload.data)) {
                for (const item of payload.data) {
                    const key = this.deserializeKey(item.key);
                    const entry = item.entry as CacheEntry<V>;

                    if (now <= entry.expiry) {
                        this.cache.set(key, entry);
                    }
                }
            }

            // Restore statistics
            if (payload.stats) {
                this.totalHits = payload.stats.totalHits || 0;
                this.totalMisses = payload.stats.totalMisses || 0;
            }

            // If we filtered out expired entries, save the cleaned cache
            if (payload.data && this.cache.size < payload.data.length) {
                this.saveToStorageNow();
            }
        } catch (error) {
            console.error('Failed to load cache from localStorage:', error);
            // Start with empty cache if load fails
        }
    }

    /**
     * Serialize key for storage (handles non-string keys)
     * 
     * @private
     */
    private serializeKey(key: K): string {
        if (typeof key === 'string') {
            return key;
        }
        return JSON.stringify(key);
    }

    /**
     * Deserialize key from storage
     * 
     * @private
     */
    private deserializeKey(serialized: string): K {
        try {
            return JSON.parse(serialized) as K;
        } catch {
            return serialized as K;
        }
    }

    /**
     * Force immediate persistence (useful before page unload)
     */
    flush(): void {
        if (this.saveTimeout !== null) {
            clearTimeout(this.saveTimeout as number);
            this.saveTimeout = null;
        }
        this.saveToStorageNow();
    }
}
