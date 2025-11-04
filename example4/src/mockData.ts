export interface Author {
  id: string;
  name: string;
  avatar: string;
  bio: string;
}

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  author: Author;
  date: number;
  category: string;
  tags: string[];
  likes: number;
}

export interface Comment {
  id: string;
  postId: string;
  author: string;
  content: string;
  date: number;
  parentId: string | null;
}

const authors: Author[] = [
  { id: '1', name: 'Alice Johnson', avatar: 'AJ', bio: 'Tech enthusiast and blogger' },
  { id: '2', name: 'Bob Smith', avatar: 'BS', bio: 'Software engineer and writer' },
  { id: '3', name: 'Carol Williams', avatar: 'CW', bio: 'AI researcher and educator' },
  { id: '4', name: 'David Brown', avatar: 'DB', bio: 'Full-stack developer' },
];

export const mockPosts: BlogPost[] = [
  {
    id: '1',
    title: 'Getting Started with React Hooks',
    content: 'React Hooks revolutionized the way we write React components. In this comprehensive guide, we explore useState, useEffect, and custom hooks to build powerful applications. Learn how to manage state effectively and create reusable logic that can be shared across components.',
    author: authors[0],
    date: Date.now() - 86400000 * 2,
    category: 'React',
    tags: ['react', 'hooks', 'frontend'],
    likes: 42,
  },
  {
    id: '2',
    title: 'TypeScript Best Practices for 2024',
    content: 'TypeScript has become the de facto standard for building scalable JavaScript applications. This article covers advanced TypeScript patterns, type inference, generics, and utility types. Discover how to write type-safe code that catches bugs before runtime.',
    author: authors[1],
    date: Date.now() - 86400000 * 5,
    category: 'TypeScript',
    tags: ['typescript', 'javascript', 'programming'],
    likes: 38,
  },
  {
    id: '3',
    title: 'Understanding Machine Learning Fundamentals',
    content: 'Machine learning is transforming industries worldwide. This beginner-friendly guide introduces key concepts like supervised learning, neural networks, and model training. We break down complex topics into digestible explanations with practical examples.',
    author: authors[2],
    date: Date.now() - 86400000 * 1,
    category: 'AI',
    tags: ['ai', 'machine-learning', 'data-science'],
    likes: 67,
  },
  {
    id: '4',
    title: 'Building Scalable APIs with Node.js',
    content: 'Learn how to design and implement RESTful APIs using Node.js and Express. This tutorial covers routing, middleware, authentication, error handling, and database integration. Build production-ready APIs that can scale to millions of users.',
    author: authors[3],
    date: Date.now() - 86400000 * 7,
    category: 'Backend',
    tags: ['nodejs', 'api', 'backend'],
    likes: 29,
  },
  {
    id: '5',
    title: 'CSS Grid Layout Mastery',
    content: 'CSS Grid is a powerful layout system that makes complex designs simple. Master grid containers, grid items, responsive layouts, and advanced techniques. Create beautiful, responsive websites with less code and more flexibility.',
    author: authors[0],
    date: Date.now() - 86400000 * 3,
    category: 'CSS',
    tags: ['css', 'layout', 'frontend'],
    likes: 31,
  },
  {
    id: '6',
    title: 'Introduction to Docker Containers',
    content: 'Docker has revolutionized application deployment. Learn containerization basics, Dockerfile creation, image management, and orchestration. Understand how to package your applications for consistent deployment across environments.',
    author: authors[1],
    date: Date.now() - 86400000 * 4,
    category: 'DevOps',
    tags: ['docker', 'containers', 'devops'],
    likes: 45,
  },
  {
    id: '7',
    title: 'GraphQL vs REST: When to Use Which',
    content: 'Both GraphQL and REST have their place in modern web development. This article compares their strengths, weaknesses, and ideal use cases. Make informed decisions about API design for your next project.',
    author: authors[2],
    date: Date.now() - 86400000 * 8,
    category: 'API',
    tags: ['graphql', 'rest', 'api'],
    likes: 52,
  },
  {
    id: '8',
    title: 'State Management with Redux Toolkit',
    content: 'Redux Toolkit simplifies Redux development with best practices built-in. Learn about slices, async thunks, and RTK Query. Build maintainable state management solutions for complex React applications.',
    author: authors[3],
    date: Date.now() - 86400000 * 6,
    category: 'React',
    tags: ['redux', 'state-management', 'react'],
    likes: 36,
  },
  {
    id: '9',
    title: 'Web Performance Optimization Techniques',
    content: 'Fast websites provide better user experiences and higher conversion rates. Explore code splitting, lazy loading, image optimization, and caching strategies. Boost your site performance and SEO rankings.',
    author: authors[0],
    date: Date.now() - 86400000 * 10,
    category: 'Performance',
    tags: ['performance', 'optimization', 'web'],
    likes: 58,
  },
  {
    id: '10',
    title: 'Securing Your Web Applications',
    content: 'Security should never be an afterthought. Learn about common vulnerabilities like XSS, CSRF, SQL injection, and how to prevent them. Implement authentication, authorization, and encryption best practices.',
    author: authors[1],
    date: Date.now() - 86400000 * 9,
    category: 'Security',
    tags: ['security', 'web', 'best-practices'],
    likes: 41,
  },
  {
    id: '11',
    title: 'React Server Components Deep Dive',
    content: 'React Server Components represent the future of React. Understand the differences between server and client components, data fetching patterns, and streaming. Build faster, more efficient React applications.',
    author: authors[2],
    date: Date.now() - 86400000 * 11,
    category: 'React',
    tags: ['react', 'server-components', 'next.js'],
    likes: 63,
  },
  {
    id: '12',
    title: 'Database Design Principles',
    content: 'Good database design is crucial for application performance and scalability. Cover normalization, indexing, relationships, and query optimization. Design databases that grow with your application.',
    author: authors[3],
    date: Date.now() - 86400000 * 12,
    category: 'Database',
    tags: ['database', 'sql', 'design'],
    likes: 34,
  },
];

export const mockComments: Comment[] = [
  {
    id: 'c1',
    postId: '1',
    author: 'John Doe',
    content: 'Great article! Very helpful for understanding hooks.',
    date: Date.now() - 3600000,
    parentId: null,
  },
  {
    id: 'c2',
    postId: '1',
    author: 'Jane Smith',
    content: 'Thanks for sharing this. The examples are clear.',
    date: Date.now() - 7200000,
    parentId: null,
  },
  {
    id: 'c3',
    postId: '1',
    author: 'Bob Wilson',
    content: 'I agree! This helped me a lot.',
    date: Date.now() - 1800000,
    parentId: 'c1',
  },
  {
    id: 'c4',
    postId: '2',
    author: 'Emily Davis',
    content: 'TypeScript can be tricky at first, but this guide makes it easier.',
    date: Date.now() - 5400000,
    parentId: null,
  },
  {
    id: 'c5',
    postId: '3',
    author: 'Michael Chen',
    content: 'Excellent introduction to ML! Looking forward to more.',
    date: Date.now() - 9000000,
    parentId: null,
  },
];
