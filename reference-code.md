# xAI Assessment Quick Reference - Your Patterns

## ⚡ Q1: FORM VALIDATION (4-5 min)

### State Setup
```tsx
const [formData, setFormData] = useState({ name: '', email: '', ... });
const [errors, setErrors] = useState({});
const [touched, setTouched] = useState({ name: false, ... });
```

### Key Pattern - Validation Function
```tsx
const validateField = (name, value) => {
  switch (name) {
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Invalid email';
    case 'password':
      return value.length >= 8 ? '' : 'Min 8 characters';
    // ...
  }
};
```

### Handle Change
```tsx
const handleChange = (e) => {
  const { name, value } = e.target;
  setFormData(prev => ({ ...prev, [name]: value }));
  if (touched[name]) {
    setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
  }
};
```

### isFormValid Pattern
```tsx
const isFormValid = () => {
  return Object.values(formData).every(v => v.trim() !== '') &&
         Object.keys(formData).every(k => validateField(k, formData[k]) === '');
};
```

---

## ⚡ Q2: API FETCHING (4-5 min)

### State Setup
```tsx
const [users, setUsers] = useState([]);
const [filteredUsers, setFilteredUsers] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState('');
const [searchTerm, setSearchTerm] = useState('');
```

### Fetch Pattern
```tsx
const fetchUsers = async () => {
  setLoading(true);
  setError('');
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    setUsers(data);
    setFilteredUsers(data);
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Failed to fetch');
  } finally {
    setLoading(false);
  }
};
```

### useEffect Mount Pattern
```tsx
useEffect(() => {
  fetchUsers();
}, []);
```

### Search Filter Pattern
```tsx
useEffect(() => {
  if (searchTerm.trim() === '') {
    setFilteredUsers(users);
  } else {
    const filtered = users.filter(user =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(filtered);
  }
}, [searchTerm, users]);
```

---

## ⚡⚡ Q3: TODO CRUD (8-10 min)

### LocalStorage Init Pattern
```tsx
const [todos, setTodos] = useState(() => {
  const saved = localStorage.getItem('todos');
  return saved ? JSON.parse(saved) : [];
});
```

### LocalStorage Persist Pattern
```tsx
useEffect(() => {
  localStorage.setItem('todos', JSON.stringify(todos));
}, [todos]);
```

### CRUD with useCallback
```tsx
// CREATE
const addTodo = useCallback((text) => {
  const newTodo = {
    id: Date.now().toString(),
    text: text.trim(),
    completed: false,
    createdAt: Date.now(),
  };
  setTodos(prev => [...prev, newTodo]);
}, []);

// UPDATE
const toggleTodo = useCallback((id) => {
  setTodos(prev =>
    prev.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    )
  );
}, []);

// DELETE
const deleteTodo = useCallback((id) => {
  setTodos(prev => prev.filter(todo => todo.id !== id));
}, []);
```

### Filter with useMemo
```tsx
const filteredTodos = useMemo(() => {
  let filtered = todos;
  if (filter === 'active') filtered = todos.filter(t => !t.completed);
  if (filter === 'completed') filtered = todos.filter(t => t.completed);

  // Sort
  return sortBy === 'date'
    ? filtered.sort((a, b) => b.createdAt - a.createdAt)
    : filtered.sort((a, b) => a.text.localeCompare(b.text));
}, [todos, filter, sortBy]);
```

---

## ⚡⚡⚡ Q4: BLOG SYSTEM (20-25 min)

### Complex State Setup
```tsx
const [posts, setPosts] = useState(mockPosts);
const [likedPosts, setLikedPosts] = useState(new Set());
const [bookmarkedPosts, setBookmarkedPosts] = useState(new Set());
const [searchQuery, setSearchQuery] = useState('');
const [debouncedSearch, setDebouncedSearch] = useState('');
const [currentPage, setCurrentPage] = useState(1);
```

### Debounce Pattern
```tsx
useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearch(searchQuery);
  }, 300);
  return () => clearTimeout(timer);
}, [searchQuery]);
```

