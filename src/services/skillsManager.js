/**
 * CSE Skills Management System
 * 
 * Defines and manages all available CSE skills and domains
 * Users can add, edit, and manage their skills
 * 
 * @module skillsManager
 */

// ============================================================================
// Default Skills Database
// ============================================================================

export const DEFAULT_SKILLS = [
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    icon: '🧮',
    description: 'Learn arrays, linked lists, trees, graphs, sorting, searching',
    topics: [
      'Arrays and Vectors',
      'Linked Lists',
      'Stacks and Queues',
      'Trees and Graphs',
      'Hash Tables',
      'Sorting Algorithms',
      'Searching Algorithms',
      'Dynamic Programming',
      'Recursion',
      'Complexity Analysis'
    ],
    color: '#3498db'
  },
  {
    id: 'dbms',
    name: 'Database Management Systems',
    icon: '🗄️',
    description: 'Master SQL, database design, normalization, transactions',
    topics: [
      'Relational Model',
      'SQL Queries',
      'Database Design',
      'Normalization',
      'Transactions',
      'Indexing',
      'Query Optimization',
      'Joins and Subqueries',
      'Stored Procedures',
      'Backup and Recovery'
    ],
    color: '#e74c3c'
  },
  {
    id: 'os',
    name: 'Operating Systems',
    icon: '⚙️',
    description: 'Understand processes, threads, memory management, scheduling',
    topics: [
      'Process Management',
      'Threads and Concurrency',
      'Memory Management',
      'Virtual Memory',
      'File Systems',
      'I/O Management',
      'Deadlocks',
      'CPU Scheduling',
      'Synchronization',
      'Security'
    ],
    color: '#2ecc71'
  },
  {
    id: 'javascript',
    name: 'JavaScript Programming',
    icon: '✨',
    description: 'Learn modern ES2022+ JavaScript, async programming, DOM',
    topics: [
      'Variables and Types',
      'Functions and Closures',
      'Async/Await',
      'Promises',
      'DOM Manipulation',
      'Event Handling',
      'ES6 Classes',
      'Modules',
      'Regular Expressions',
      'Testing'
    ],
    color: '#f39c12'
  },
  {
    id: 'web-dev',
    name: 'Web Development',
    icon: '🌐',
    description: 'Build full-stack web applications with React, Node.js',
    topics: [
      'HTML & CSS',
      'React Fundamentals',
      'State Management',
      'Hooks',
      'Node.js',
      'Express.js',
      'REST APIs',
      'Authentication',
      'Deployment',
      'Performance'
    ],
    color: '#9b59b6'
  },
  {
    id: 'networks',
    name: 'Computer Networks',
    icon: '🌐',
    description: 'Explore networking protocols, layers, security, and architectures',
    topics: [
      'OSI Model',
      'TCP/IP Protocol Suite',
      'HTTP/HTTPS',
      'DNS',
      'IP Addressing',
      'Routing Algorithms',
      'Network Security',
      'Firewalls',
      'VPN',
      'Socket Programming'
    ],
    color: '#16a085'
  },
  {
    id: 'compiler',
    name: 'Compiler Design',
    icon: '⚡',
    description: 'Learn lexical analysis, parsing, code generation, optimization',
    topics: [
      'Lexical Analysis',
      'Parsing Techniques',
      'Syntax Analysis',
      'Semantic Analysis',
      'Intermediate Code Generation',
      'Code Optimization',
      'Symbol Tables',
      'Error Handling',
      'Machine Code Generation',
      'Compiler Tools'
    ],
    color: '#c0392b'
  },
  {
    id: 'se',
    name: 'Software Engineering',
    icon: '🛠️',
    description: 'Master SDLC, design patterns, testing, and project management',
    topics: [
      'SDLC Models',
      'Requirement Analysis',
      'System Design',
      'Design Patterns',
      'Testing Methods',
      'Quality Assurance',
      'Version Control',
      'Agile Methodology',
      'DevOps',
      'Technical Debt'
    ],
    color: '#d35400'
  },
  {
    id: 'cloud',
    name: 'Cloud Computing',
    icon: '☁️',
    description: 'Learn AWS, Azure, GCP, containerization, and microservices',
    topics: [
      'Cloud Models (IaaS, PaaS, SaaS)',
      'AWS Basics',
      'Azure Services',
      'Google Cloud Platform',
      'Docker & Containers',
      'Kubernetes',
      'Serverless Computing',
      'Cloud Storage',
      'CI/CD Pipelines',
      'Infrastructure as Code'
    ],
    color: '#27ae60'
  },
  {
    id: 'mobile',
    name: 'Mobile App Development',
    icon: '📱',
    description: 'Build mobile applications for Android, iOS, and cross-platform',
    topics: [
      'React Native',
      'Flutter',
      'Android Development',
      'iOS Development',
      'Mobile UI/UX',
      'Push Notifications',
      'Offline Sync',
      'Mobile Security',
      'Performance Optimization',
      'App Distribution'
    ],
    color: '#8e44ad'
  },
  {
    id: 'ml',
    name: 'Machine Learning',
    icon: '🤖',
    description: 'Understand ML algorithms, deep learning, and AI applications',
    topics: [
      'Supervised Learning',
      'Unsupervised Learning',
      'Regression & Classification',
      'Neural Networks',
      'Deep Learning',
      'Natural Language Processing',
      'Computer Vision',
      'Model Training',
      'Feature Engineering',
      'Deployment & Scalability'
    ],
    color: '#2980b9'
  },
  {
    id: 'projects',
    name: 'Project Guidance',
    icon: '📋',
    description: 'Get help with software engineering projects and system design',
    topics: [
      'Project Planning',
      'System Design',
      'Architecture',
      'Design Patterns',
      'Code Review',
      'Testing Strategy',
      'Documentation',
      'Version Control',
      'DevOps',
      'Scaling'
    ],
    color: '#1abc9c'
  }
];

