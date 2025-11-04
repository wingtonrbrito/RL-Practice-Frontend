import { useState, useEffect } from 'react';

/**
 * CODING CHALLENGE - API Call Management
 *
 * Requirements:
 * 1. Fetch users on component mount from: https://jsonplaceholder.typicode.com/users
 * 2. Show loading state while fetching
 * 3. Handle and display errors
 * 4. Add search/filter functionality
 * 5. Add a refresh button
 * 6. Delete users from the list
 *
 * Use useState and useEffect. Show proper loading and error states.
 */

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  website: string;
  company: {
    name: string;
  };
}

const API_URL = 'https://jsonplaceholder.typicode.com/users';

function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Fetch users from API
  const fetchUsers = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: User[] = await response.json();
      setUsers(data);
      setFilteredUsers(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
      setError(errorMessage);
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  }, [searchTerm, users]);

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Handle refresh button click
  const handleRefresh = () => {
    setSearchTerm('');
    fetchUsers();
  };

  // Handle delete user
  const handleDeleteUser = (userId: number) => {
    setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>User List</h1>
        <p style={styles.subtitle}>Manage and search through users</p>
      </div>

      {/* Controls: Search and Refresh */}
      <div style={styles.controls}>
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={handleSearchChange}
          style={styles.searchInput}
        />
        <button onClick={handleRefresh} style={styles.refreshButton} disabled={loading}>
          {loading ? 'Refreshing...' : '🔄 Refresh'}
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p style={styles.loadingText}>Loading users...</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div style={styles.errorContainer}>
          <h3 style={styles.errorTitle}>Error</h3>
          <p style={styles.errorMessage}>{error}</p>
          <button onClick={handleRefresh} style={styles.retryButton}>
            Try Again
          </button>
        </div>
      )}

      {/* User List */}
      {!loading && !error && (
        <>
          <div style={styles.userCount}>
            Showing {filteredUsers.length} of {users.length} users
          </div>

          {filteredUsers.length === 0 ? (
            <div style={styles.emptyState}>
              <p>No users found matching "{searchTerm}"</p>
            </div>
          ) : (
            <div style={styles.userGrid}>
              {filteredUsers.map((user) => (
                <div key={user.id} style={styles.userCard}>
                  <div style={styles.userCardHeader}>
                    <div style={styles.userAvatar}>{user.name.charAt(0)}</div>
                    <div style={styles.userInfo}>
                      <h3 style={styles.userName}>{user.name}</h3>
                      <p style={styles.userEmail}>{user.email}</p>
                    </div>
                  </div>

                  <div style={styles.userDetails}>
                    <div style={styles.detailRow}>
                      <span style={styles.detailLabel}>Phone:</span>
                      <span style={styles.detailValue}>{user.phone}</span>
                    </div>
                    <div style={styles.detailRow}>
                      <span style={styles.detailLabel}>Website:</span>
                      <span style={styles.detailValue}>{user.website}</span>
                    </div>
                    <div style={styles.detailRow}>
                      <span style={styles.detailLabel}>Company:</span>
                      <span style={styles.detailValue}>{user.company.name}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteUser(user.id)}
                    style={styles.deleteButton}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginTop: '2rem',
  } as React.CSSProperties,
  header: {
    marginBottom: '2rem',
    textAlign: 'center' as const,
  } as React.CSSProperties,
  title: {
    fontSize: '2rem',
    marginBottom: '0.5rem',
    color: '#333',
  } as React.CSSProperties,
  subtitle: {
    fontSize: '1rem',
    color: '#666',
  } as React.CSSProperties,
  controls: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
  } as React.CSSProperties,
  searchInput: {
    flex: 1,
    padding: '0.75rem',
    fontSize: '1rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    outline: 'none',
  } as React.CSSProperties,
  refreshButton: {
    padding: '0.75rem 1.5rem',
    fontSize: '1rem',
    fontWeight: 600,
    backgroundColor: '#3498db',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  } as React.CSSProperties,
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '3rem',
  } as React.CSSProperties,
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #3498db',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  } as React.CSSProperties,
  loadingText: {
    marginTop: '1rem',
    fontSize: '1rem',
    color: '#666',
  } as React.CSSProperties,
  errorContainer: {
    backgroundColor: '#fee',
    border: '1px solid #fcc',
    borderRadius: '4px',
    padding: '2rem',
    textAlign: 'center' as const,
  } as React.CSSProperties,
  errorTitle: {
    color: '#c33',
    marginBottom: '0.5rem',
  } as React.CSSProperties,
  errorMessage: {
    color: '#666',
    marginBottom: '1rem',
  } as React.CSSProperties,
  retryButton: {
    padding: '0.75rem 1.5rem',
    fontSize: '1rem',
    fontWeight: 600,
    backgroundColor: '#e74c3c',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  } as React.CSSProperties,
  userCount: {
    marginBottom: '1rem',
    fontSize: '0.875rem',
    color: '#666',
  } as React.CSSProperties,
  emptyState: {
    textAlign: 'center' as const,
    padding: '3rem',
    color: '#666',
  } as React.CSSProperties,
  userGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1.5rem',
  } as React.CSSProperties,
  userCard: {
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '1.5rem',
    transition: 'box-shadow 0.2s',
  } as React.CSSProperties,
  userCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1rem',
  } as React.CSSProperties,
  userAvatar: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    backgroundColor: '#3498db',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    fontWeight: 'bold',
  } as React.CSSProperties,
  userInfo: {
    flex: 1,
  } as React.CSSProperties,
  userName: {
    fontSize: '1.125rem',
    marginBottom: '0.25rem',
    color: '#333',
  } as React.CSSProperties,
  userEmail: {
    fontSize: '0.875rem',
    color: '#666',
  } as React.CSSProperties,
  userDetails: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
    marginBottom: '1rem',
  } as React.CSSProperties,
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.875rem',
  } as React.CSSProperties,
  detailLabel: {
    fontWeight: 600,
    color: '#555',
  } as React.CSSProperties,
  detailValue: {
    color: '#777',
  } as React.CSSProperties,
  deleteButton: {
    width: '100%',
    padding: '0.625rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    backgroundColor: '#e74c3c',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  } as React.CSSProperties,
};

// Add keyframe animation for spinner in a style tag
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);

export default UserList;
