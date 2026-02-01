/**
 * Practical Examples: Using PersistentLRUCache for API Response Caching
 * 
 * This file demonstrates real-world usage patterns for caching API responses
 * in a frontend application to reduce network traffic.
 */

import PersistentLRUCache from './PersistentLRUCache';

// ============================================================================
// Example 1: Basic API Response Caching
// ============================================================================

interface ApiResponse<T> {
    data: T;
    timestamp: number;
    status: number;
}

interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
}

class UserApiClient {
    private cache: PersistentLRUCache<ApiResponse<User>>;

    constructor() {
        this.cache = new PersistentLRUCache<ApiResponse<User>>({
            maxSize: 100,
            defaultTTL: 5 * 60 * 1000, // 5 minutes
            storageKey: 'user-api-cache',
            enablePersistence: true
        });
    }

    /**
     * Fetch user by ID with caching
     */
    async getUser(userId: number): Promise<User> {
        const cacheKey = `user:${userId}`;

        // Try cache first
        const cached = this.cache.get(cacheKey);
        if (cached) {
            console.log(`✅ Cache HIT for user ${userId}`);
            return cached.data;
        }

        // Cache miss - fetch from API
        console.log(`❌ Cache MISS for user ${userId} - fetching from API`);
        const response = await fetch(`https://api.example.com/users/${userId}`);
        const data = await response.json();

        // Store in cache
        this.cache.set(cacheKey, {
            data,
            timestamp: Date.now(),
            status: response.status
        });

        return data;
    }

    /**
     * Invalidate user cache when data is updated
     */
    async updateUser(userId: number, updates: Partial<User>): Promise<User> {
        const response = await fetch(`https://api.example.com/users/${userId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });

        const data = await response.json();

        // Invalidate cache for this user
        this.cache.delete(`user:${userId}`);

        return data;
    }

    /**
     * Get cache statistics
     */
    getCacheStats() {
        return this.cache.getStats();
    }
}

// Usage
const userApi = new UserApiClient();
// const user = await userApi.getUser(123); // First call - API request
// const sameUser = await userApi.getUser(123); // Second call - from cache!

// ============================================================================
// Example 2: Paginated API Results Caching
// ============================================================================

interface PaginatedResponse<T> {
    items: T[];
    page: number;
    totalPages: number;
    totalItems: number;
}

interface Post {
    id: number;
    title: string;
    content: string;
    authorId: number;
}

class PostApiClient {
    private cache: PersistentLRUCache<ApiResponse<PaginatedResponse<Post>>>;

    constructor() {
        this.cache = new PersistentLRUCache<ApiResponse<PaginatedResponse<Post>>>({
            maxSize: 50, // Cache up to 50 pages
            defaultTTL: 2 * 60 * 1000, // 2 minutes (posts change frequently)
            storageKey: 'post-api-cache'
        });
    }

    async getPosts(page: number = 1, limit: number = 20): Promise<PaginatedResponse<Post>> {
        const cacheKey = `posts:page:${page}:limit:${limit}`;

        const cached = this.cache.get(cacheKey);
        if (cached) {
            console.log(`✅ Cache HIT for posts page ${page}`);
            return cached.data;
        }

        console.log(`❌ Cache MISS for posts page ${page}`);
        const response = await fetch(
            `https://api.example.com/posts?page=${page}&limit=${limit}`
        );
        const data = await response.json();

        this.cache.set(cacheKey, {
            data,
            timestamp: Date.now(),
            status: response.status
        });

        return data;
    }

    /**
     * Invalidate all post caches (e.g., after creating a new post)
     */
    invalidateAllPosts(): void {
        const keys = this.cache.keys();
        keys.forEach(key => {
            if (key.startsWith('posts:')) {
                this.cache.delete(key);
            }
        });
    }
}

// ============================================================================
// Example 3: Search Results Caching
// ============================================================================

interface SearchResult {
    id: number;
    title: string;
    snippet: string;
    relevance: number;
}

interface SearchResponse {
    query: string;
    results: SearchResult[];
    totalCount: number;
    searchTime: number;
}