// ============================================================================
// Skills Storage Management
// ============================================================================

const SKILLS_STORAGE_KEY = 'cse_mentor_skills';
const CUSTOM_SKILLS_STORAGE_KEY = 'cse_mentor_custom_skills';

/**
 * Get all available skills (default + custom)
 * 
 * @returns {Array} Array of all skill objects
 */
export function getAllSkills() {
  const customSkills = getCustomSkills();
  return [...DEFAULT_SKILLS, ...customSkills];
}

/**
 * Get default skills only
 */
export function getDefaultSkills() {
  return [...DEFAULT_SKILLS];
}

/**
 * Get custom skills added by user
 */
export function getCustomSkills() {
  try {
    const custom = localStorage.getItem(CUSTOM_SKILLS_STORAGE_KEY);
    return custom ? JSON.parse(custom) : [];
  } catch (error) {
    console.error('Error loading custom skills:', error);
    return [];
  }
}

/**
 * Get single skill by ID
 */
export function getSkillById(skillId) {
  return getAllSkills().find(skill => skill.id === skillId);
}

/**
 * Add new custom skill
 * 
 * @param {Object} skill - Skill object
 * @returns {Object} Created skill with generated ID
 */
export function addCustomSkill(skill) {
  const customSkills = getCustomSkills();
  
  const newSkill = {
    id: `custom_${Date.now()}`,
    name: skill.name,
    icon: skill.icon || '📚',
    description: skill.description || '',
    topics: skill.topics || [],
    color: skill.color || '#95a5a6',
    isCustom: true
  };

  customSkills.push(newSkill);
  saveCustomSkills(customSkills);
  
  return newSkill;
}

/**
 * Update custom skill
 */
export function updateCustomSkill(skillId, updates) {
  const customSkills = getCustomSkills();
  const index = customSkills.findIndex(s => s.id === skillId);
  
  if (index === -1) {
    throw new Error(`Skill ${skillId} not found`);
  }

  customSkills[index] = { ...customSkills[index], ...updates };
  saveCustomSkills(customSkills);
  
  return customSkills[index];
}

/**
 * Delete custom skill
 */
