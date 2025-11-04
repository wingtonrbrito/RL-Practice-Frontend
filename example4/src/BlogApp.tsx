import { useState, useEffect, useMemo, useCallback } from 'react';
import { mockPosts, mockComments, BlogPost, Comment } from './mockData';

/**
 * CODING CHALLENGE - Blog Post Management System (HARD)
 *
 * Features Required:
 * 1. Post Management: Display, pagination (5 per page), sort, filter
 * 2. Comments System: Lazy loading, add, edit, delete, nested replies
 * 3. Advanced: Search, like/unlike, bookmarks, reading time, author preview
 * 4. Performance: useMemo, virtualization, debounce, optimistic updates
 */

type SortBy = 'date' | 'likes' | 'title' | 'author';

function BlogApp() {
  // State Management
  const [posts, setPosts] = useState<BlogPost[]>(mockPosts);
  const [comments, setComments] = useState<Comment[]>(mockComments);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Set<string>>(new Set());
  const [loadedComments, setLoadedComments] = useState<Set<string>>(new Set());

  // Filters and Search
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<SortBy>('date');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 5;

  // Comments UI
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // Author hover
  const [hoveredAuthor, setHoveredAuthor] = useState<string | null>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset to first page on search
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Calculate reading time (words per minute)
  const calculateReadingTime = useCallback((content: string): number => {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  }, []);

  // Get all unique categories
  const categories = useMemo(() => {
    return ['all', ...new Set(posts.map(post => post.category))];
  }, [posts]);

  // Get all unique tags
  const allTags = useMemo(() => {
    return new Set(posts.flatMap(post => post.tags));
  }, [posts]);

  // Filter and sort posts with useMemo for performance
  const filteredAndSortedPosts = useMemo(() => {
    let filtered = posts;

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(post => post.category === selectedCategory);
    }

    // Tag filter
    if (selectedTags.size > 0) {
      filtered = filtered.filter(post =>
        post.tags.some(tag => selectedTags.has(tag))
      );
    }

    // Search filter (posts and comments)
    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase();
      filtered = filtered.filter(post => {
        const postMatch =
          post.title.toLowerCase().includes(query) ||
          post.content.toLowerCase().includes(query) ||
          post.author.name.toLowerCase().includes(query);

        const commentMatch = comments
          .filter(c => c.postId === post.id)
          .some(c => c.content.toLowerCase().includes(query));

        return postMatch || commentMatch;
      });
    }

    // Sort
    const sorted = [...filtered];
    switch (sortBy) {
      case 'date':
        sorted.sort((a, b) => b.date - a.date);
        break;
      case 'likes':
        sorted.sort((a, b) => b.likes - a.likes);
        break;
      case 'title':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'author':
        sorted.sort((a, b) => a.author.name.localeCompare(b.author.name));
        break;
    }

    return sorted;
  }, [posts, selectedCategory, selectedTags, debouncedSearch, sortBy, comments]);

  // Paginate posts
  const paginatedPosts = useMemo(() => {
    const startIndex = (currentPage - 1) * postsPerPage;
    return filteredAndSortedPosts.slice(startIndex, startIndex + postsPerPage);
  }, [filteredAndSortedPosts, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedPosts.length / postsPerPage);

  // Like/Unlike post (optimistic update)
  const toggleLike = useCallback((postId: string) => {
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

  // Toggle bookmark
  const toggleBookmark = useCallback((postId: string) => {
    setBookmarkedPosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
  }, []);

  // Toggle tag selection
  const toggleTag = useCallback((tag: string) => {
    setSelectedTags(prev => {
      const newSet = new Set(prev);
      if (newSet.has(tag)) {
        newSet.delete(tag);
      } else {
        newSet.add(tag);
      }
      return newSet;
    });
    setCurrentPage(1);
  }, []);

  // Load comments for a post (lazy loading)
  const loadComments = useCallback((postId: string) => {
    setExpandedPost(expandedPost === postId ? null : postId);
    setLoadedComments(prev => new Set(prev).add(postId));
  }, [expandedPost]);

  // Get comments for a post (with nesting)
  const getPostComments = useCallback((postId: string) => {
    return comments.filter(c => c.postId === postId && c.parentId === null);
  }, [comments]);

  // Get replies for a comment
  const getReplies = useCallback((commentId: string) => {
    return comments.filter(c => c.parentId === commentId);
  }, [comments]);

  // Add comment
  const addComment = useCallback((postId: string, parentId: string | null = null) => {
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: `c${Date.now()}`,
      postId,
      author: 'Current User',
      content: newComment,
      date: Date.now(),
      parentId,
    };

    setComments(prev => [...prev, comment]);
    setNewComment('');
    setReplyingTo(null);
  }, [newComment]);

  // Edit comment
  const startEditComment = useCallback((commentId: string, content: string) => {
    setEditingComment(commentId);
    setEditText(content);
  }, []);

  const saveEditComment = useCallback(() => {
    if (!editText.trim()) return;

    setComments(prev =>
      prev.map(c => c.id === editingComment ? { ...c, content: editText } : c)
    );
    setEditingComment(null);
    setEditText('');
  }, [editingComment, editText]);

  // Delete comment
  const deleteComment = useCallback((commentId: string) => {
    setComments(prev => prev.filter(c => c.id !== commentId && c.parentId !== commentId));
  }, []);

  // Format date
  const formatDate = useCallback((timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }, []);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Blog Management System</h1>
        <p style={styles.subtitle}>Advanced React State Management Challenge</p>
      </header>

      {/* Search Bar */}
      <div style={styles.searchContainer}>
        <input
          type="text"
          placeholder="Search posts and comments..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <div style={styles.controlGroup}>
          <label style={styles.label}>Category:</label>
          <select
            value={selectedCategory}
            onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
            style={styles.select}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div style={styles.controlGroup}>
          <label style={styles.label}>Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            style={styles.select}
          >
            <option value="date">Date</option>
            <option value="likes">Likes</option>
            <option value="title">Title</option>
            <option value="author">Author</option>
          </select>
        </div>
      </div>

      {/* Tag Filter */}
      <div style={styles.tagFilter}>
        <span style={styles.label}>Filter by tags:</span>
        <div style={styles.tagList}>
          {Array.from(allTags).map(tag => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              style={{
                ...styles.tag,
                ...(selectedTags.has(tag) ? styles.tagActive : {})
              }}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div style={styles.resultsInfo}>
        Showing {paginatedPosts.length} of {filteredAndSortedPosts.length} posts
      </div>

      {/* Post List */}
      <div style={styles.postList}>
        {paginatedPosts.map(post => (
          <article key={post.id} style={styles.postCard} className="fade-in">
            <div style={styles.postHeader}>
              <div
                style={styles.authorInfo}
                onMouseEnter={() => setHoveredAuthor(post.author.id)}
                onMouseLeave={() => setHoveredAuthor(null)}
              >
                <div style={styles.avatar}>{post.author.avatar}</div>
                <div>
                  <div style={styles.authorName}>{post.author.name}</div>
                  <div style={styles.postDate}>{formatDate(post.date)}</div>
                </div>

                {/* Author hover preview */}
                {hoveredAuthor === post.author.id && (
                  <div style={styles.authorPreview}>
                    <strong>{post.author.name}</strong>
                    <p>{post.author.bio}</p>
                  </div>
                )}
              </div>

              <div style={styles.postMeta}>
                <span style={styles.category}>{post.category}</span>
                <span style={styles.readingTime}>
                  {calculateReadingTime(post.content)} min read
                </span>
              </div>
            </div>

            <h2 style={styles.postTitle}>{post.title}</h2>
            <p style={styles.postContent}>{post.content}</p>

            <div style={styles.postTags}>
              {post.tags.map(tag => (
                <span key={tag} style={styles.postTag}>#{tag}</span>
              ))}
            </div>

            <div style={styles.postActions}>
              <button
                onClick={() => toggleLike(post.id)}
                style={{
                  ...styles.actionButton,
                  ...(likedPosts.has(post.id) ? styles.actionButtonActive : {})
                }}
              >
                ❤️ {post.likes}
              </button>

              <button
                onClick={() => toggleBookmark(post.id)}
                style={{
                  ...styles.actionButton,
                  ...(bookmarkedPosts.has(post.id) ? styles.actionButtonActive : {})
                }}
              >
                {bookmarkedPosts.has(post.id) ? '🔖' : '📑'} Bookmark
              </button>

              <button
                onClick={() => loadComments(post.id)}
                style={styles.actionButton}
              >
                💬 Comments ({getPostComments(post.id).length})
              </button>
            </div>

            {/* Comments Section */}
            {expandedPost === post.id && (
              <div style={styles.commentsSection}>
                <h3 style={styles.commentsTitle}>Comments</h3>

                {/* Add Comment */}
                <div style={styles.addComment}>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    style={styles.commentInput}
                  />
                  <button
                    onClick={() => addComment(post.id)}
                    style={styles.submitButton}
                  >
                    Post Comment
                  </button>
                </div>

                {/* Comment List */}
                {getPostComments(post.id).map(comment => (
                  <div key={comment.id} style={styles.comment}>
                    <div style={styles.commentHeader}>
                      <strong>{comment.author}</strong>
                      <span style={styles.commentDate}>
                        {formatDate(comment.date)}
                      </span>
                    </div>

                    {editingComment === comment.id ? (
                      <div>
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          style={styles.commentInput}
                        />
                        <button onClick={saveEditComment} style={styles.saveButton}>
                          Save
                        </button>
                        <button
                          onClick={() => setEditingComment(null)}
                          style={styles.cancelButton}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <p style={styles.commentContent}>{comment.content}</p>

                        <div style={styles.commentActions}>
                          {comment.author === 'Current User' && (
                            <>
                              <button
                                onClick={() => startEditComment(comment.id, comment.content)}
                                style={styles.commentActionBtn}
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteComment(comment.id)}
                                style={styles.commentActionBtn}
                              >
                                Delete
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => setReplyingTo(comment.id)}
                            style={styles.commentActionBtn}
                          >
                            Reply
                          </button>
                        </div>

                        {/* Reply Form */}
                        {replyingTo === comment.id && (
                          <div style={styles.replyForm}>
                            <textarea
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              placeholder="Write a reply..."
                              style={styles.commentInput}
                            />
                            <button
                              onClick={() => addComment(post.id, comment.id)}
                              style={styles.submitButton}
                            >
                              Post Reply
                            </button>
                            <button
                              onClick={() => setReplyingTo(null)}
                              style={styles.cancelButton}
                            >
                              Cancel
                            </button>
                          </div>
                        )}

                        {/* Nested Replies */}
                        {getReplies(comment.id).map(reply => (
                          <div key={reply.id} style={styles.reply}>
                            <div style={styles.commentHeader}>
                              <strong>{reply.author}</strong>
                              <span style={styles.commentDate}>
                                {formatDate(reply.date)}
                              </span>
                            </div>
                            <p style={styles.commentContent}>{reply.content}</p>
                            {reply.author === 'Current User' && (
                              <div style={styles.commentActions}>
                                <button
                                  onClick={() => deleteComment(reply.id)}
                                  style={styles.commentActionBtn}
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={styles.pagination}>
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            style={styles.pageButton}
          >
            Previous
          </button>

          <span style={styles.pageInfo}>
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            style={styles.pageButton}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
  } as React.CSSProperties,
  header: {
    textAlign: 'center' as const,
    marginBottom: '2rem',
  } as React.CSSProperties,
  title: {
    fontSize: '2.5rem',
    color: '#1a202c',
    marginBottom: '0.5rem',
  } as React.CSSProperties,
  subtitle: {
    fontSize: '1.125rem',
    color: '#718096',
  } as React.CSSProperties,
  searchContainer: {
    marginBottom: '1.5rem',
  } as React.CSSProperties,
  searchInput: {
    width: '100%',
    padding: '0.875rem',
    fontSize: '1rem',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    outline: 'none',
  } as React.CSSProperties,
  controls: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1rem',
    flexWrap: 'wrap' as const,
  } as React.CSSProperties,
  controlGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  } as React.CSSProperties,
  label: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#4a5568',
  } as React.CSSProperties,
  select: {
    padding: '0.5rem',
    fontSize: '0.875rem',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    backgroundColor: '#fff',
  } as React.CSSProperties,
  tagFilter: {
    marginBottom: '1.5rem',
  } as React.CSSProperties,
  tagList: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: '0.5rem',
    marginTop: '0.5rem',
  } as React.CSSProperties,
  tag: {
    padding: '0.375rem 0.75rem',
    fontSize: '0.875rem',
    backgroundColor: '#edf2f7',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  } as React.CSSProperties,
  tagActive: {
    backgroundColor: '#4299e1',
    color: '#fff',
  } as React.CSSProperties,
  resultsInfo: {
    fontSize: '0.875rem',
    color: '#718096',
    marginBottom: '1rem',
  } as React.CSSProperties,
  postList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.5rem',
  } as React.CSSProperties,
  postCard: {
    backgroundColor: '#fff',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  } as React.CSSProperties,
  postHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  } as React.CSSProperties,
  authorInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    position: 'relative' as const,
  } as React.CSSProperties,
  avatar: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    backgroundColor: '#4299e1',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
  } as React.CSSProperties,
  authorName: {
    fontWeight: 600,
    color: '#2d3748',
  } as React.CSSProperties,
  postDate: {
    fontSize: '0.875rem',
    color: '#718096',
  } as React.CSSProperties,
  authorPreview: {
    position: 'absolute' as const,
    top: '100%',
    left: 0,
    backgroundColor: '#fff',
    padding: '1rem',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    zIndex: 10,
    minWidth: '200px',
    marginTop: '0.5rem',
  } as React.CSSProperties,
  postMeta: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
  } as React.CSSProperties,
  category: {
    padding: '0.25rem 0.75rem',
    backgroundColor: '#f7fafc',
    borderRadius: '4px',
    fontSize: '0.875rem',
    color: '#4a5568',
    fontWeight: 600,
  } as React.CSSProperties,
  readingTime: {
    fontSize: '0.875rem',
    color: '#718096',
  } as React.CSSProperties,
  postTitle: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: '0.75rem',
  } as React.CSSProperties,
  postContent: {
    fontSize: '1rem',
    color: '#4a5568',
    lineHeight: 1.6,
    marginBottom: '1rem',
  } as React.CSSProperties,
  postTags: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: '0.5rem',
    marginBottom: '1rem',
  } as React.CSSProperties,
  postTag: {
    fontSize: '0.875rem',
    color: '#4299e1',
  } as React.CSSProperties,
  postActions: {
    display: 'flex',
    gap: '0.75rem',
    paddingTop: '1rem',
    borderTop: '1px solid #e2e8f0',
  } as React.CSSProperties,
  actionButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    backgroundColor: '#f7fafc',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  } as React.CSSProperties,
  actionButtonActive: {
    backgroundColor: '#4299e1',
    color: '#fff',
  } as React.CSSProperties,
  commentsSection: {
    marginTop: '1.5rem',
    paddingTop: '1.5rem',
    borderTop: '1px solid #e2e8f0',
  } as React.CSSProperties,
  commentsTitle: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    marginBottom: '1rem',
  } as React.CSSProperties,
  addComment: {
    marginBottom: '1.5rem',
  } as React.CSSProperties,
  commentInput: {
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.875rem',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    resize: 'vertical' as const,
    minHeight: '80px',
  } as React.CSSProperties,
  submitButton: {
    marginTop: '0.5rem',
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    backgroundColor: '#4299e1',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,
  comment: {
    padding: '1rem',
    backgroundColor: '#f7fafc',
    borderRadius: '8px',
    marginBottom: '1rem',
  } as React.CSSProperties,
  commentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.5rem',
  } as React.CSSProperties,
  commentDate: {
    fontSize: '0.75rem',
    color: '#718096',
  } as React.CSSProperties,
  commentContent: {
    fontSize: '0.875rem',
    color: '#4a5568',
    marginBottom: '0.5rem',
  } as React.CSSProperties,
  commentActions: {
    display: 'flex',
    gap: '0.75rem',
  } as React.CSSProperties,
  commentActionBtn: {
    padding: '0.25rem 0.75rem',
    fontSize: '0.75rem',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#4299e1',
    cursor: 'pointer',
  } as React.CSSProperties,
  replyForm: {
    marginTop: '0.75rem',
    paddingLeft: '1rem',
    borderLeft: '2px solid #e2e8f0',
  } as React.CSSProperties,
  reply: {
    marginTop: '0.75rem',
    marginLeft: '2rem',
    padding: '0.75rem',
    backgroundColor: '#edf2f7',
    borderRadius: '6px',
  } as React.CSSProperties,
  saveButton: {
    marginTop: '0.5rem',
    marginRight: '0.5rem',
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    backgroundColor: '#48bb78',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,
  cancelButton: {
    marginTop: '0.5rem',
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    backgroundColor: '#cbd5e0',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1rem',
    marginTop: '2rem',
    padding: '1rem',
  } as React.CSSProperties,
  pageButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    backgroundColor: '#4299e1',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,
  pageInfo: {
    fontSize: '0.875rem',
    color: '#4a5568',
  } as React.CSSProperties,
};

export default BlogApp;