class SearchApiClient {
    private cache: PersistentLRUCache<ApiResponse<SearchResponse>>;

    constructor() {
        this.cache = new PersistentLRUCache<ApiResponse<SearchResponse>>({
            maxSize: 200, // Cache up to 200 unique searches
            defaultTTL: 10 * 60 * 1000, // 10 minutes
            storageKey: 'search-api-cache'
        });
    }

    async search(query: string, filters?: Record<string, any>): Promise<SearchResponse> {
        const cacheKey = this.buildCacheKey(query, filters);

        const cached = this.cache.get(cacheKey);
        if (cached) {
            console.log(`✅ Cache HIT for search: "${query}"`);
            return cached.data;
        }

        console.log(`❌ Cache MISS for search: "${query}"`);
        const params = new URLSearchParams({
            q: query,
            ...filters
        });

        const response = await fetch(`https://api.example.com/search?${params}`);
        const data = await response.json();

        this.cache.set(cacheKey, {
            data,
            timestamp: Date.now(),
            status: response.status
        });

        return data;
    }

    private buildCacheKey(query: string, filters?: Record<string, any>): string {
        const filterStr = filters ? JSON.stringify(filters) : '';
        return `search:${query}:${filterStr}`;
    }

    /**
     * Get recent searches (useful for search suggestions)
     */
    getRecentSearches(limit: number = 10): string[] {
        return this.cache.keys()
            .filter(key => key.startsWith('search:'))
            .map(key => key.split(':')[1])
            .slice(0, limit);
    }
}

// ============================================================================
// Example 4: Configuration/Settings Caching
// ============================================================================

interface AppConfig {
    theme: 'light' | 'dark';
    language: string;
    features: Record<string, boolean>;
    apiEndpoint: string;
}

class ConfigApiClient {
    private cache: PersistentLRUCache<ApiResponse<any>>;

    constructor() {
        this.cache = new PersistentLRUCache<ApiResponse<any>>({
            maxSize: 50,
            defaultTTL: 60 * 60 * 1000, // 1 hour (config changes infrequently)
            storageKey: 'config-api-cache'
        });
    }

    async getConfig(): Promise<AppConfig> {
        const cacheKey = 'app:config';

        const cached = this.cache.get(cacheKey);
        if (cached) {
            console.log('✅ Using cached app config');
            return cached.data;
        }

        console.log('❌ Fetching app config from API');
        const response = await fetch('https://api.example.com/config');
        const data = await response.json();

        this.cache.set(cacheKey, {
            data,
            timestamp: Date.now(),
            status: response.status
        });

        return data;
    }

    async getFeatureFlag(flagName: string): Promise<boolean> {
        const cacheKey = `feature:${flagName}`;

        const cached = this.cache.get(cacheKey);
        if (cached) {
            return cached.data.enabled;
        }

        const response = await fetch(`https://api.example.com/features/${flagName}`);
        const data = await response.json();

        this.cache.set(cacheKey, {
            data,
            timestamp: Date.now(),
            status: response.status
        });

        return data.enabled;
    }
}

// ============================================================================
// Example 5: Composite API Client with Multiple Caches
// ============================================================================

/**
 * Main API client that combines multiple caching strategies
 */
class ApiClient {
    private userCache: PersistentLRUCache<ApiResponse<User>>;
    private postCache: PersistentLRUCache<ApiResponse<Post>>;
    private configCache: PersistentLRUCache<ApiResponse<any>>;

    constructor() {
        // Different caches with different TTLs based on data volatility
        this.userCache = new PersistentLRUCache({
            maxSize: 100,
            defaultTTL: 5 * 60 * 1000, // 5 minutes
            storageKey: 'api-users'
        });

        this.postCache = new PersistentLRUCache({
            maxSize: 200,
            defaultTTL: 2 * 60 * 1000, // 2 minutes (more volatile)
            storageKey: 'api-posts'
        });

        this.configCache = new PersistentLRUCache({
            maxSize: 20,
            defaultTTL: 60 * 60 * 1000, // 1 hour (rarely changes)
            storageKey: 'api-config'
        });
    }

