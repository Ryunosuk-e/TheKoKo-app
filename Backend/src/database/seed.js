const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function seed() {
  console.log('🌱 Starting UniLearn Database Seeding...');

  try {
    // Clear existing data (in dependency order)
    await db.query(`
      TRUNCATE TABLE 
        assessment_questions,
        topic_assessments,
        notifications,
        bookmarks,
        resource_approvals,
        resource_submissions,
        resource_topics,
        resources,
        topics,
        learning_modules,
        course_outlines,
        courses,
        users,
        departments,
        universities
      RESTART IDENTITY CASCADE;
    `);

    // 1. UNIVERSITIES
    console.log('📍 Seeding Universities...');
    const universitiesData = [
      {
        name: 'University of Lagos',
        code: 'UNILAG',
        location: 'Akoka, Yaba, Lagos State',
        website_url: 'https://unilag.edu.ng',
        logo_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=300&q=80',
        description: 'First generation Nigerian federal research university established in 1962, renowned for excellence in sciences, arts, and engineering.'
      },
      {
        name: 'University of Ibadan',
        code: 'UI',
        location: 'Ibadan, Oyo State',
        website_url: 'https://ui.edu.ng',
        logo_url: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=300&q=80',
        description: "Nigeria's premier university founded in 1948, celebrated for high academic standards and extensive postgraduate research."
      },
      {
        name: 'Obafemi Awolowo University',
        code: 'OAU',
        location: 'Ile-Ife, Osun State',
        website_url: 'https://oauife.edu.ng',
        logo_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=300&q=80',
        description: 'Leading federal university renowned for engineering, computer science, medicine, and vibrant student learning culture.'
      },
      {
        name: 'Federal University of Technology Akure',
        code: 'FUTA',
        location: 'Akure, Ondo State',
        website_url: 'https://futa.edu.ng',
        logo_url: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=300&q=80',
        description: 'Specialized federal technology institution pioneering applied engineering, computing, and technological innovation.'
      },
      {
        name: 'Covenant University',
        code: 'CU',
        location: 'Ota, Ogun State',
        website_url: 'https://covenantuniversity.edu.ng',
        logo_url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=300&q=80',
        description: 'Top-ranked private university in Nigeria leading in research impact, computer science, and leadership development.'
      },
      {
        name: 'Ahmadu Bello University',
        code: 'ABU',
        location: 'Zaria, Kaduna State',
        website_url: 'https://abu.edu.ng',
        logo_url: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=300&q=80',
        description: 'Extensive federal research university in Northern Nigeria established in 1962 with massive academic contributions.'
      }
    ];

    const univMap = {};
    for (const u of universitiesData) {
      const res = await db.query(
        `INSERT INTO universities (name, code, location, website_url, logo_url, description) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, code`,
        [u.name, u.code, u.location, u.website_url, u.logo_url, u.description]
      );
      univMap[u.code] = res.rows[0].id;
    }

    // 2. DEPARTMENTS
    console.log('🏛️ Seeding Departments...');
    const deptMap = {};
    const depts = [
      { univCode: 'UNILAG', name: 'Computer Science', code: 'CSC' },
      { univCode: 'UNILAG', name: 'Electrical & Electronics Engineering', code: 'EEE' },
      { univCode: 'UNILAG', name: 'Economics', code: 'ECO' },
      { univCode: 'UI', name: 'Computer Science', code: 'CSC' },
      { univCode: 'UI', name: 'Electrical & Electronics Engineering', code: 'EEE' },
      { univCode: 'OAU', name: 'Computer Science & Engineering', code: 'CSC' },
      { univCode: 'FUTA', name: 'Computer Science', code: 'CSC' },
      { univCode: 'CU', name: 'Computer & Information Sciences', code: 'CIS' }
    ];

    for (const d of depts) {
      const univId = univMap[d.univCode];
      const res = await db.query(
        `INSERT INTO departments (university_id, name, code)
         VALUES ($1, $2, $3) RETURNING id`,
        [univId, d.name, d.code]
      );
      deptMap[`${d.univCode}_${d.code}`] = res.rows[0].id;
    }

    // 3. USERS
    console.log('👥 Seeding Users...');
    const salt = await bcrypt.genSalt(10);
    const defaultPasswordHash = await bcrypt.hash('password123', salt);

    const usersData = [
      {
        full_name: 'UniLearn System Administrator',
        email: 'admin@unilearn.edu.ng',
        role: 'admin',
        univId: univMap['UNILAG'],
        deptId: deptMap['UNILAG_CSC'],
        matric: 'ADM/2026/001',
        level: null,
        bio: 'Central Academic Resource Reviewer & System Administrator for UniLearn.'
      },
      {
        full_name: 'Dr. Babatunde Adeyemi',
        email: 'dr.adeyemi@unilag.edu.ng',
        role: 'lecturer',
        univId: univMap['UNILAG'],
        deptId: deptMap['UNILAG_CSC'],
        matric: 'STF/UL/CSC/104',
        level: null,
        bio: 'Senior Lecturer, Algorithms and Data Structures, University of Lagos.'
      },
      {
        full_name: 'Prof. Ngozi Okonkwo',
        email: 'prof.okonkwo@ui.edu.ng',
        role: 'lecturer',
        univId: univMap['UI'],
        deptId: deptMap['UI_CSC'],
        matric: 'STF/UI/CSC/088',
        level: null,
        bio: 'Professor of Computer Science & Software Systems, University of Ibadan.'
      },
      {
        full_name: 'Femi Alabi',
        email: 'femi.alabi@student.unilag.edu.ng',
        role: 'student',
        univId: univMap['UNILAG'],
        deptId: deptMap['UNILAG_CSC'],
        matric: '190805044',
        level: '300',
        bio: '300 Level Computer Science student passionate about competitive programming and AI.'
      },
      {
        full_name: 'Chidinma Eze',
        email: 'chidinma.eze@student.ui.edu.ng',
        role: 'student',
        univId: univMap['UI'],
        deptId: deptMap['UI_CSC'],
        matric: '20194412',
        level: '200',
        bio: '200 Level Computer Science student exploring data structures and web development.'
      }
    ];

    const userMap = {};
    for (const u of usersData) {
      const res = await db.query(
        `INSERT INTO users (full_name, email, password_hash, role, university_id, department_id, matric_or_staff_no, level, bio)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, email, role`,
        [u.full_name, u.email, defaultPasswordHash, u.role, u.univId, u.deptId, u.matric, u.level, u.bio]
      );
      userMap[u.email] = res.rows[0].id;
    }

    // 4. COURSES
    console.log('📚 Seeding Courses...');
    const coursesData = [
      {
        univCode: 'UNILAG',
        deptCode: 'CSC',
        course_code: 'CSC 301',
        course_title: 'Data Structures and Algorithms',
        credit_units: 3,
        semester: '1st Semester',
        level: '300',
        description: 'Rigorous study of fundamental data structures, algorithm design paradigms, time/space complexity, sorting, searching, trees, graphs, and dynamic programming.'
      },
      {
        univCode: 'UNILAG',
        deptCode: 'CSC',
        course_code: 'CSC 201',
        course_title: 'Computer Programming I (Python & C)',
        credit_units: 3,
        semester: '1st Semester',
        level: '200',
        description: 'Introduction to structured problem solving, algorithm design, control flow, functions, recursion, and object-oriented paradigms using Python and C.'
      },
      {
        univCode: 'UNILAG',
        deptCode: 'CSC',
        course_code: 'CSC 401',
        course_title: 'Artificial Intelligence & Expert Systems',
        credit_units: 3,
        semester: '1st Semester',
        level: '400',
        description: 'Heuristic search techniques, knowledge representation, inference engines, machine learning foundations, natural language processing, and neural networks.'
      },
      {
        univCode: 'UI',
        deptCode: 'CSC',
        course_code: 'CSC 315',
        course_title: 'Operating Systems & System Architecture',
        credit_units: 3,
        semester: '1st Semester',
        level: '300',
        description: 'Process management, concurrency, synchronization, CPU scheduling, memory management, virtual memory paging, file systems, and security.'
      },
      {
        univCode: 'UI',
        deptCode: 'CSC',
        course_code: 'CSC 211',
        course_title: 'Object-Oriented Programming with Java',
        credit_units: 3,
        semester: '1st Semester',
        level: '200',
        description: 'Encapsulation, inheritance, polymorphism, interfaces, exception handling, collections framework, multithreading, and GUI programming in Java.'
      },
      {
        univCode: 'OAU',
        deptCode: 'CSC',
        course_code: 'CSC 301',
        course_title: 'Algorithms & Complexity Analysis',
        credit_units: 3,
        semester: '1st Semester',
        level: '300',
        description: 'Asymptotic notation, divide-and-conquer, dynamic programming, NP-completeness, network flow, and greedy heuristics.'
      }
    ];

    const courseMap = {};
    for (const c of coursesData) {
      const uId = univMap[c.univCode];
      const dId = deptMap[`${c.univCode}_${c.deptCode}`];
      const res = await db.query(
        `INSERT INTO courses (university_id, department_id, course_code, course_title, credit_units, semester, level, description)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [uId, dId, c.course_code, c.course_title, c.credit_units, c.semester, c.level, c.description]
      );
      courseMap[`${c.univCode}_${c.course_code}`] = res.rows[0].id;
    }

    // 5. COURSE OUTLINES, MODULES & TOPICS FOR CSC 301 (UNILAG)
    console.log('📝 Seeding Outlines, Modules & Topics...');
    const csc301Id = courseMap['UNILAG_CSC 301'];
    const adminId = userMap['admin@unilearn.edu.ng'];

    await db.query(
      `INSERT INTO course_outlines (course_id, source_url, version, summary, uploaded_by)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        csc301Id,
        'https://unilag.edu.ng/academics/science/computer-science/curriculum/csc301',
        '2026.1 Official',
        'Approved Senate curriculum for CSC 301: Data Structures & Algorithms covering linear and non-linear data structures, algorithm complexity, tree traversals, and dynamic programming.',
        adminId
      ]
    );

    // Modules for CSC 301
    const m1Res = await db.query(
      `INSERT INTO learning_modules (course_id, module_title, description, order_index)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [csc301Id, 'Module 1: Foundations & Asymptotic Analysis', 'Mathematical analysis of algorithms, Big-O, Omega, and Theta notations.', 1]
    );
    const m1Id = m1Res.rows[0].id;

    const m2Res = await db.query(
      `INSERT INTO learning_modules (course_id, module_title, description, order_index)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [csc301Id, 'Module 2: Linear Data Structures', 'Implementation and trade-offs of Linked Lists, Stacks, Queues, and Deques.', 2]
    );
    const m2Id = m2Res.rows[0].id;

    const m3Res = await db.query(
      `INSERT INTO learning_modules (course_id, module_title, description, order_index)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [csc301Id, 'Module 3: Non-Linear Data Structures (Trees & Graphs)', 'Binary Search Trees, Self-Balancing AVL Trees, Heaps, Graph BFS & DFS.', 3]
    );
    const m3Id = m3Res.rows[0].id;

    const m4Res = await db.query(
      `INSERT INTO learning_modules (course_id, module_title, description, order_index)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [csc301Id, 'Module 4: Advanced Algorithms & Dynamic Programming', 'Greedy paradigms, Divide-and-Conquer, and Dynamic Programming with Memoization.', 4]
    );
    const m4Id = m4Res.rows[0].id;

    // Topics for CSC 301
    const topicsData = [
      {
        courseId: csc301Id,
        moduleId: m1Id,
        title: 'Asymptotic Notations and Algorithm Complexity',
        description: 'Understanding Big-O, Big-Omega, Big-Theta, best-case, average-case, and worst-case time and space complexities.',
        position: 1,
        objectives: 'Evaluate recurrence relations, calculate asymptotic upper bounds, and analyze loop complexity.'
      },
      {
        courseId: csc301Id,
        moduleId: m2Id,
        title: 'Singly and Doubly Linked Lists Implementation',
        description: 'Memory allocation, pointer manipulation, node insertion, deletion, and reversal in linked data structures.',
        position: 2,
        objectives: 'Implement singly and doubly linked lists without memory leaks and compare performance vs dynamic arrays.'
      },
      {
        courseId: csc301Id,
        moduleId: m2Id,
        title: 'Stacks and Queues Applications',
        description: 'LIFO and FIFO data structures, stack-based expression evaluation (infix to postfix), and queue scheduling.',
        position: 3,
        objectives: 'Implement stack using arrays/linked lists, parenthesis matching, and queue simulation.'
      },
      {
        courseId: csc301Id,
        moduleId: m3Id,
        title: 'Binary Search Trees and AVL Self-Balancing Trees',
        description: 'Binary search tree properties, inorder/preorder/postorder traversals, AVL rotations (LL, RR, LR, RL) for O(log n) balance.',
        position: 4,
        objectives: 'Understand BST search, insertion, deletion, and calculate balance factors in AVL trees.'
      },
      {
        courseId: csc301Id,
        moduleId: m3Id,
        title: 'Graph Representation and Traversal (BFS & DFS)',
        description: 'Adjacency matrix vs adjacency list, Breadth-First Search (BFS) using queue, and Depth-First Search (DFS) using recursion/stack.',
        position: 5,
        objectives: 'Represent graphs in code, detect cycles in directed/undirected graphs, and find shortest paths in unweighted graphs.'
      },
      {
        courseId: csc301Id,
        moduleId: m4Id,
        title: 'Dynamic Programming: Memoization and Tabulation',
        description: 'Overlapping subproblems, optimal substructure, top-down memoization vs bottom-up tabulation with classic problems like 0/1 Knapsack.',
        position: 6,
        objectives: 'Identify DP subproblems, write state transitions, and optimize space complexity.'
      }
    ];

    const topicMap = {};
    for (const t of topicsData) {
      const res = await db.query(
        `INSERT INTO topics (course_id, module_id, topic_title, description, position, learning_objectives)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, topic_title`,
        [t.courseId, t.moduleId, t.title, t.description, t.position, t.objectives]
      );
      topicMap[t.title] = res.rows[0].id;
    }

    // Also seed modules & topics for CSC 201 (UNILAG) and CSC 315 (UI)
    const csc201Id = courseMap['UNILAG_CSC 201'];
    const csc201ModRes = await db.query(
      `INSERT INTO learning_modules (course_id, module_title, description, order_index)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [csc201Id, 'Module 1: Structured Programming Foundations', 'Variables, control structures, functions, and memory basics.', 1]
    );
    const csc201TopRes = await db.query(
      `INSERT INTO topics (course_id, module_id, topic_title, description, position, learning_objectives)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [csc201Id, csc201ModRes.rows[0].id, 'Control Flow and Recursive Functions', 'Conditional logic, iteration, recursive base cases, and call stacks.', 1, 'Master recursion and iteration in Python/C.']
    );
    topicMap['Control Flow and Recursive Functions'] = csc201TopRes.rows[0].id;

    // 6. RESOURCES (Videos, Documents, Tutorials, Academic Papers)
    console.log('🌐 Seeding Educational Resources...');
    const lecturerAdeyemiId = userMap['dr.adeyemi@unilag.edu.ng'];

    const resourcesData = [
      // 1. YouTube Video - Approved
      {
        title: 'MIT 6.006: Introduction to Algorithms - Lecture 1: Algorithmic Thinking, Peak Finding',
        description: 'Comprehensive university lecture by MIT Prof. Erik Demaine detailing asymptotic analysis, loop invariants, and algorithmic efficiency.',
        resource_url: 'https://www.youtube.com/watch?v=HtSuA80QTyo',
        resource_type: 'video',
        source_name: 'MIT OpenCourseWare',
        source_type: 'external_discovered',
        status: 'approved',
        relevance_score: 96.50,
        is_from_lecturer: false,
        lecturer_id: null,
        thumbnail_url: 'https://img.youtube.com/vi/HtSuA80QTyo/hqdefault.jpg',
        topicTitle: 'Asymptotic Notations and Algorithm Complexity',
        metadata: {
          duration: '52:43',
          platform: 'YouTube',
          institution: 'MIT',
          instructor: 'Prof. Erik Demaine',
          embedUrl: 'https://www.youtube.com/embed/HtSuA80QTyo'
        }
      },
      // 2. "From Lecturer" - Approved Material from Dr. Adeyemi
      {
        title: 'CSC 301 Comprehensive Lecture Monograph: Asymptotic Analysis & Master Theorem',
        description: 'Official UNILAG Computer Science Department course notes authored by Dr. Babatunde Adeyemi. Contains step-by-step proofs of Master Theorem and Nigerian university exam review questions.',
        resource_url: 'https://res.cloudinary.com/rusjpfao/raw/upload/v1700000000/unilearn/csc301_asymptotic_adeyemi.pdf',
        resource_type: 'document',
        source_name: 'Dr. Babatunde Adeyemi (UNILAG Faculty)',
        source_type: 'lecturer_upload',
        status: 'approved',
        relevance_score: 99.00,
        is_from_lecturer: true,
        lecturer_id: lecturerAdeyemiId,
        thumbnail_url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80',
        topicTitle: 'Asymptotic Notations and Algorithm Complexity',
        metadata: {
          fileType: 'PDF Document',
          pages: 28,
          lecturerVerified: true,
          faculty: 'Faculty of Science, University of Lagos',
          downloadable: true
        }
      },
      // 3. Interactive Tutorial - Approved
      {
        title: 'GeeksforGeeks: Analysis of Algorithms - Big-O Analysis & Recurrence Relations',
        description: 'Step-by-step interactive visual tutorial demonstrating worst-case analysis with code snippets in C++, Python, and Java.',
        resource_url: 'https://www.geeksforgeeks.org/analysis-of-algorithms-set-1-asymptotic-analysis/',
        resource_type: 'tutorial',
        source_name: 'GeeksforGeeks',
        source_type: 'external_discovered',
        status: 'approved',
        relevance_score: 91.20,
        is_from_lecturer: false,
        lecturer_id: null,
        thumbnail_url: 'https://media.geeksforgeeks.org/wp-content/cdn-uploads/gfg_200x200-min.png',
        topicTitle: 'Asymptotic Notations and Algorithm Complexity',
        metadata: {
          readingTime: '15 mins',
          hasCodeExamples: true,
          languages: ['C++', 'Python', 'Java']
        }
      },
      // 4. Video - Binary Search Trees & AVL - Approved
      {
        title: 'Abdul Bari: AVL Tree - Insertion and Rotations (LL, RR, LR, RL)',
        description: 'World-renowned algorithmic educator Abdul Bari explains AVL balancing with detailed whiteboard demonstrations of single and double rotations.',
        resource_url: 'https://www.youtube.com/watch?v=jDM6_TnYIqE',
        resource_type: 'video',
        source_name: 'Abdul Bari Algorithms',
        source_type: 'external_discovered',
        status: 'approved',
        relevance_score: 98.00,
        is_from_lecturer: false,
        lecturer_id: null,
        thumbnail_url: 'https://img.youtube.com/vi/jDM6_TnYIqE/hqdefault.jpg',
        topicTitle: 'Binary Search Trees and AVL Self-Balancing Trees',
        metadata: {
          duration: '38:12',
          platform: 'YouTube',
          embedUrl: 'https://www.youtube.com/embed/jDM6_TnYIqE'
        }
      },
      // 5. "From Lecturer" - Approved - Dr. Adeyemi AVL Implementation
      {
        title: 'UNILAG Lab Manual: Implementing Self-Balancing AVL Trees with Rotations',
        description: 'Hands-on laboratory guide with starter code and unit test cases for CSC 301 practical sessions, written by Dr. Adeyemi.',
        resource_url: 'https://res.cloudinary.com/rusjpfao/raw/upload/v1700000000/unilearn/avl_tree_lab_manual.pdf',
        resource_type: 'document',
        source_name: 'Dr. Babatunde Adeyemi (UNILAG Faculty)',
        source_type: 'lecturer_upload',
        status: 'approved',
        relevance_score: 97.50,
        is_from_lecturer: true,
        lecturer_id: lecturerAdeyemiId,
        thumbnail_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=400&q=80',
        topicTitle: 'Binary Search Trees and AVL Self-Balancing Trees',
        metadata: {
          fileType: 'PDF Document',
          pages: 14,
          lecturerVerified: true,
          downloadable: true
        }
      },
      // 6. Video - Dynamic Programming - Approved
      {
        title: 'FreeCodeCamp: Dynamic Programming - Learn to Solve Algorithmic Problems & Coding Challenges',
        description: 'In-depth 5-hour comprehensive masterclass by Alvin Zablan covering memoization recipes, tabulation formulas, grid traveler, and knapsack.',
        resource_url: 'https://www.youtube.com/watch?v=oBt53YbR9Kk',
        resource_type: 'video',
        source_name: 'FreeCodeCamp',
        source_type: 'external_discovered',
        status: 'approved',
        relevance_score: 95.00,
        is_from_lecturer: false,
        lecturer_id: null,
        thumbnail_url: 'https://img.youtube.com/vi/oBt53YbR9Kk/hqdefault.jpg',
        topicTitle: 'Dynamic Programming: Memoization and Tabulation',
        metadata: {
          duration: '5:10:00',
          platform: 'YouTube',
          embedUrl: 'https://www.youtube.com/embed/oBt53YbR9Kk'
        }
      },
      // 7. Academic Paper - Approved
      {
        title: 'Stanford CS161: Dynamic Programming Theory & Bellman Equations',
        description: 'Rigorous scholarly lecture notes on optimal substructure, recurrence relations, and DAG formulation of dynamic programming.',
        resource_url: 'https://web.stanford.edu/class/archive/cs/cs161/cs161.1168/lecture12.pdf',
        resource_type: 'academic_paper',
        source_name: 'Stanford University Computer Science',
        source_type: 'external_discovered',
        status: 'approved',
        relevance_score: 94.00,
        is_from_lecturer: false,
        lecturer_id: null,
        thumbnail_url: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777b?auto=format&fit=crop&w=400&q=80',
        topicTitle: 'Dynamic Programming: Memoization and Tabulation',
        metadata: {
          author: 'Stanford Department of Computer Science',
          publication: 'CS161 Design & Analysis of Algorithms',
          downloadable: true
        }
      },
      // 8. Video - Graph BFS/DFS - Approved
      {
        title: 'William Fiset: Graph Theory - Breadth First Search (BFS) & Shortest Path',
        description: 'Visual walkthrough of BFS queue logic, adjacency list iteration, and grid dungeon problem exploration.',
        resource_url: 'https://www.youtube.com/watch?v=oDqjPvD54Ss',
        resource_type: 'video',
        source_name: 'William Fiset Algorithms',
        source_type: 'external_discovered',
        status: 'approved',
        relevance_score: 93.50,
        is_from_lecturer: false,
        lecturer_id: null,
        thumbnail_url: 'https://img.youtube.com/vi/oDqjPvD54Ss/hqdefault.jpg',
        topicTitle: 'Graph Representation and Traversal (BFS & DFS)',
        metadata: {
          duration: '14:20',
          platform: 'YouTube',
          embedUrl: 'https://www.youtube.com/embed/oDqjPvD54Ss'
        }
      },
      // 9. PENDING EXTERNAL RESOURCE (In Admin Review Queue)
      {
        title: 'Coursera Open Preview: Graph Search Algorithms & Connectivity',
        description: 'Candidate educational module discovered automatically by UniLearn Intelligent Discovery engine waiting for administrative review.',
        resource_url: 'https://www.coursera.org/lecture/algorithms-graphs-data-structures/bfs-walkthrough-6h3jK',
        resource_type: 'video',
        source_name: 'Coursera Open',
        source_type: 'external_discovered',
        status: 'pending',
        relevance_score: 87.40,
        is_from_lecturer: false,
        lecturer_id: null,
        thumbnail_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80',
        topicTitle: 'Graph Representation and Traversal (BFS & DFS)',
        metadata: {
          discoveryEngine: 'UniLearn Web Discovery v1',
          discoveredAt: new Date().toISOString()
        }
      },
      // 10. PENDING LECTURER SUBMISSION (In Admin Review Queue)
      {
        title: 'Prof. Okonkwo: Advanced Process Scheduling in Modern Linux Kernels',
        description: 'Supplementary monograph submitted by Prof. Ngozi Okonkwo for review prior to student publication.',
        resource_url: 'https://res.cloudinary.com/rusjpfao/raw/upload/v1700000000/unilearn/linux_kernel_scheduling.pdf',
        resource_type: 'document',
        source_name: 'Prof. Ngozi Okonkwo (UI Faculty)',
        source_type: 'lecturer_upload',
        status: 'pending',
        relevance_score: 92.00,
        is_from_lecturer: true,
        lecturer_id: userMap['prof.okonkwo@ui.edu.ng'],
        thumbnail_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80',
        topicTitle: 'Control Flow and Recursive Functions',
        metadata: {
          notes: 'Submitted for cross-university reference in systems and recursion.'
        }
      }
    ];

    const studentFemiId = userMap['femi.alabi@student.unilag.edu.ng'];

    for (const r of resourcesData) {
      const res = await db.query(
        `INSERT INTO resources 
          (title, description, resource_url, resource_type, source_name, source_type, status, relevance_score, is_from_lecturer, lecturer_id, thumbnail_url, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
        [
          r.title,
          r.description,
          r.resource_url,
          r.resource_type,
          r.source_name,
          r.source_type,
          r.status,
          r.relevance_score,
          r.is_from_lecturer,
          r.lecturer_id,
          r.thumbnail_url,
          JSON.stringify(r.metadata)
        ]
      );
      const resourceId = res.rows[0].id;
      const topicId = topicMap[r.topicTitle];

      if (topicId) {
        await db.query(
          `INSERT INTO resource_topics (resource_id, topic_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [resourceId, topicId]
        );
      }

      // If lecturer upload, log into resource_submissions
      if (r.is_from_lecturer && r.lecturer_id) {
        await db.query(
          `INSERT INTO resource_submissions (resource_id, submitted_by, review_status, notes)
           VALUES ($1, $2, $3, $4)`,
          [resourceId, r.lecturer_id, r.status, 'Submitted for student cohort review.']
        );
      }

      // If approved, log admin approval
      if (r.status === 'approved') {
        await db.query(
          `INSERT INTO resource_approvals (resource_id, admin_id, decision, review_comment)
           VALUES ($1, $2, 'approved', 'Verified high educational quality and alignment with Nigerian university course outline.')`,
          [resourceId, adminId]
        );
      }

      // Add a bookmark for student Femi on the lecturer's resource
      if (r.is_from_lecturer && r.status === 'approved' && r.title.includes('Monograph')) {
        await db.query(
          `INSERT INTO bookmarks (user_id, resource_id, notes)
           VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
          [studentFemiId, resourceId, 'Must review section 3 for upcoming mid-semester test!']
        );
      }
    }

    // 7. NOTIFICATIONS
    console.log('🔔 Seeding Notifications...');
    await db.query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES 
       ($1, 'Welcome to UniLearn!', 'Welcome to UniLearn! Discover curated educational resources mapped directly to your UNILAG Computer Science course outline.', 'system', '/dashboard'),
       ($1, 'New Lecturer Material Published', 'Dr. Babatunde Adeyemi uploaded a new monograph for CSC 301: Asymptotic Analysis.', 'new_resource', '/courses/' || $2),
       ($3, 'Material Approved', 'Your submitted monograph for CSC 301 has been reviewed and approved by the administrator.', 'submission_approved', '/lecturer/dashboard')`,
      [studentFemiId, csc301Id, lecturerAdeyemiId]
    );

    // 8. ASSESSMENTS / SELF-CHECK QUIZ (Section 1.3 Objective 10)
    console.log('🎯 Seeding Self-Check Knowledge Assessments...');
    const asymptoticTopicId = topicMap['Asymptotic Notations and Algorithm Complexity'];
    if (asymptoticTopicId) {
      const assessRes = await db.query(
        `INSERT INTO topic_assessments (topic_id, title, description)
         VALUES ($1, 'Self-Check: Asymptotic Analysis & Big-O Mastery', 'Evaluate your comprehension of worst-case runtime and recurrence relations before your exams.')
         RETURNING id`,
        [asymptoticTopicId]
      );
      const assessId = assessRes.rows[0].id;

      await db.query(
        `INSERT INTO assessment_questions (assessment_id, question_text, options, correct_option_index, explanation)
         VALUES 
         ($1, 'What is the tightest upper bound (Big-O) of binary search on a sorted array of size n?', $2, 1, 'Binary search divides the search space in half at each step, yielding O(log n) time complexity.'),
         ($1, 'If an algorithm has a recurrence T(n) = 2T(n/2) + O(n), what is its asymptotic complexity by the Master Theorem?', $3, 2, 'By case 2 of the Master Theorem (log_b(a) = log_2(2) = 1 = k), the complexity is O(n log n), characteristic of MergeSort.'),
         ($1, 'Which of the following statements about Big-Theta (Θ) is correct?', $4, 0, 'Big-Theta (Θ) denotes an asymptotically tight bound, sandwiching the function from both above and below.')`,
        [
          assessId,
          JSON.stringify(['O(1)', 'O(log n)', 'O(n)', 'O(n^2)']),
          JSON.stringify(['O(n)', 'O(n^2)', 'O(n log n)', 'O(log n)']),
          JSON.stringify([
            'It indicates both an asymptotic upper and lower bound simultaneously',
            'It represents only the absolute best-case scenario',
            'It indicates memory usage independent of execution time',
            'It applies only to non-recursive algorithms'
          ])
        ]
      );
    }

    console.log('🎉 UniLearn Database successfully seeded with Nigerian university curricula!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  seed();
}

module.exports = seed;
