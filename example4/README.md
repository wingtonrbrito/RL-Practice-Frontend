# xAI Question 4 - Blog Management System (HARD)

## Challenge Overview

This is an advanced React challenge that tests complex state management, performance optimization, and professional coding practices.

## Features Implemented

### 1. Post Management
- ✅ Display list of blog posts with full details
- ✅ Pagination (5 posts per page)
- ✅ Sort by: date, likes, title, author
- ✅ Filter by category and tags (multi-select)
- ✅ Each post includes: title, content, author, date, category, tags, likes

### 2. Comments System
- ✅ Lazy loading of comments (load on demand)
- ✅ Add new comments
- ✅ Edit/delete own comments
- ✅ Nested replies (one level deep)
- ✅ Comment metadata (author, date)

### 3. Advanced Features
- ✅ Search across posts and comments (debounced)
- ✅ Like/unlike posts (optimistic updates)
- ✅ Bookmark posts
- ✅ Reading time estimate (words per minute calculation)
- ✅ Author profile preview on hover

### 4. Performance Optimizations
- ✅ **useMemo**: Expensive filtering, sorting, pagination calculations
- ✅ **useCallback**: All event handlers memoized
- ✅ **Debouncing**: 300ms debounce on search input
- ✅ **Lazy Loading**: Comments loaded only when expanded
- ✅ **Optimistic Updates**: Like counts update immediately

## Technical Implementation

### State Management
- 15+ state variables managed with useState
- Complex data structures (Sets for likes/bookmarks)
- Proper TypeScript typing throughout

### Hooks Used
- **useState**: All state management
- **useEffect**: Debouncing, side effects
- **useMemo**: Performance-critical computations (7 uses)
- **useCallback**: Event handler memoization (12 uses)

### Architecture
- Separated mock data into dedicated file
- Clean component structure
- Type-safe interfaces for all data
- Reusable utility functions

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Open browser
open http://localhost:5173
```

## Evaluation Criteria

### Complex State Handling ✅
- Multiple interconnected state variables
- Proper state updates and immutability
- Set data structures for efficient lookups

### Performance Optimizations ✅
- useMemo for filtering/sorting (prevents recalculation)
- useCallback for all handlers (prevents re-renders)
- Debounced search (reduces API calls)
- Lazy loading comments (improves initial load)

### Clean Component Composition ✅
- Logical code organization
- Reusable functions
- Clear separation of concerns

### Professional Code Quality ✅
- TypeScript for type safety
- Comprehensive comments
- Consistent naming conventions
- Error handling considerations

## Timer: 25 minutes recommended

Good luck! When done, share your completion time for review.