    async getUser(userId: number): Promise<User> {
        const cacheKey = `user:${userId}`;
        const cached = this.userCache.get(cacheKey);

        if (cached) {
            return cached.data;
        }

        const response = await fetch(`https://api.example.com/users/${userId}`);
        const data = await response.json();

        this.userCache.set(cacheKey, {
            data,
            timestamp: Date.now(),
            status: response.status
        });

        return data;
    }

    async getPost(postId: number): Promise<Post> {
        const cacheKey = `post:${postId}`;
        const cached = this.postCache.get(cacheKey);

        if (cached) {
            return cached.data;
        }

        const response = await fetch(`https://api.example.com/posts/${postId}`);
        const data = await response.json();

        this.postCache.set(cacheKey, {
            data,
            timestamp: Date.now(),
            status: response.status
        });

        return data;
    }

    /**
     * Get comprehensive cache statistics
     */
    getAllCacheStats() {
        return {
            users: this.userCache.getStats(),
            posts: this.postCache.getStats(),
            config: this.configCache.getStats()
        };
    }

    /**
     * Clear all caches (useful for logout)
     */
    clearAllCaches(): void {
        this.userCache.clear();
        this.postCache.clear();
        this.configCache.clear();
    }
}

// ============================================================================
// Example 6: Cache-First Strategy with Stale-While-Revalidate
// ============================================================================

class SmartApiClient {
    private cache: PersistentLRUCache<ApiResponse<any>>;

    constructor() {
        this.cache = new PersistentLRUCache({
            maxSize: 100,
            defaultTTL: 5 * 60 * 1000,
            storageKey: 'smart-api-cache'
        });
    }

    /**
     * Stale-while-revalidate pattern:
     * - Return cached data immediately if available
     * - Fetch fresh data in background
     * - Update cache for next request
     */
    async getWithRevalidate<T>(url: string, cacheKey: string): Promise<T> {
        const cached = this.cache.get(cacheKey);

        if (cached) {
            // Return cached data immediately
            console.log('✅ Returning cached data');

            // Revalidate in background
            this.revalidateInBackground(url, cacheKey);

            return cached.data;
        }

        // No cache - fetch synchronously
        console.log('❌ No cache - fetching fresh data');
        return this.fetchAndCache(url, cacheKey);
    }

    private async revalidateInBackground(url: string, cacheKey: string): Promise<void> {
        try {
            console.log('🔄 Revalidating in background...');
            await this.fetchAndCache(url, cacheKey);
        } catch (error) {
            console.error('Background revalidation failed:', error);
        }
    }

    private async fetchAndCache<T>(url: string, cacheKey: string): Promise<T> {
        const response = await fetch(url);
        const data = await response.json();

        this.cache.set(cacheKey, {
            data,
            timestamp: Date.now(),
            status: response.status
        });

        return data;
    }
}

// ============================================================================
// Export all examples
// ============================================================================

export {
    UserApiClient,
    PostApiClient,
    SearchApiClient,
    ConfigApiClient,
    ApiClient,
    SmartApiClient
};

// ============================================================================
// Usage Examples
// ============================================================================

/*
// Example 1: Basic user fetching
const userApi = new UserApiClient();
const user = await userApi.getUser(123);

// Example 2: Paginated posts
const postApi = new PostApiClient();
const posts = await postApi.getPosts(1, 20);

// Example 3: Search with caching
const searchApi = new SearchApiClient();
const results = await searchApi.search('typescript cache');
const recentSearches = searchApi.getRecentSearches();

// Example 4: Configuration
const configApi = new ConfigApiClient();
const config = await configApi.getConfig();
const isFeatureEnabled = await configApi.getFeatureFlag('new-ui');

// Example 5: Composite client
const api = new ApiClient();
const user = await api.getUser(123);
const post = await api.getPost(456);
const stats = api.getAllCacheStats();

// Example 6: Stale-while-revalidate
const smartApi = new SmartApiClient();
const data = await smartApi.getWithRevalidate(
    'https://api.example.com/data',
    'data:key'
);
*/
