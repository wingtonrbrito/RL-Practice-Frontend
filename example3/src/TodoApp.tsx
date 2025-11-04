import { useState, useEffect, useMemo, useCallback } from 'react';

/**
 * CODING CHALLENGE - Todo List Application
 *
 * Requirements:
 * 1. Add new todos
 * 2. Mark todos as complete/incomplete
 * 3. Edit existing todos inline
 * 4. Delete todos
 * 5. Filter by: All, Active, Completed
 * 6. Show count of active todos
 * 7. Clear all completed button
 * 8. Persist todos in localStorage
 * 9. Sort by date created or alphabetically
 *
 * Technical Requirements:
 * - Use functional components with hooks
 * - Implement all CRUD operations
 * - Use proper state management patterns
 * - Add at least one useMemo or useCallback
 */

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

type FilterType = 'all' | 'active' | 'completed';
type SortType = 'date' | 'alphabetical';

const STORAGE_KEY = 'xai-todos';

function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    // Load todos from localStorage on initial render
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('date');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  // Persist todos to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  // CREATE: Add new todo
  const handleAddTodo = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() === '') return;

    const newTodo: Todo = {
      id: Date.now().toString() + Math.random().toString(36),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    setTodos((prev) => [...prev, newTodo]);
    setInputValue('');
  }, [inputValue]);

  // UPDATE: Toggle todo completion
  const handleToggleTodo = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);

  // UPDATE: Start editing a todo
  const handleStartEdit = useCallback((id: string, text: string) => {
    setEditingId(id);
    setEditingText(text);
  }, []);

  // UPDATE: Save edited todo
  const handleSaveEdit = useCallback(() => {
    if (editingText.trim() === '') return;

    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === editingId ? { ...todo, text: editingText.trim() } : todo
      )
    );
    setEditingId(null);
    setEditingText('');
  }, [editingId, editingText]);

  // UPDATE: Cancel editing
  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setEditingText('');
  }, []);

  // DELETE: Remove a todo
  const handleDeleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }, []);

  // DELETE: Clear all completed todos
  const handleClearCompleted = useCallback(() => {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  }, []);

  // Filter and sort todos using useMemo for performance
  const filteredAndSortedTodos = useMemo(() => {
    let filtered = todos;

    // Filter
    if (filter === 'active') {
      filtered = todos.filter((todo) => !todo.completed);
    } else if (filter === 'completed') {
      filtered = todos.filter((todo) => todo.completed);
    }

    // Sort
    const sorted = [...filtered];
    if (sortBy === 'date') {
      sorted.sort((a, b) => b.createdAt - a.createdAt);
    } else {
      sorted.sort((a, b) => a.text.localeCompare(b.text));
    }

    return sorted;
  }, [todos, filter, sortBy]);

  // Count active todos using useMemo
  const activeTodoCount = useMemo(() => {
    return todos.filter((todo) => !todo.completed).length;
  }, [todos]);

  // Count completed todos
  const completedTodoCount = useMemo(() => {
    return todos.filter((todo) => todo.completed).length;
  }, [todos]);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Todo List</h1>
        <p style={styles.subtitle}>Stay organized and productive</p>
      </header>

      {/* Add Todo Form */}
      <form onSubmit={handleAddTodo} style={styles.form}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="What needs to be done?"
          style={styles.input}
        />
        <button type="submit" style={styles.addButton}>
          Add
        </button>
      </form>

      {/* Statistics */}
      <div style={styles.stats}>
        <div style={styles.statItem}>
          <span style={styles.statValue}>{activeTodoCount}</span>
          <span style={styles.statLabel}>Active</span>
        </div>
        <div style={styles.statItem}>
          <span style={styles.statValue}>{completedTodoCount}</span>
          <span style={styles.statLabel}>Completed</span>
        </div>
        <div style={styles.statItem}>
          <span style={styles.statValue}>{todos.length}</span>
          <span style={styles.statLabel}>Total</span>
        </div>
      </div>

      {/* Filters and Sort Controls */}
      <div style={styles.controls}>
        <div style={styles.filterGroup}>
          <span style={styles.controlLabel}>Filter:</span>
          <button
            onClick={() => setFilter('all')}
            style={{
              ...styles.filterButton,
              ...(filter === 'all' ? styles.filterButtonActive : {}),
            }}
          >
            All
          </button>
          <button
            onClick={() => setFilter('active')}
            style={{
              ...styles.filterButton,
              ...(filter === 'active' ? styles.filterButtonActive : {}),
            }}
          >
            Active
          </button>
          <button
            onClick={() => setFilter('completed')}
            style={{
              ...styles.filterButton,
              ...(filter === 'completed' ? styles.filterButtonActive : {}),
            }}
          >
            Completed
          </button>
        </div>

        <div style={styles.filterGroup}>
          <span style={styles.controlLabel}>Sort:</span>
          <button
            onClick={() => setSortBy('date')}
            style={{
              ...styles.filterButton,
              ...(sortBy === 'date' ? styles.filterButtonActive : {}),
            }}
          >
            Date
          </button>
          <button
            onClick={() => setSortBy('alphabetical')}
            style={{
              ...styles.filterButton,
              ...(sortBy === 'alphabetical' ? styles.filterButtonActive : {}),
            }}
          >
            A-Z
          </button>
        </div>
      </div>

      {/* Clear Completed Button */}
      {completedTodoCount > 0 && (
        <button onClick={handleClearCompleted} style={styles.clearButton}>
          Clear Completed ({completedTodoCount})
        </button>
      )}

      {/* Todo List */}
      <div style={styles.todoList}>
        {filteredAndSortedTodos.length === 0 ? (
          <div style={styles.emptyState}>
            <p>
              {filter === 'all'
                ? 'No todos yet. Add one to get started!'
                : filter === 'active'
                ? 'No active todos. Great job!'
                : 'No completed todos yet.'}
            </p>
          </div>
        ) : (
          filteredAndSortedTodos.map((todo) => (
            <div
              key={todo.id}
              style={{
                ...styles.todoItem,
                ...(todo.completed ? styles.todoItemCompleted : {}),
              }}
            >
              {editingId === todo.id ? (
                // Edit Mode
                <div style={styles.editContainer}>
                  <input
                    type="text"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit();
                      if (e.key === 'Escape') handleCancelEdit();
                    }}
                    style={styles.editInput}
                    autoFocus
                  />
                  <div style={styles.editActions}>
                    <button onClick={handleSaveEdit} style={styles.saveButton}>
                      Save
                    </button>
                    <button onClick={handleCancelEdit} style={styles.cancelButton}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View Mode
                <>
                  <div style={styles.todoLeft}>
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => handleToggleTodo(todo.id)}
                      style={styles.checkbox}
                    />
                    <span
                      style={{
                        ...styles.todoText,
                        ...(todo.completed ? styles.todoTextCompleted : {}),
                      }}
                    >
                      {todo.text}
                    </span>
                  </div>
                  <div style={styles.todoActions}>
                    <button
                      onClick={() => handleStartEdit(todo.id, todo.text)}
                      style={styles.editButton}
                      disabled={todo.completed}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTodo(todo.id)}
                      style={styles.deleteButton}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
    marginTop: '2rem',
  } as React.CSSProperties,
  header: {
    textAlign: 'center' as const,
    marginBottom: '2rem',
  } as React.CSSProperties,
  title: {
    fontSize: '2.5rem',
    marginBottom: '0.5rem',
    color: '#333',
    fontWeight: 'bold',
  } as React.CSSProperties,
  subtitle: {
    fontSize: '1rem',
    color: '#666',
  } as React.CSSProperties,
  form: {
    display: 'flex',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  } as React.CSSProperties,
  input: {
    flex: 1,
    padding: '0.875rem',
    fontSize: '1rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    outline: 'none',
  } as React.CSSProperties,
  addButton: {
    padding: '0.875rem 2rem',
    fontSize: '1rem',
    fontWeight: 600,
    backgroundColor: '#667eea',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  } as React.CSSProperties,
  stats: {
    display: 'flex',
    justifyContent: 'space-around',
    marginBottom: '1.5rem',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
  } as React.CSSProperties,
  statItem: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    gap: '0.25rem',
  } as React.CSSProperties,
  statValue: {
    fontSize: '1.75rem',
    fontWeight: 'bold',
    color: '#667eea',
  } as React.CSSProperties,
  statLabel: {
    fontSize: '0.875rem',
    color: '#666',
  } as React.CSSProperties,
  controls: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    flexWrap: 'wrap' as const,
    gap: '1rem',
  } as React.CSSProperties,
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  } as React.CSSProperties,
  controlLabel: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#555',
  } as React.CSSProperties,
  filterButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    backgroundColor: '#f0f0f0',
    color: '#555',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  } as React.CSSProperties,
  filterButtonActive: {
    backgroundColor: '#667eea',
    color: '#fff',
  } as React.CSSProperties,
  clearButton: {
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    backgroundColor: '#e74c3c',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '1rem',
  } as React.CSSProperties,
  todoList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.75rem',
  } as React.CSSProperties,
  emptyState: {
    textAlign: 'center' as const,
    padding: '3rem',
    color: '#999',
  } as React.CSSProperties,
  todoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    transition: 'all 0.2s',
    border: '2px solid transparent',
  } as React.CSSProperties,
  todoItemCompleted: {
    backgroundColor: '#e8f5e9',
    borderColor: '#4caf50',
  } as React.CSSProperties,
  todoLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flex: 1,
  } as React.CSSProperties,
  checkbox: {
    width: '20px',
    height: '20px',
    cursor: 'pointer',
  } as React.CSSProperties,
  todoText: {
    fontSize: '1rem',
    color: '#333',
  } as React.CSSProperties,
  todoTextCompleted: {
    textDecoration: 'line-through',
    color: '#999',
  } as React.CSSProperties,
  todoActions: {
    display: 'flex',
    gap: '0.5rem',
  } as React.CSSProperties,
  editButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    backgroundColor: '#3498db',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,
  deleteButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    backgroundColor: '#e74c3c',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,
  editContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  } as React.CSSProperties,
  editInput: {
    padding: '0.5rem',
    fontSize: '1rem',
    border: '2px solid #667eea',
    borderRadius: '6px',
    outline: 'none',
  } as React.CSSProperties,
  editActions: {
    display: 'flex',
    gap: '0.5rem',
  } as React.CSSProperties,
  saveButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    backgroundColor: '#4caf50',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,
  cancelButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    backgroundColor: '#95a5a6',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,
};

export default TodoApp;