### Complex Filter/Sort with useMemo
```tsx
const filteredAndSortedPosts = useMemo(() => {
  let filtered = posts;

  // Category
  if (selectedCategory !== 'all') {
    filtered = filtered.filter(p => p.category === selectedCategory);
  }

  // Tags
  if (selectedTags.size > 0) {
    filtered = filtered.filter(p =>
      p.tags.some(tag => selectedTags.has(tag))
    );
  }

  // Search
  if (debouncedSearch) {
    const query = debouncedSearch.toLowerCase();
    filtered = filtered.filter(p =>
      p.title.toLowerCase().includes(query) ||
      p.content.toLowerCase().includes(query)
    );
  }

  // Sort
  const sorted = [...filtered];
  switch (sortBy) {
    case 'date': sorted.sort((a, b) => b.date - a.date); break;
    case 'likes': sorted.sort((a, b) => b.likes - a.likes); break;
    case 'title': sorted.sort((a, b) => a.title.localeCompare(b.title)); break;
  }

  return sorted;
}, [posts, selectedCategory, selectedTags, debouncedSearch, sortBy]);
```

### Pagination Pattern
```tsx
const paginatedPosts = useMemo(() => {
  const startIndex = (currentPage - 1) * postsPerPage;
  return filteredAndSortedPosts.slice(startIndex, startIndex + postsPerPage);
}, [filteredAndSortedPosts, currentPage]);

const totalPages = Math.ceil(filteredAndSortedPosts.length / postsPerPage);
```

### Optimistic Update (Like)
```tsx
const toggleLike = useCallback((postId) => {
  setLikedPosts(prev => {
    const newSet = new Set(prev);
    if (newSet.has(postId)) {
      newSet.delete(postId);
      setPosts(posts => posts.map(p =>
        p.id === postId ? { ...p, likes: p.likes - 1 } : p
      ));
    } else {
      newSet.add(postId);
      setPosts(posts => posts.map(p =>
        p.id === postId ? { ...p, likes: p.likes + 1 } : p
      ));
    }
    return newSet;
  });
}, []);
```

### Set Toggle Pattern
```tsx
const toggleTag = useCallback((tag) => {
  setSelectedTags(prev => {
    const newSet = new Set(prev);
    newSet.has(tag) ? newSet.delete(tag) : newSet.add(tag);
    return newSet;
  });
}, []);
```

---

## 🚨 CRITICAL PATTERNS TO MEMORIZE

### 1. Spread Operator Updates
```tsx
✅ setFormData(prev => ({ ...prev, [name]: value }))
❌ formData[name] = value; setFormData(formData)
```

### 2. Array Updates
```tsx
✅ setTodos(prev => [...prev, newTodo])
✅ setTodos(prev => prev.filter(t => t.id !== id))
✅ setTodos(prev => prev.map(t => t.id === id ? {...t, completed: !t.completed} : t))
```

### 3. useCallback for Handlers
```tsx
const handleSubmit = useCallback((e) => {
  e.preventDefault();
  // logic
}, [dependencies]);
```

### 4. useMemo for Expensive Calculations
```tsx
const filtered = useMemo(() => {
  // expensive filtering/sorting
  return result;
}, [dependencies]);
```

### 5. Async in useEffect
```tsx
useEffect(() => {
  const fetchData = async () => {
    // await fetch...
  };
  fetchData();
}, []);
```

---

## ⏰ TIME SAVERS

### Don't Waste Time On:
- Perfect styling (functional > pretty)
- Edge case validation (just the basics)
- Accessibility attributes
- Code comments (clean code speaks)
- Refactoring into separate components

### Do Spend Time On:
- Making all features WORK
- Proper state updates (spread operators)
- Loading and error states
- Search/filter functionality
- Clean variable names

---

## 🎯 SUBMISSION CHECKLIST

Before hitting submit:
- [ ] All features from requirements work
- [ ] No console errors
- [ ] Forms submit properly
- [ ] API calls work (or simulate with mock data)
- [ ] Search/filter works
- [ ] CRUD operations work
- [ ] Time remaining > 0 minutes

**SUBMIT at 45 min even if Question 4 isn't perfect!**

---

## 💪 CONFIDENCE BOOSTERS

You've built all 4 solutions. You know the patterns.
Trust your muscle memory. Don't overthink.
Speed + Working Code = HIRED

Good luck! 🚀