export function deleteCustomSkill(skillId) {
  const customSkills = getCustomSkills();
  const filtered = customSkills.filter(s => s.id !== skillId);
  saveCustomSkills(filtered);
  
  return true;
}

/**
 * Add topic to skill
 */
export function addTopicToSkill(skillId, topic) {
  if (skillId.startsWith('custom_')) {
    return updateCustomSkill(skillId, {
      topics: [...(getSkillById(skillId).topics || []), topic]
    });
  } else {
    // Can't modify default skills in storage, but this shows the concept
    throw new Error('Cannot modify default skills. Create a custom skill instead.');
  }
}

/**
 * Remove topic from skill
 */
export function removeTopicFromSkill(skillId, topic) {
  const skill = getSkillById(skillId);
  const updatedTopics = skill.topics.filter(t => t !== topic);
  
  if (skillId.startsWith('custom_')) {
    return updateCustomSkill(skillId, { topics: updatedTopics });
  } else {
    throw new Error('Cannot modify default skills');
  }
}

/**
 * Save custom skills to storage
 */
function saveCustomSkills(skills) {
  try {
    localStorage.setItem(CUSTOM_SKILLS_STORAGE_KEY, JSON.stringify(skills));
    return true;
  } catch (error) {
    console.error('Error saving custom skills:', error);
    return false;
  }
}

/**
 * Get user's selected/active skills
 */
export function getActiveSkills() {
  try {
    const active = localStorage.getItem('cse_mentor_active_skills');
    return active ? JSON.parse(active) : ['dsa', 'dbms']; // Default skills
  } catch (error) {
    console.error('Error loading active skills:', error);
    return ['dsa', 'dbms'];
  }
}

/**
 * Set user's active skills
 */
export function setActiveSkills(skillIds) {
  try {
    localStorage.setItem('cse_mentor_active_skills', JSON.stringify(skillIds));
    return true;
  } catch (error) {
    console.error('Error saving active skills:', error);
    return false;
  }
}

/**
 * Export skills data as JSON
 */
export function exportSkillsAsJSON() {
  const allSkills = getAllSkills();
  const activeSkills = getActiveSkills();
  
  return {
    exportDate: new Date().toISOString(),
    version: '1.0',
    totalSkills: allSkills.length,
    activeSkills,
    skills: allSkills
  };
}

/**
 * Import skills from JSON
 */
export function importSkillsFromJSON(jsonData) {
  try {
    const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
    
    if (data.skills && Array.isArray(data.skills)) {
      // Extract custom skills (those with isCustom: true)
      const customSkills = data.skills.filter(s => s.isCustom);
      saveCustomSkills(customSkills);
    }
    
    if (data.activeSkills && Array.isArray(data.activeSkills)) {
      setActiveSkills(data.activeSkills);
    }
    
    return { success: true, message: 'Skills imported successfully' };
  } catch (error) {
    console.error('Error importing skills:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Reset skills to default
 */
export function resetSkillsToDefault() {
  try {
    localStorage.removeItem(CUSTOM_SKILLS_STORAGE_KEY);
    setActiveSkills(['dsa', 'dbms']);
    return true;
  } catch (error) {
    console.error('Error resetting skills:', error);
    return false;
  }
}

/**
 * Search skills by name or topic
 */
export function searchSkills(query) {
  const allSkills = getAllSkills();
  const lowerQuery = query.toLowerCase();
  
  return allSkills.filter(skill =>
    skill.name.toLowerCase().includes(lowerQuery) ||
    skill.description.toLowerCase().includes(lowerQuery) ||
    skill.topics.some(topic => topic.toLowerCase().includes(lowerQuery))
  );
}

export default {
  DEFAULT_SKILLS,
  getAllSkills,
  getDefaultSkills,
  getCustomSkills,
  getSkillById,
  addCustomSkill,
  updateCustomSkill,
  deleteCustomSkill,
  addTopicToSkill,
  removeTopicFromSkill,
  getActiveSkills,
  setActiveSkills,
  exportSkillsAsJSON,
  importSkillsFromJSON,
  resetSkillsToDefault,
  searchSkills
};
