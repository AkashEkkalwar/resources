import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Use a file database in the project root
const dbPath = path.resolve(process.cwd(), 'vjit.db');
const db = new Database(dbPath);

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    mobile TEXT UNIQUE,
    password TEXT,
    name TEXT,
    branch TEXT,
    year INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS resources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    branch TEXT,
    semester INTEGER,
    subject TEXT,
    type TEXT, -- 'Class Notes', 'Subject Notes', 'Programming Notes', 'Placement Tips'
    file_path TEXT,
    file_size INTEGER,
    uploaded_by INTEGER,
    uploaded_by_name TEXT,
    downloads INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(uploaded_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS upvotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    resource_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, resource_id),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY(resource_id) REFERENCES resources(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    logo TEXT,
    ctc TEXT
  );

  CREATE TABLE IF NOT EXISTS placement_experiences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER,
    user_id INTEGER,
    student_name TEXT,
    student_branch TEXT,
    student_year TEXT,
    role TEXT,
    ctc TEXT,
    timeline_ot TEXT,
    timeline_interview TEXT,
    timeline_hr TEXT,
    timeline_joining TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
  );
`);

// Helper to seed data if empty
const seedDatabase = () => {
  // Check if companies exist
  const companyCount = db.prepare('SELECT COUNT(*) as count FROM companies').get().count;
  if (companyCount === 0) {
    const insertCompany = db.prepare('INSERT INTO companies (name, logo, ctc) VALUES (?, ?, ?)');
    insertCompany.run('Google', 'G', '32.5 LPA');
    insertCompany.run('Microsoft', 'MS', '44 LPA');
    insertCompany.run('Amazon', 'AZ', '28 LPA');
    insertCompany.run('TCS', 'TCS', '3.6 LPA');
    insertCompany.run('Cognizant', 'CTS', '4.0 LPA');
    insertCompany.run('Accenture', 'ACN', '4.5 LPA');
    insertCompany.run('Infosys', 'INF', '3.6 LPA');
    insertCompany.run('Salesforce', 'SF', '36 LPA');
    insertCompany.run('Oracle', 'ORCL', '18 LPA');
    insertCompany.run('Capgemini', 'CAP', '4.0 LPA');
  }

  // Check if resources exist
  const resourceCount = db.prepare('SELECT COUNT(*) as count FROM resources').get().count;
  if (resourceCount === 0) {
    const insertResource = db.prepare(`
      INSERT INTO resources (title, branch, semester, subject, type, file_path, file_size, uploaded_by, uploaded_by_name, downloads)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Add some sample mock resources (we can mock PDF paths)
    insertResource.run(
      'C Programming Complete Hand-written Notes',
      'CSE',
      1,
      'Programming for Problem Solving',
      'Class Notes',
      '/uploads/c_notes_sample.pdf',
      1024 * 1024 * 2.5, // 2.5 MB
      null,
      'System Admin',
      42
    );

    insertResource.run(
      'Data Structures Lecture Notes & Cheat Sheet',
      'CSE',
      3,
      'Data Structures',
      'Subject Notes',
      '/uploads/ds_cheat_sheet.pdf',
      1024 * 1024 * 1.2, // 1.2 MB
      null,
      'System Admin',
      128
    );

    insertResource.run(
      'Python Programming Language Basics',
      'CSE (AI & ML)',
      3,
      'Python Programming',
      'Programming Notes',
      '/uploads/python_basics.pdf',
      1024 * 512, // 512 KB
      null,
      'Rohit Kumar',
      85
    );

    insertResource.run(
      'DBMS SQL Queries Cheatsheet for Placements',
      'CSE (Data Science)',
      4,
      'Database Management Systems',
      'Placement Tips',
      '/uploads/dbms_sql_cheatsheet.pdf',
      1024 * 1024 * 1.8,
      null,
      'Anjali Sharma',
      250
    );

    insertResource.run(
      'Analog Communications Lab Manual & Practice Questions',
      'ECE',
      4,
      'Analog Communications',
      'Class Notes',
      '/uploads/ece_ac_lab_manual.pdf',
      1024 * 1024 * 3.1,
      null,
      'Kiran Rao',
      14
    );

    insertResource.run(
      'Electric Circuits Theorems & Formulas',
      'EEE',
      3,
      'Electric Circuits',
      'Subject Notes',
      '/uploads/eee_circuits_notes.pdf',
      1024 * 850,
      null,
      'Vikram Reddy',
      31
    );
  }

  // Check if placement experiences exist
  const experienceCount = db.prepare('SELECT COUNT(*) as count FROM placement_experiences').get().count;
  if (experienceCount === 0) {
    const googleId = db.prepare('SELECT id FROM companies WHERE name = ?').get('Google').id;
    const tcsId = db.prepare('SELECT id FROM companies WHERE name = ?').get('TCS').id;
    const msId = db.prepare('SELECT id FROM companies WHERE name = ?').get('Microsoft').id;

    const insertExp = db.prepare(`
      INSERT INTO placement_experiences (company_id, student_name, student_branch, student_year, role, ctc, timeline_ot, timeline_interview, timeline_hr, timeline_joining)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertExp.run(
      googleId,
      'Pranay Goud',
      'CSE (AI & ML)',
      '2025',
      'Software Engineer Graduate',
      '32.5 LPA',
      'Online test consisted of 2 medium-hard DSA questions (graphs and dynamic programming) on HackerEarth. Speed and passing all test cases is crucial. Around 15 students cleared out of 500.',
      'Had 3 technical interview rounds. Round 1: Array manipulation + hashmap optimization. Round 2: Harder tree-based question (lowest common ancestor variations). Round 3: System design basics + API rate limiting. Be very clear in your voice, dry run code on a shared docs tool.',
      'HR round was general behavioral questions. Focus on "Googlyness", teamwork, handling failures, and project challenges. "Tell me about a time you had a conflict in a group project" was asked.',
      'Received the offer letter in April 2025, joined as a SWE Graduate in July. Experience is fantastic, very supportive peer learning and great campus facilities.'
    );

    insertExp.run(
      tcsId,
      'Sowmya Yadav',
      'ECE',
      '2025',
      'Systems Engineer (Ninja)',
      '3.6 LPA',
      'NQT test with Cognitive Skills, Programming Logic, and 2 Coding questions (1 easy matrix manipulation, 1 string manipulation). General aptitude was simple but time-restricted.',
      'One face-to-face interview combining Technical, Managerial, and HR. Asked about my final year project, basic C programming concepts, and OOPS. Also difference between microprocessor and microcontroller.',
      'HR questions: Are you willing to relocate? Can you work in night shifts? Basic background verification checks.',
      'Got joining letter in Sept 2025. Standard training at TCS Trivandrum phase was excellent.'
    );

    insertExp.run(
      msId,
      'Rahul Verma',
      'CSE',
      '2024',
      'Software Engineer',
      '44 LPA',
      'Online test on Codility. 3 questions in 110 minutes. Topics: Greedy algorithms, string parsing, and complex array sorting. Code must be clean and highly optimized.',
      '4 rounds. 3 coding + 1 system design / behavioral. They test deep DSA: Trie node implementation, graph coloring, and caching strategies (LRU Cache). You must explain your thought process at every step.',
      'Managerial round discussing resume projects, cloud scaling, and collaborative work culture. Be humble and show a growth mindset.',
      'Offer extended in December 2023. Joined Redmond team remotely first then relocated. Great benefits and learning.'
    );
  }

  // Create public/uploads directory if not exists
  const uploadDir = path.resolve(process.cwd(), 'public/uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    // Write a small dummy file for testing download endpoints
    fs.writeFileSync(path.join(uploadDir, 'c_notes_sample.pdf'), 'Dummy PDF file content representing C notes');
    fs.writeFileSync(path.join(uploadDir, 'ds_cheat_sheet.pdf'), 'Dummy PDF file content representing DS cheat sheet');
    fs.writeFileSync(path.join(uploadDir, 'python_basics.pdf'), 'Dummy PDF file content representing Python basics');
    fs.writeFileSync(path.join(uploadDir, 'dbms_sql_cheatsheet.pdf'), 'Dummy PDF file content representing DBMS SQL cheatsheet');
    fs.writeFileSync(path.join(uploadDir, 'ece_ac_lab_manual.pdf'), 'Dummy PDF file content representing ECE AC lab manual');
    fs.writeFileSync(path.join(uploadDir, 'eee_circuits_notes.pdf'), 'Dummy PDF file content representing EEE circuits notes');
  }
};

// Execute seeding
seedDatabase();

export default db;
