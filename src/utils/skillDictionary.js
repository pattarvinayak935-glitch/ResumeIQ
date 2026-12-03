/**
 * Extendable Skill Dictionary for ResumeIQ.
 *
 * Each skill contains:
 * - name: Display label shown in UI badges and reports
 * - category: Skill group name
 * - aliases: Lowercase keywords or abbreviations used during matching
 * - caseSensitiveTokens: Optional tokens that must match exact casing (e.g. "R", "Go")
 *   so common English words like "go" or single letters do not cause false positives.
 */

export const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Database',
  'Tools',
  'Data & AI',
];

export const SKILL_DICTIONARY = [
  // Programming Languages
  {
    name: 'Java',
    category: 'Programming Languages',
    aliases: ['java', 'core java', 'java se', 'java ee'],
  },
  {
    name: 'Python',
    category: 'Programming Languages',
    aliases: ['python', 'python3', 'python 3'],
  },
  {
    name: 'C',
    category: 'Programming Languages',
    aliases: ['c language', 'c programming', 'ansi c'],
    // Match standalone "C" (uppercase) or "c" when written as "C/C++"
    caseSensitiveTokens: ['C'],
  },
  {
    name: 'C++',
    category: 'Programming Languages',
    aliases: ['c++', 'cpp'],
  },
  {
    name: 'C#',
    category: 'Programming Languages',
    aliases: ['c#', 'csharp', 'c sharp'],
  },
  {
    name: 'JavaScript',
    category: 'Programming Languages',
    aliases: ['javascript', 'js', 'ecmascript', 'es6', 'es2015'],
  },
  {
    name: 'TypeScript',
    category: 'Programming Languages',
    aliases: ['typescript', 'ts'],
  },
  {
    name: 'PHP',
    category: 'Programming Languages',
    aliases: ['php'],
  },
  {
    name: 'Ruby',
    category: 'Programming Languages',
    aliases: ['ruby', 'ruby on rails'],
  },
  {
    name: 'Go',
    category: 'Programming Languages',
    aliases: ['golang', 'go language', 'go programming'],
    caseSensitiveTokens: ['Go'],
  },
  {
    name: 'Kotlin',
    category: 'Programming Languages',
    aliases: ['kotlin'],
  },
  {
    name: 'Swift',
    category: 'Programming Languages',
    aliases: ['swift', 'swiftui'],
  },
  {
    name: 'R',
    category: 'Programming Languages',
    aliases: ['r programming', 'r language', 'rstudio'],
    caseSensitiveTokens: ['R'],
  },

  // Frontend
  {
    name: 'HTML',
    category: 'Frontend',
    aliases: ['html', 'html5'],
  },
  {
    name: 'CSS',
    category: 'Frontend',
    aliases: ['css', 'css3', 'scss', 'sass'],
  },
  {
    name: 'React',
    category: 'Frontend',
    aliases: ['react', 'reactjs', 'react.js', 'react hooks'],
  },
  {
    name: 'Angular',
    category: 'Frontend',
    aliases: ['angular', 'angularjs'],
  },
  {
    name: 'Vue',
    category: 'Frontend',
    aliases: ['vue', 'vuejs', 'vue.js'],
  },
  {
    name: 'Bootstrap',
    category: 'Frontend',
    aliases: ['bootstrap'],
  },
  {
    name: 'Tailwind CSS',
    category: 'Frontend',
    aliases: ['tailwind', 'tailwind css', 'tailwindcss'],
  },
  {
    name: 'Next.js',
    category: 'Frontend',
    aliases: ['next.js', 'nextjs'],
  },
  {
    name: 'Responsive Design',
    category: 'Frontend',
    aliases: [
      'responsive design',
      'responsive web design',
      'responsive ui',
      'mobile-first',
      'media queries',
    ],
  },

  // Backend
  {
    name: 'Node.js',
    category: 'Backend',
    aliases: ['node.js', 'nodejs', 'node js'],
  },
  {
    name: 'Express',
    category: 'Backend',
    aliases: ['express', 'expressjs', 'express.js'],
  },
  {
    name: 'Django',
    category: 'Backend',
    aliases: ['django'],
  },
  {
    name: 'Flask',
    category: 'Backend',
    aliases: ['flask'],
  },
  {
    name: 'Spring Boot',
    category: 'Backend',
    aliases: ['spring boot', 'springboot'],
  },
  {
    name: 'REST API',
    category: 'Backend',
    aliases: ['rest api', 'rest apis', 'restful api', 'restful apis', 'restful'],
  },
  {
    name: 'GraphQL',
    category: 'Backend',
    aliases: ['graphql'],
  },
  {
    name: 'Authentication',
    category: 'Backend',
    aliases: ['authentication', 'oauth', 'jwt', 'json web token', 'rbac'],
  },
  {
    name: 'Server Development',
    category: 'Backend',
    aliases: [
      'server development',
      'backend development',
      'server-side',
      'microservices',
    ],
  },

  // Database
  {
    name: 'MySQL',
    category: 'Database',
    aliases: ['mysql'],
  },
  {
    name: 'SQL',
    category: 'Database',
    aliases: ['sql', 'structured query language', 'tsql', 'pl/sql'],
  },
  {
    name: 'PostgreSQL',
    category: 'Database',
    aliases: ['postgresql', 'postgres'],
  },
  {
    name: 'MongoDB',
    category: 'Database',
    aliases: ['mongodb', 'mongo'],
  },
  {
    name: 'Firebase',
    category: 'Database',
    aliases: ['firebase', 'firestore'],
  },
  {
    name: 'Redis',
    category: 'Database',
    aliases: ['redis'],
  },
  {
    name: 'Database Design',
    category: 'Database',
    aliases: ['database design', 'schema design', 'dbms', 'rdbms', 'data modeling'],
  },

  // Tools
  {
    name: 'Git',
    category: 'Tools',
    aliases: ['git', 'version control'],
  },
  {
    name: 'GitHub',
    category: 'Tools',
    aliases: ['github', 'github actions'],
  },
  {
    name: 'VS Code',
    category: 'Tools',
    aliases: ['vs code', 'vscode', 'visual studio code'],
  },
  {
    name: 'Docker',
    category: 'Tools',
    aliases: ['docker', 'containers', 'containerization'],
  },
  {
    name: 'Linux',
    category: 'Tools',
    aliases: ['linux', 'ubuntu', 'bash', 'shell scripting'],
  },
  {
    name: 'Postman',
    category: 'Tools',
    aliases: ['postman'],
  },
  {
    name: 'Figma',
    category: 'Tools',
    aliases: ['figma'],
  },
  {
    name: 'AWS',
    category: 'Tools',
    aliases: ['aws', 'amazon web services'],
  },

  // Data & AI
  {
    name: 'Machine Learning',
    category: 'Data & AI',
    aliases: ['machine learning', 'ml', 'scikit-learn', 'sklearn'],
  },
  {
    name: 'Data Analysis',
    category: 'Data & AI',
    aliases: ['data analysis', 'data analytics', 'exploratory data analysis'],
  },
  {
    name: 'Pandas',
    category: 'Data & AI',
    aliases: ['pandas'],
  },
  {
    name: 'NumPy',
    category: 'Data & AI',
    aliases: ['numpy'],
  },
  {
    name: 'TensorFlow',
    category: 'Data & AI',
    aliases: ['tensorflow'],
  },
  {
    name: 'PyTorch',
    category: 'Data & AI',
    aliases: ['pytorch'],
  },
  {
    name: 'Power BI',
    category: 'Data & AI',
    aliases: ['power bi', 'powerbi'],
  },
  {
    name: 'Excel',
    category: 'Data & AI',
    aliases: ['excel', 'microsoft excel', 'ms excel'],
  },
];

/**
 * Sample Job Description inserted ONLY when the user explicitly clicks
 * "Insert Example Job Description".
 */
export const SAMPLE_JOB_DESCRIPTION = {
  jobTitle: 'Frontend Developer Intern',
  company: 'BrightStack Labs',
  description: `We are looking for a motivated Frontend Developer Intern to join our product engineering team.

Responsibilities:
- Build responsive, accessible web interfaces using HTML, CSS, JavaScript, and React.
- Collaborate with backend engineers to integrate REST API endpoints cleanly.
- Use Git and GitHub for version control, pull requests, and code reviews.
- Debug layout and state management issues in VS Code and browser developer tools.

Required Skills:
- Strong fundamentals in HTML, CSS, and JavaScript (ES6+).
- Hands-on experience with React and responsive design principles.
- Familiarity with Git, REST API integration, and Postman.

Nice to Have:
- Exposure to Node.js, Firebase, or Figma.`,
};
