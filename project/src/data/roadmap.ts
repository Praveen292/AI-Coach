export interface RoadmapLevel {
  level: number;
  title: string;
  description: string;
  topics: string[];
  category: 'Aptitude' | 'Programming' | 'Problem Solving' | 'DSA' | 'Core CS' | 'System Design' | 'Assessment';
}

export const roadmap: RoadmapLevel[] = [
  {
    level: 1,
    title: 'Aptitude Fundamentals',
    description: 'Build a strong foundation in quantitative aptitude covering all essential topics for placement tests.',
    topics: ['Quantitative Aptitude', 'Percentages', 'Profit & Loss', 'Ratio', 'Average', 'Time & Work', 'Time Speed Distance', 'Simple Interest', 'Compound Interest', 'Number Systems', 'HCF/LCM', 'Basic Probability', 'Basic Data Interpretation'],
    category: 'Aptitude',
  },
  {
    level: 2,
    title: 'Advanced Aptitude',
    description: 'Master advanced aptitude topics including logical reasoning, puzzles, and complex problem-solving.',
    topics: ['Permutations', 'Combinations', 'Probability', 'Advanced DI', 'Logical Reasoning', 'Puzzles', 'Sequences', 'Coding-Decoding', 'Syllogisms', 'Blood Relations', 'Clocks', 'Calendars', 'Advanced Quantitative Aptitude'],
    category: 'Aptitude',
  },
  {
    level: 3,
    title: 'Programming Foundation',
    description: 'Learn your chosen programming language from basics to intermediate level with hands-on practice.',
    topics: ['Syntax', 'Variables', 'Data Types', 'Operators', 'Input/Output', 'Conditions', 'Loops', 'Functions', 'Arrays', 'Strings', 'Pointers/References', 'OOP Basics', 'Error Handling', 'Standard Library'],
    category: 'Programming',
  },
  {
    level: 4,
    title: 'Problem Solving',
    description: 'Develop algorithmic thinking and problem decomposition skills essential for coding interviews.',
    topics: ['Problem Decomposition', 'Algorithmic Thinking', 'Pseudocode', 'Time Complexity', 'Space Complexity', 'Debugging', 'Edge Cases', 'I/O Handling', 'Pattern Recognition', 'Brute Force', 'Optimization', 'Testing'],
    category: 'Problem Solving',
  },
  {
    level: 5,
    title: 'DSA Fundamentals',
    description: 'Master core data structures and algorithms including arrays, strings, hashing, and searching.',
    topics: ['Arrays', 'Strings', 'Hashing', 'Two Pointers', 'Sliding Window', 'Prefix Sum', 'Sorting', 'Binary Search', 'Linked List', 'Stack', 'Queue'],
    category: 'DSA',
  },
  {
    level: 6,
    title: 'Advanced DSA',
    description: 'Tackle advanced data structures and algorithmic techniques for complex interview problems.',
    topics: ['Recursion', 'Backtracking', 'Trees', 'Binary Search Tree', 'Heap', 'Priority Queue', 'Greedy', 'Graphs', 'BFS', 'DFS', 'Dynamic Programming', 'Trie', 'Bit Manipulation', 'Intervals'],
    category: 'DSA',
  },
  {
    level: 7,
    title: 'Core CS - Part 1',
    description: 'Understand database management systems and operating systems fundamentals.',
    topics: ['DBMS', 'SQL', 'Normalization', 'Transactions', 'Indexing', 'Joins', 'OS Processes', 'Threads', 'CPU Scheduling', 'Memory Management'],
    category: 'Core CS',
  },
  {
    level: 8,
    title: 'Core CS - Part 2',
    description: 'Master computer networks, computer organization, and object-oriented programming.',
    topics: ['Computer Networks', 'OSI Model', 'TCP/UDP', 'Protocols', 'Computer Organization', 'CPU Architecture', 'Memory Hierarchy', 'Pipelining', 'OOP Principles', 'Design Patterns'],
    category: 'Core CS',
  },
  {
    level: 9,
    title: 'System Design',
    description: 'Learn to design scalable systems with proper architecture, caching, and distributed patterns.',
    topics: ['Scalability', 'Caching', 'Load Balancing', 'CDNs', 'Databases', 'Replication', 'Sharding', 'Message Queues', 'CAP Theorem', 'Consistency', 'Availability', 'Fault Tolerance', 'Microservices', 'API Design', 'Architecture'],
    category: 'System Design',
  },
  {
    level: 10,
    title: 'Assessment & Mock Interviews',
    description: 'Test your readiness with comprehensive assessments and realistic mock interviews.',
    topics: ['Aptitude Assessment', 'DSA Assessment', 'Core CS Assessment', 'Technical Interview', 'Mock Interview', 'Placement Readiness'],
    category: 'Assessment',
  },
];

export const programmingLanguages = ['Python', 'C', 'C++', 'Java', 'JavaScript'];

export const targetRoles = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Analyst',
  'Other',
];

export const experienceLevels = ['Beginner', 'Intermediate', 'Advanced'];
export const knowledgeLevels = ['Yes', 'No', 'Somewhat'];
