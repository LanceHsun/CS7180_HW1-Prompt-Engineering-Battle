
interface CacheEntry<V> {
    value: V;
    expiry: number;
}

export class PersistentLRUCache<K, V> {
    private cache: Map<K, CacheEntry<V>>;
    private capacity: number;
    private ttl: number;
    private storageKey: string;

    constructor(capacity: number, ttl: number, storageKey: string) {
        this.capacity = capacity;
        this.ttl = ttl;
        this.storageKey = storageKey;
        this.cache = new Map<K, CacheEntry<V>>();
        this.load();
    }

    get(key: K): V | null {
        if (!this.cache.has(key)) {
            return null;
        }

        const entry = this.cache.get(key)!;
        const now = Date.now();

        if (now > entry.expiry) {
            this.cache.delete(key);
            this.persist();
            return null;
        }

        // LRU: delete and re-insert to mark as recently used
        this.cache.delete(key);
        this.cache.set(key, entry);
        // Optimization: persist on get might be too expensive, 
        // but strictly needed for LRU order persistence.
        // We'll skip persist on get for performance unless strictly required, 
        // but the requirement says "persist the data". 
        // Let's persist significantly changed state. 
        // For LRU order, if we reload, order matters.
        this.persist();

        return entry.value;
    }

    set(key: K, value: V): void {
        if (this.cache.has(key)) {
            this.cache.delete(key);
        } else if (this.cache.size >= this.capacity) {
            // Map keys are iterated in insertion order.
            // The first key is the oldest (least recently used).
            const oldestKey = this.cache.keys().next().value;
            if (oldestKey !== undefined) {
                this.cache.delete(oldestKey);
            }
        }

        const expiry = Date.now() + this.ttl;
        this.cache.set(key, { value, expiry });
        this.persist();
    }

    private persist(): void {
        if (typeof localStorage === 'undefined') return;

        try {
            const serialized = JSON.stringify(Array.from(this.cache.entries()));
            localStorage.setItem(this.storageKey, serialized);
        } catch (error) {
            console.warn('Failed to save cache to localStorage:', error);
        }
    }

    private load(): void {
        if (typeof localStorage === 'undefined') return;

        try {
            const serialized = localStorage.getItem(this.storageKey);
            if (serialized) {
                const entries: [K, CacheEntry<V>][] = JSON.parse(serialized);
                const now = Date.now();

                this.cache.clear();
                entries.forEach(([key, entry]) => {
                    if (entry.expiry > now) {
                        this.cache.set(key, entry);
                    }
                });
            }
        } catch (error) {
            console.warn('Failed to load cache from localStorage:', error);
        }
    }

    clear(): void {
        this.cache.clear();
        if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(this.storageKey);
        }
    }
}
