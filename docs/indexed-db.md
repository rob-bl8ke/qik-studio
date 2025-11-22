

**Storage Architecture:**
- **Before**: All bundles stored as one array under key `'qikBundles'` (~5MB for 1k bundles, requires loading entire array for any operation)
- **After**: Each bundle stored individually under its own ID key + lightweight index under `'qikBundleIndex'` (scalable, targeted updates)

**Performance Benefits:**
1. **Targeted Updates**: Save/delete operations only touch one bundle item + small index (not entire collection)
2. **Memory Efficient**: Index contains only metadata (id, name, version, dates) - full bundles loaded on-demand
3. **Search Ready**: Index enables fast filtering without loading all bundle content
4. **Concurrent Safety**: Per-item writes reduce contention vs. rewriting entire array
5. **Scalable**: Handles 1k-100k bundles efficiently

**Implementation Details:**
- `BundleIndexEntry`: Lightweight metadata (id, name, version, updatedAt, createdAt, description)
- `saveBundleToStorage()`: Saves individual bundle by ID
- `removeBundleFromStorage()`: Removes individual bundle
- `updateIndex()`: Maintains ordered index of bundle metadata
- `migrateIfNeeded()`: Auto-migrates legacy single-key data on first run
- `clearStorage()`: Removes all items + index + legacy key

**Migration:**
- Automatic on app startup if legacy `'qikBundles'` key exists
- Preserves all bundle data
- Removes legacy key after successful migration
- Console logs migration progress

**Test Coverage:**
- 29 BundleStorageService tests (all passing)
- Tests verify per-item storage, index management, and migration
- Full suite: 359/359 tests passing

### Search Impact

**Current Approach** (index-based filtering):
```typescript
// Fast: loads only index (~100 bytes per bundle)
const index = await localforage.getItem('qikBundleIndex');
const results = index.filter(b => b.name.includes(query));
// Only load full bundles when user clicks result
const bundle = await localforage.getItem(result.id);
```

**Future Options**:
1. **Fuzzy search**: Add Fuse.js over index for typo-tolerant search
2. **Full-text search**: Build inverted index for content search
3. **Dexie/idb**: Use native IndexedDB indexes for range queries, sorting

The new architecture makes all these options feasible without loading the entire collection into memory.

Made changes.