import { useState, useEffect } from 'react';
import { skillsApi } from '../api.js';

/* ═══════════════════════════════════════════════════
   DESIGN SYSTEM
═══════════════════════════════════════════════════ */
const C = {
  primary:   '#0B1F3A',
  secondary: '#2563EB',
  accent:    '#14B8A6',
  success:   '#10B981',
  warning:   '#F59E0B',
  risk:      '#F97316',
  bg:        '#F8FAFC',
  card:      '#FFFFFF',
  text:      '#0F172A',
  muted:     '#64748B',
  border:    '#E2E8F0',
};

/* ═══════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════ */
const DOMAINS = [
  { id: 'cse',           label: 'Computer Science (CSE)', icon: '💻', roles: ['Software Engineer', 'Full Stack Developer', 'Cloud Architect', 'AI/ML Specialist'] },
  { id: 'ece',           label: 'Electronics & Communication (ECE)', icon: '⚡', roles: ['Embedded Systems Engineer', 'VLSI Design Engineer', 'IoT Solutions Architect', 'Robotics Specialist'] },
  { id: 'mechanical',    label: 'Mechanical Engineering', icon: '⚙️', roles: ['Mechanical Design Engineer', 'FEA/CAD Specialist', 'Mechatronics Engineer', 'HVAC Specialist'] },
  { id: 'software',       label: 'Software Development', icon: '🌐', roles: ['Backend Developer', 'Full Stack Engineer', 'Frontend Developer', 'Mobile Developer'] },
  { id: 'data',           label: 'Data & AI',            icon: '🤖', roles: ['Data Scientist', 'ML Engineer', 'Data Analyst', 'AI Researcher'] },
  { id: 'devops',         label: 'DevOps & Cloud',       icon: '☁️', roles: ['DevOps Engineer', 'Cloud Architect', 'SRE', 'Platform Engineer'] },
  { id: 'design',         label: 'Product & Design',     icon: '🎨', roles: ['UI/UX Designer', 'Product Manager', 'UX Researcher'] },
  { id: 'cybersecurity',  label: 'Cybersecurity',        icon: '🔐', roles: ['Security Analyst', 'Ethical Hacker', 'SOC Analyst'] },
  { id: 'finance',        label: 'FinTech & Analytics',  icon: '📊', roles: ['Quant Analyst', 'Risk Analyst', 'Financial Engineer'] },
];

const SKILL_POOL = {
  cse: [
    'Java', 'Python', 'C++', 'C', 'Data Structures & Algorithms',
    'JavaScript', 'TypeScript', 'React', 'Node.js', 'Spring Boot',
    'SQL & Databases', 'Git & GitHub', 'Docker', 'REST API',
    'System Design', 'Microservices', 'AWS & Cloud', 'Linux & Shell',
    'Machine Learning', 'Object-Oriented Programming (OOP)',
    'Operating Systems', 'Computer Networks', 'GraphQL', 'Redis & Caching',
    'Kubernetes', 'Cybersecurity Fundamentals'
  ],
  ece: [
    'Embedded C', 'C / C++', 'Microcontrollers (ARM / AVR / PIC)',
    'Arduino & ESP32', 'Raspberry Pi', 'VLSI Design', 'Verilog & VHDL',
    'MATLAB & Simulink', 'PCB Design (Altium / KiCad)', 'IoT Protocols (MQTT / CoAP)',
    'Digital Signal Processing (DSP)', 'FPGA Programming',
    'Wireless Communication (5G / BLE / LoRa)', 'Robotics & Automation',
    'Sensors & Actuators', 'Control Systems', 'Circuit Design (PSpice / Multisim)',
    'Analog & Digital Electronics', 'Electromagnetics & RF'
  ],
  mechanical: [
    'SolidWorks', 'AutoCAD', 'CATIA', 'ANSYS (FEA & CFD)',
    'Thermodynamics', 'Fluid Mechanics', 'CNC Machining & CAM',
    'Kinematics & Dynamics of Machines', 'Robotics & Mechatronics',
    'HVAC System Design', 'Finite Element Analysis (FEA)',
    'GD&T (Geometric Tolerancing)', 'Manufacturing Processes',
    '3D Printing & Additive Mfg', 'PLC & Industrial Automation',
    'Material Science & Metallurgy', 'Automotive Engineering',
    'IC Engines & Propulsion', 'Hydraulics & Pneumatics',
    'Quality Engineering (Six Sigma / TQM)'
  ],
  software: [
    'Java', 'Python', 'C++', 'C', 'Data Structures & Algorithms',
    'JavaScript', 'TypeScript', 'React', 'Node.js', 'Spring Boot',
    'SQL', 'Git', 'Docker', 'REST API', 'System Design', 'Microservices',
    'AWS', 'Linux', 'Machine Learning', 'Kubernetes'
  ],
  data: [
    'Python', 'SQL', 'Machine Learning', 'Statistics', 'TensorFlow',
    'PyTorch', 'Pandas', 'NumPy', 'Power BI', 'Tableau', 'R', 'Spark',
    'NLP', 'Deep Learning', 'Data Visualization'
  ],
  devops: [
    'Linux', 'Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Terraform',
    'Ansible', 'Shell Scripting', 'Git', 'Prometheus', 'Jenkins', 'Azure'
  ],
  design: [
    'Figma', 'Adobe XD', 'UI Design', 'UX Research', 'Prototyping',
    'HTML', 'CSS', 'Accessibility', 'Design Systems', 'User Testing', 'Wireframing'
  ],
  cybersecurity: [
    'Linux', 'Python', 'Networking', 'Penetration Testing', 'SIEM',
    'Cryptography', 'Ethical Hacking', 'Incident Response', 'Firewalls', 'OSINT'
  ],
  finance: [
    'Python', 'SQL', 'Statistics', 'Excel', 'Risk Modeling',
    'Bloomberg', 'Blockchain', 'Financial Modeling', 'R', 'VBA'
  ]
};

const ROLE_REQUIREMENTS = {
  cse:          [{ skill: 'Data Structures & Algorithms', minLevel: 70 }, { skill: 'Java', minLevel: 65 }, { skill: 'Python', minLevel: 65 }, { skill: 'C++', minLevel: 60 }, { skill: 'SQL & Databases', minLevel: 60 }, { skill: 'Git & GitHub', minLevel: 60 }, { skill: 'System Design', minLevel: 55 }],
  ece:          [{ skill: 'Embedded C', minLevel: 70 }, { skill: 'Microcontrollers (ARM / AVR / PIC)', minLevel: 65 }, { skill: 'MATLAB & Simulink', minLevel: 60 }, { skill: 'Verilog & VHDL', minLevel: 60 }, { skill: 'PCB Design (Altium / KiCad)', minLevel: 55 }, { skill: 'IoT Protocols (MQTT / CoAP)', minLevel: 55 }],
  mechanical:   [{ skill: 'SolidWorks', minLevel: 70 }, { skill: 'AutoCAD', minLevel: 65 }, { skill: 'ANSYS (FEA & CFD)', minLevel: 60 }, { skill: 'CATIA', minLevel: 60 }, { skill: 'GD&T (Geometric Tolerancing)', minLevel: 55 }, { skill: 'Robotics & Mechatronics', minLevel: 55 }],
  software:     [{ skill: 'Java', minLevel: 70 }, { skill: 'SQL', minLevel: 65 }, { skill: 'Git', minLevel: 60 }, { skill: 'System Design', minLevel: 60 }, { skill: 'Docker', minLevel: 50 }, { skill: 'REST API', minLevel: 65 }],
  data:         [{ skill: 'Python', minLevel: 70 }, { skill: 'SQL', minLevel: 65 }, { skill: 'Machine Learning', minLevel: 60 }, { skill: 'Statistics', minLevel: 60 }, { skill: 'Pandas', minLevel: 55 }, { skill: 'TensorFlow', minLevel: 45 }],
  devops:       [{ skill: 'Linux', minLevel: 70 }, { skill: 'Docker', minLevel: 70 }, { skill: 'Kubernetes', minLevel: 60 }, { skill: 'AWS', minLevel: 60 }, { skill: 'CI/CD', minLevel: 65 }, { skill: 'Terraform', minLevel: 50 }],
  design:       [{ skill: 'Figma', minLevel: 70 }, { skill: 'UI Design', minLevel: 65 }, { skill: 'UX Research', minLevel: 60 }, { skill: 'Prototyping', minLevel: 60 }, { skill: 'HTML', minLevel: 50 }],
  cybersecurity:[{ skill: 'Linux', minLevel: 70 }, { skill: 'Networking', minLevel: 65 }, { skill: 'Python', minLevel: 55 }, { skill: 'Penetration Testing', minLevel: 55 }, { skill: 'Cryptography', minLevel: 50 }],
  finance:      [{ skill: 'Python', minLevel: 65 }, { skill: 'SQL', minLevel: 60 }, { skill: 'Statistics', minLevel: 65 }, { skill: 'Financial Modeling', minLevel: 60 }, { skill: 'Excel', minLevel: 55 }],
  general:      [{ skill: 'SQL', minLevel: 60 }, { skill: 'Python', minLevel: 55 }, { skill: 'Communication', minLevel: 60 }, { skill: 'Data Analysis', minLevel: 50 }],
};

const QUESTION_BANK = {
  cse: [
    { q: 'In REST API design, which HTTP method is most appropriate for a partial resource update?', options: ['GET', 'PUT', 'PATCH', 'DELETE'], correct: 2, explanation: 'PATCH applies partial modifications to a resource; PUT replaces it entirely.' },
    { q: 'What is the worst-case time complexity of Quick Sort?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'], correct: 2, explanation: 'Quick Sort degrades to O(n²) when the pivot selection consistently chooses the minimum or maximum element.' },
    { q: 'Which SOLID principle states that a class should have only one reason to change?', options: ['Open/Closed', 'Single Responsibility', 'Liskov Substitution', 'Interface Segregation'], correct: 1, explanation: 'SRP: each class should encapsulate one and only one responsibility.' },
    { q: 'What does `git rebase` achieve that `git merge` does not?', options: ['Faster commits', 'A linear, cleaner commit history', 'Conflict resolution', 'Remote synchronisation'], correct: 1, explanation: 'Rebase replays commits on top of another branch, avoiding merge commit clutter.' },
    { q: 'Which database isolation level fully prevents phantom reads?', options: ['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'], correct: 3, explanation: 'Serializable is the strictest level; it fully prevents phantoms at the cost of throughput.' },
  ],
  ece: [
    { q: 'In embedded systems, what is the primary function of an Interrupt Service Routine (ISR)?', options: ['To format serial output data', 'To immediately handle high-priority hardware events', 'To compress memory blocks', 'To power down the microcontroller'], correct: 1, explanation: 'ISRs handle hardware interrupts synchronously to respond to time-critical events.' },
    { q: 'Which Hardware Description Language (HDL) is standard for VLSI circuit synthesis?', options: ['Python', 'Verilog', 'C++', 'Assembly'], correct: 1, explanation: 'Verilog (and VHDL) is the industry standard for modeling digital circuits and FPGA/ASIC synthesis.' },
    { q: 'What is the Nyquist rate for sampling a signal with a maximum frequency component of 10 kHz?', options: ['5 kHz', '10 kHz', '20 kHz', '40 kHz'], correct: 2, explanation: 'Nyquist theorem states sampling frequency must be at least twice the maximum signal frequency (2 × 10 kHz = 20 kHz).' },
    { q: 'Which communication protocol is asynchronous, full-duplex, and uses TX and RX lines?', options: ['SPI', 'I2C', 'UART', 'CAN bus'], correct: 2, explanation: 'UART (Universal Asynchronous Receiver-Transmitter) uses dedicated TX and RX pins for point-to-point asynchronous serial communication.' },
    { q: 'In microcontrollers, what is the purpose of a Watchdog Timer (WDT)?', options: ['To count external clock pulses', 'To automatically reset the system if software enters an infinite loop or freezes', 'To generate PWM waves for motor control', 'To encrypt flash memory'], correct: 1, explanation: 'A Watchdog Timer triggers a system reset if it is not periodically cleared by software, recovering from hangs.' },
  ],
  mechanical: [
    { q: 'In Finite Element Analysis (FEA), what does meshing accomplish?', options: ['Renders photorealistic materials', 'Discretises a continuous physical domain into small finite elements for numerical solution', 'Calculates manufacturing costs', 'Automates CNC toolpath generation'], correct: 1, explanation: 'Meshing breaks down complex geometry into smaller elements to solve partial differential equations numerically.' },
    { q: 'Which thermodynamic law establishes the concept of entropy and irreversibility?', options: ['Zeroth Law', 'First Law', 'Second Law', 'Third Law'], correct: 2, explanation: 'The Second Law states that natural processes increase total entropy and cannot be 100% reversible.' },
    { q: 'In mechanical CAD, what does GD&T stand for?', options: ['General Dynamics & Tolerance', 'Geometric Dimensioning & Tolerancing', 'Global Design & Testing', 'Graded Density & Temperature'], correct: 1, explanation: 'Geometric Dimensioning & Tolerancing is an international language of symbols defining part geometry and allowable variation.' },
    { q: 'What is the primary function of a CAM software system?', options: ['Simulate fluid flow over wings', 'Translate CAD model geometry into G-code toolpaths for CNC machines', 'Analyze structural stress under loads', 'Manage supply chain inventory'], correct: 1, explanation: 'Computer-Aided Manufacturing (CAM) generates G-code instructions to drive automated machine tools.' },
    { q: 'In kinematics, how many degrees of freedom (DOF) does an unconstrained rigid body have in 3D space?', options: ['3 (all translational)', '4', '6 (3 translational + 3 rotational)', '12'], correct: 2, explanation: 'A rigid body in 3D space has 6 degrees of freedom: translation along X, Y, Z and rotation around X, Y, Z.' },
  ],
  software: [
    { q: 'In REST API design, which HTTP method is most appropriate for a partial resource update?', options: ['GET', 'PUT', 'PATCH', 'DELETE'], correct: 2, explanation: 'PATCH applies partial modifications to a resource; PUT replaces it entirely.' },
    { q: 'What is the time complexity of lookup in a well-implemented Hash Map?', options: ['O(n)', 'O(log n)', 'O(1) average', 'O(n²)'], correct: 2, explanation: 'Hash Maps use hashing for near-constant time access on average.' },
    { q: 'Which SOLID principle states that a class should have only one reason to change?', options: ['Open/Closed', 'Single Responsibility', 'Liskov Substitution', 'Interface Segregation'], correct: 1, explanation: 'SRP: each class should encapsulate one and only one responsibility.' },
    { q: 'What does `git rebase` achieve that `git merge` does not?', options: ['Faster commits', 'A linear, cleaner commit history', 'Conflict resolution', 'Remote synchronisation'], correct: 1, explanation: 'Rebase replays commits on top of another branch, avoiding merge commit clutter.' },
    { q: 'Which database isolation level fully prevents phantom reads?', options: ['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'], correct: 3, explanation: 'Serializable is the strictest level; it fully prevents phantoms at the cost of throughput.' },
  ],
  data: [
    { q: 'What does "overfitting" mean in a machine learning model?', options: ['Model is too simple to learn the data', 'Model memorises training data but generalises poorly', 'Training converges too slowly', 'Validation loss is lower than training loss'], correct: 1, explanation: 'Overfitting: the model learns noise in training data and fails on unseen examples.' },
    { q: 'When should you prioritise Precision over Recall?', options: ['When false negatives are very costly', 'When false positives are costly (e.g., spam filters)', 'When class distribution is perfectly balanced', 'When training a regression model'], correct: 1, explanation: 'High Precision minimises false positives, critical when acting on a positive carries a cost.' },
    { q: 'What does PCA primarily accomplish?', options: ['Classifies data into predefined categories', 'Reduces dimensionality while preserving maximum variance', 'Normalises features to zero mean', 'Fills missing values in a dataset'], correct: 1, explanation: 'PCA projects data into fewer dimensions retaining the directions of greatest variance.' },
    { q: 'Which SQL clause groups rows sharing a common column value?', options: ['WHERE', 'HAVING', 'GROUP BY', 'ORDER BY'], correct: 2, explanation: 'GROUP BY aggregates rows by a specified column before applying aggregate functions.' },
    { q: 'The bias–variance trade-off in ML refers to:', options: ['Training speed vs accuracy', 'Underfitting vs overfitting', 'Precision vs recall', 'Training set size vs model size'], correct: 1, explanation: 'Low bias → complex model → overfitting; high bias → simple model → underfitting.' },
  ],
  devops: [
    { q: 'What is the smallest deployable unit in Kubernetes?', options: ['Container', 'Pod', 'Deployment', 'Node'], correct: 1, explanation: 'A Pod wraps one or more containers that share network and storage.' },
    { q: 'Continuous Deployment differs from Continuous Delivery in that:', options: ['CD requires more testing', 'Deployment automatically releases to production; Delivery stops at staging', 'Delivery automates production; Deployment needs approval', 'They are identical'], correct: 1, explanation: 'CD (Deployment) pushes every passing build straight to production without manual gates.' },
    { q: 'What does a Kubernetes Ingress resource manage?', options: ['Persistent storage volumes', 'External HTTP/HTTPS routing to internal services', 'Node CPU allocation', 'Container image registry'], correct: 1, explanation: 'Ingress exposes HTTP routes from outside the cluster to Services inside it.' },
    { q: 'Which Terraform command applies infrastructure changes?', options: ['terraform init', 'terraform plan', 'terraform apply', 'terraform validate'], correct: 2, explanation: '`terraform apply` executes the planned changes to reach the desired state.' },
    { q: 'Blue-green deployment works by:', options: ['Deploying gradually to a fraction of servers', 'Running two identical environments and switching traffic instantly', 'Rolling back only the database changes', 'Encrypting traffic between services'], correct: 1, explanation: 'Two identical environments (blue = live, green = new); traffic switches atomically for zero downtime.' },
  ],
  design: [
    { q: 'In design systems, what is a "token"?', options: ['A user authentication credential', 'A named design decision (colour, spacing, typography) reused across a product', 'A payment method for design tools', 'A placeholder in a wireframe'], correct: 1, explanation: 'Design tokens abstract reusable values so changes propagate across the entire system.' },
    { q: 'The primary goal of user research is to:', options: ['Validate the designer\'s aesthetic choices', 'Understand user needs, behaviours, and pain points', 'Reduce development cost', 'Choose a technology stack'], correct: 1, explanation: 'User research grounds design decisions in real human needs rather than assumptions.' },
    { q: 'WCAG 2.1 AA requires a minimum contrast ratio of:', options: ['2:1', '3:1', '4.5:1', '7:1'], correct: 2, explanation: '4.5:1 is the AA standard for normal text; 3:1 applies to large text and UI components.' },
    { q: 'What is the purpose of a low-fidelity wireframe?', options: ['To present final visual design to stakeholders', 'To explore layout and flow quickly before committing to detail', 'To write front-end HTML and CSS', 'To define the brand colour palette'], correct: 1, explanation: 'Lo-fi wireframes communicate structure and flow cheaply, inviting early feedback.' },
    { q: 'Gestalt\'s "Proximity" principle states that:', options: ['Similar shapes are perceived as grouped', 'Elements close together are perceived as related', 'Symmetrical compositions feel balanced', 'The eye follows a path of least resistance'], correct: 1, explanation: 'Proximity creates visual grouping; elements near each other are perceived as belonging together.' },
  ],
  cybersecurity: [
    { q: 'What does a "man-in-the-middle" (MITM) attack involve?', options: ['Installing malware via phishing', 'Secretly intercepting and potentially altering communication between two parties', 'Flooding a server with traffic', 'Brute-forcing a password hash'], correct: 1, explanation: 'MITM attacks intercept traffic between two parties who believe they are communicating directly.' },
    { q: 'Which hashing algorithm is currently considered secure for password storage?', options: ['MD5', 'SHA-1', 'bcrypt / Argon2', 'Base64'], correct: 2, explanation: 'bcrypt and Argon2 are purpose-built, slow hashing algorithms that resist brute-force attacks.' },
    { q: 'In penetration testing, what does "enumeration" refer to?', options: ['Counting total vulnerabilities found', 'Actively extracting information about a target system (users, shares, services)', 'Encrypting discovered credentials', 'Scanning for open ports'], correct: 1, explanation: 'Enumeration gathers detailed information from a system after initial access or port discovery.' },
    { q: 'What is the principle of least privilege?', options: ['Users should have the fewest passwords possible', 'Each user or process should have only the minimum access rights needed', 'Sensitive data should be encrypted at rest', 'Firewalls should block all inbound traffic by default'], correct: 1, explanation: 'Least privilege limits blast radius: if credentials are compromised, damage is contained.' },
    { q: 'SQL injection is best prevented by:', options: ['Encrypting the database', 'Using parameterised queries / prepared statements', 'Hiding the database schema', 'Rate-limiting login attempts'], correct: 1, explanation: 'Parameterised queries separate code from data, making injected SQL strings inert.' },
  ],
  finance: [
    { q: 'Value at Risk (VaR) measures:', options: ['The average return of a portfolio', 'The maximum potential loss over a period at a given confidence level', 'The ratio of risk to return', 'Portfolio diversification effectiveness'], correct: 1, explanation: 'VaR quantifies the potential loss not exceeded with a specified probability (e.g., 95%) over a time horizon.' },
    { q: 'What does "alpha" represent in portfolio management?', options: ['Market-correlated return', 'Excess return above a benchmark after adjusting for risk', 'Portfolio volatility', 'Interest rate sensitivity'], correct: 1, explanation: 'Alpha is the active return a manager generates beyond what market risk alone explains.' },
    { q: 'A bond\'s "duration" measures:', options: ['Time to maturity in years', 'Sensitivity of the bond\'s price to interest rate changes', 'Credit default probability', 'Coupon payment frequency'], correct: 1, explanation: 'Duration captures interest rate sensitivity; higher duration = greater price volatility per rate move.' },
    { q: 'Which Python library is most commonly used for financial time-series analysis?', options: ['TensorFlow', 'Scikit-learn', 'Pandas', 'Flask'], correct: 2, explanation: 'Pandas provides powerful time-series indexing, resampling, and rolling-window operations.' },
    { q: 'The Black-Scholes model is used to price:', options: ['Corporate bonds', 'Equity options', 'Foreign exchange forwards', 'Commodity futures'], correct: 1, explanation: 'Black-Scholes derives a theoretical fair value for European-style options on equities.' },
  ],
  general: [
    { q: 'Which principle best describes Agile development?', options: ['Follow a fixed plan above all else', 'Deliver working software frequently and respond to change', 'Complete all documentation before coding', 'Avoid customer contact until release'], correct: 1, explanation: 'Agile values adaptability, collaboration, and incremental delivery over rigid upfront planning.' },
    { q: 'Version control (e.g., Git) primarily allows teams to:', options: ['Deploy code automatically', 'Track changes, collaborate, and revert to any prior state', 'Monitor application performance', 'Encrypt configuration files'], correct: 1, explanation: 'Version control maintains a full history of changes, enabling collaboration and rollback.' },
    { q: 'What differentiates HTTPS from HTTP?', options: ['HTTPS is faster', 'HTTPS encrypts data in transit using TLS', 'HTTPS supports larger payloads', 'HTTPS requires a paid certificate only'], correct: 1, explanation: 'TLS (used by HTTPS) encrypts the channel, protecting data from interception and tampering.' },
    { q: 'In microservices, services communicate primarily via:', options: ['Shared memory', 'APIs (REST/gRPC) or asynchronous message brokers', 'Shared database tables', 'File-system reads and writes'], correct: 1, explanation: 'Loose coupling via APIs or queues allows each service to evolve and scale independently.' },
    { q: 'A relational database excels at storing:', options: ['Unstructured media files', 'Structured data with well-defined relationships', 'Real-time sensor streams', 'Graph networks with millions of edges'], correct: 1, explanation: 'Tables, foreign keys, and JOIN operations make relational DBs ideal for structured, interconnected data.' },
  ],
};

const STRENGTH_MAP = {
  Java: 'Your Java foundation positions you for high-value enterprise backend roles paying 20–30% above market median.',
  Python: 'Python versatility spans data engineering, ML, and backend — one of the highest-demand skills in 2026.',
  React: 'React expertise is among the top 3 most sought-after frontend skills across 1,200+ live postings.',
  SQL: 'SQL mastery is the universal language of data — valued by every tech domain, from startups to FAANG.',
  'Machine Learning': 'ML competency is a top differentiator; roles in this space saw 38% salary growth in 2025–26.',
  Docker: 'Container skills are a prerequisite for modern cloud-native and DevOps engineering positions.',
  'Embedded C': 'Embedded C proficiency opens key opportunities in IoT, automotive systems, and semiconductor engineering.',
  SolidWorks: 'SolidWorks mastery is the gold standard for mechanical design, CAD modeling, and industrial product design.',
  AutoCAD: 'AutoCAD expertise is essential for drafting, structural layout, and precision mechanical schematics.',
  'MATLAB & Simulink': 'MATLAB & Simulink skills drive control system design, signal processing, and high-level physical simulations.',
  'VLSI Design': 'VLSI skills position you for semiconductor design roles in top chip design companies.',
  'ANSYS (FEA & CFD)': 'ANSYS skills unlock advanced structural simulation, thermal analysis, and aerodynamic modeling roles.',
  'Verilog & VHDL': 'Hardware description language proficiency is vital for FPGA prototyping and ASIC design.',
  'Robotics & Mechatronics': 'Mechatronics expertise bridges mechanical, electronic, and software engineering for automation.',
  Linux: 'Linux proficiency is foundational for infrastructure, security, and backend engineering roles.',
  Figma: 'Figma is the standard tool for product design; 94% of design job postings list it as required.',
  Kubernetes: 'Kubernetes expertise commands a 22% salary premium over non-containerised infrastructure roles.',
  AWS: 'AWS is the leading cloud platform; certified practitioners see 25–35% higher compensation.',
  default: 'This is a recognised in-demand skill in your target domain — keep building depth here.',
};

function strengthInsight(skill) {
  return STRENGTH_MAP[skill] || STRENGTH_MAP.default;
}

function generate7DaySprint(topGap, domain) {
  if (!topGap) {
    return [
      { day: 'Days 1–2', task: 'Complete one structured module in your highest-priority skill area', type: 'learn', icon: '📚' },
      { day: 'Days 3–4', task: 'Build a small project and push it to GitHub as portfolio evidence', type: 'build', icon: '🔨' },
      { day: 'Day 5', task: 'Take an online skill assessment and record your score in SkillBridge', type: 'assess', icon: '📝' },
      { day: 'Day 6', task: 'Update your Digital Twin — link the project as verified evidence', type: 'update', icon: '⚡' },
      { day: 'Day 7', task: 'Apply to 3 matched opportunities from your SkillBridge opportunity board', type: 'apply', icon: '🚀' },
    ];
  }
  const courseMap = {
    Java: '"Java Programming Masterclass" – Tim Buchalka (Udemy)',
    Python: '"Python for Everybody" – University of Michigan (Coursera)',
    React: '"React – The Complete Guide" – Maximilian Schwarzmüller (Udemy)',
    SQL: '"SQL for Data Science" – UC Davis (Coursera)',
    Docker: '"Docker & Kubernetes: The Practical Guide" (Udemy)',
    Linux: '"The Linux Command Line Bootcamp" – Colt Steele',
    'Machine Learning': '"Machine Learning Specialisation" – Andrew Ng (Coursera)',
    Figma: '"Figma UI UX Design Essentials" – Daniel Scott',
    Kubernetes: '"Kubernetes for the Absolute Beginners" – KodeKloud',
    AWS: '"AWS Certified Cloud Practitioner" – Stephane Maarek',
  };
  const course = courseMap[topGap.skill] || `"${topGap.skill} – Structured Learning Path" on Coursera or Udemy`;
  return [
    { day: 'Days 1–2', task: `Enrol in ${course} and complete the first learning module (2–3 hours)`, type: 'learn', icon: '📚' },
    { day: 'Days 3–4', task: `Build a demonstrable mini-project applying ${topGap.skill} — document your approach`, type: 'build', icon: '🔨' },
    { day: 'Day 5',    task: `Take the ${topGap.skill} skill assessment on SkillBridge and log your verified score`, type: 'assess', icon: '📝' },
    { day: 'Day 6',    task: 'Push the project to GitHub and link it as evidence in your Digital Twin profile', type: 'update', icon: '⚡' },
    { day: 'Day 7',    task: `Apply to 2–3 matched ${domain} opportunities — your new score improves your ranking`, type: 'apply', icon: '🚀' },
  ];
}

function generateReport(profile, skills, assessAnswers) {
  const domain = profile.domain || 'general';
  const reqs = ROLE_REQUIREMENTS[domain] || ROLE_REQUIREMENTS.general;

  const avgLevel = skills.length > 0
    ? skills.reduce((s, sk) => s + sk.level, 0) / skills.length : 42;

  const expBonus = { fresher: 0, '0_1y': 7, '1_3y': 14, '3_5y': 19, '5plus': 23 }[profile.experience] ?? 7;
  const eduBonus = { high_school: 0, bachelors: 7, masters: 13, phd: 15, professional: 11 }[profile.education] ?? 7;

  const correctCount = assessAnswers.filter(a => a.correct).length;
  const totalQ = Math.max(assessAnswers.length, 1);
  const assessBonus = Math.round((correctCount / totalQ) * 16);

  const skillContrib = Math.round((avgLevel - 40) * 0.4);
  const readiness = Math.min(93, Math.max(30, 34 + skillContrib + expBonus + eduBonus + assessBonus));

  const strengths = [...skills]
    .sort((a, b) => b.level - a.level)
    .slice(0, 3)
    .map(s => ({ skill: s.name, level: s.level, insight: strengthInsight(s.name) }));

  if (strengths.length === 0)
    strengths.push({ skill: 'Curiosity & Growth Mindset', level: 72, insight: 'Your willingness to invest in structured learning is your most powerful career asset right now.' });

  const userMap = {};
  skills.forEach(s => { userMap[s.name.toLowerCase()] = s.level; });

  const gaps = reqs
    .map(req => ({ ...req, current: userMap[req.skill.toLowerCase()] || 0, gap: req.minLevel - (userMap[req.skill.toLowerCase()] || 0) }))
    .filter(g => g.gap > 0)
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3);

  const covered = reqs.filter(r => (userMap[r.skill.toLowerCase()] || 0) >= r.minLevel * 0.8).length;
  const roleMatch = Math.round((covered / reqs.length) * 100);

  const sprint = generate7DaySprint(gaps[0], domain);

  return { readiness, strengths, gaps, roleMatch, sprint, domain, correctCount, totalQ };
}

/* ═══════════════════════════════════════════════════
   SHARED UI ATOMS
═══════════════════════════════════════════════════ */
function Pill({ label, active, onClick, style = {} }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '8px 18px',
        borderRadius: '24px',
        border: `2px solid ${active ? C.secondary : C.border}`,
        background: active ? `${C.secondary}15` : C.card,
        color: active ? C.secondary : C.muted,
        fontWeight: active ? 700 : 500,
        fontSize: '13.5px',
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        ...style,
      }}
    >
      {label}
    </button>
  );
}

function FieldLabel({ children, required, error }) {
  return (
    <div style={{ marginBottom: '8px' }}>
      <span style={{ fontSize: '13px', fontWeight: 700, color: error ? '#DC2626' : C.text }}>
        {children}{required && <span style={{ color: '#DC2626', marginLeft: '3px' }}>*</span>}
      </span>
      {error && <span style={{ fontSize: '12px', color: '#DC2626', marginLeft: '8px' }}>— {error}</span>}
    </div>
  );
}

function ProgressBar({ step, totalSteps, onSkip }) {
  const pct = Math.round((step / totalSteps) * 100);
  const labels = ['Profile', 'Skills', 'Assessment', 'Results'];
  return (
    <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: '14px 32px', display: 'flex', alignItems: 'center', gap: '20px', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <div style={{ width: '30px', height: '30px', background: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`, borderRadius: '8px', display: 'grid', placeItems: 'center', color: 'white', fontWeight: 800, fontSize: '14px' }}>S</div>
        <span style={{ fontWeight: 700, fontSize: '14px', color: C.primary }}>SkillBridge</span>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            {labels.map((lbl, i) => (
              <span key={i} style={{
                fontSize: '11px', fontWeight: i < step ? 700 : 500,
                color: i < step ? C.secondary : i === step - 1 ? C.accent : C.muted,
                padding: '2px 8px', borderRadius: '10px',
                background: i === step - 1 ? `${C.accent}15` : 'transparent',
              }}>
                {i < step - 1 ? '✓ ' : ''}{lbl}
              </span>
            ))}
          </div>
          <span style={{ fontSize: '11px', color: C.muted, fontWeight: 600 }}>Step {step} of {totalSteps}</span>
        </div>
        <div style={{ height: '4px', background: C.border, borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: `linear-gradient(90deg, ${C.secondary}, ${C.accent})`, borderRadius: '4px', transition: 'width 0.4s ease' }} />
        </div>
      </div>

      <button onClick={onSkip} style={{ fontSize: '12px', color: C.muted, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, flexShrink: 0, padding: '4px 8px', borderRadius: '6px' }}>
        Skip for now →
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   STEP 0: WELCOME
═══════════════════════════════════════════════════ */
function WelcomeStep({ auth, onStart, onSkip }) {
  const features = [
    { icon: '🎯', title: 'Career Intelligence',  desc: 'AI analyses your skills against 1,200+ real industry roles' },
    { icon: '📊', title: 'Readiness Score',       desc: 'Get your personalised industry-readiness percentage' },
    { icon: '🗺️', title: 'Adaptive Roadmap',     desc: 'A 7-day sprint plan built from your unique profile' },
    { icon: '🔍', title: 'Gap Diagnosis',         desc: 'Pinpoint exactly which skills to build first and why' },
  ];
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', position: 'relative', overflow: 'hidden' }}>
      {/* Background decorative circles */}
      <div style={{ position: 'absolute', top: '-120px', right: '-120px', width: '500px', height: '500px', borderRadius: '50%', background: `${C.secondary}08`, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: '380px', height: '380px', borderRadius: '50%', background: `${C.accent}08`, pointerEvents: 'none' }} />

      <div style={{ maxWidth: '640px', width: '100%', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        {/* Badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: `${C.accent}20`, border: `1px solid ${C.accent}40`, borderRadius: '20px', padding: '6px 16px', marginBottom: '28px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: C.accent, display: 'inline-block' }} />
          <span style={{ fontSize: '12px', fontWeight: 700, color: C.accent, letterSpacing: '1px' }}>CAREER INTELLIGENCE ONBOARDING</span>
        </div>

        {/* Headline */}
        <h1 style={{ fontSize: '46px', fontWeight: 800, color: 'white', lineHeight: 1.12, marginBottom: '20px', fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.03em' }}>
          Welcome, {auth?.user?.split(' ')[0] || 'Future Leader'}.<br />
          <span style={{ background: `linear-gradient(90deg, ${C.secondary}, ${C.accent})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Let's build your Career Twin.
          </span>
        </h1>

        <p style={{ fontSize: '17px', color: 'rgba(255,255,255,0.68)', lineHeight: 1.65, marginBottom: '40px', maxWidth: '480px', margin: '0 auto 40px' }}>
          A 5-minute guided assessment that generates your personalised Career Launch Report — your readiness score, skill gaps, and a 7-day action plan unique to you.
        </p>

        {/* Feature grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '44px', textAlign: 'left' }}>
          {features.map((f, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '18px' }}>
              <div style={{ fontSize: '22px', marginBottom: '8px' }}>{f.icon}</div>
              <div style={{ fontWeight: 700, color: 'white', fontSize: '14px', marginBottom: '4px' }}>{f.title}</div>
              <div style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={onStart}
            style={{
              background: `linear-gradient(135deg, ${C.secondary}, ${C.accent})`,
              color: 'white', border: 'none', padding: '16px 48px', borderRadius: '14px',
              fontSize: '16px', fontWeight: 800, cursor: 'pointer',
              boxShadow: `0 8px 32px ${C.secondary}40`, transition: 'transform 0.2s, box-shadow 0.2s',
              display: 'flex', alignItems: 'center', gap: '10px',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 12px 40px ${C.secondary}55`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = `0 8px 32px ${C.secondary}40`; }}
          >
            Begin My Career Assessment →
          </button>
          <button onClick={onSkip} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}>
            Skip — I'll do this later
          </button>
        </div>

        <p style={{ marginTop: '28px', fontSize: '12px', color: 'rgba(255,255,255,0.3)', lineHeight: 1.5 }}>
          Your data is only used to personalise your experience. You control AI consent. You can edit or delete answers at any time.
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   STEP 1: PROFILE
═══════════════════════════════════════════════════ */
function ProfileStep({ profile, setProfile, errors, onNext, onBack }) {
  const set = (key, val) => setProfile(p => ({ ...p, [key]: val }));

  const educationLevels = [
    { id: 'high_school', label: 'High School' },
    { id: 'bachelors',   label: "Bachelor's" },
    { id: 'masters',     label: "Master's" },
    { id: 'phd',         label: 'PhD / Research' },
    { id: 'professional',label: 'Working Professional' },
  ];
  const experienceLevels = [
    { id: 'fresher', label: 'Fresher (0 yrs)' },
    { id: '0_1y',   label: '< 1 Year' },
    { id: '1_3y',   label: '1–3 Years' },
    { id: '3_5y',   label: '3–5 Years' },
    { id: '5plus',  label: '5+ Years' },
  ];
  const goals = [
    { id: 'first_job',    label: '🎯 Get My First Job' },
    { id: 'internship',   label: '🏢 Land an Internship' },
    { id: 'switch',       label: '🔀 Switch Career Domain' },
    { id: 'upskill',      label: '📈 Upskill in Current Role' },
    { id: 'research',     label: '🔬 Pursue Research / Higher Ed' },
  ];

  return (
    <div>
      <StepHeader icon="👤" badge="STEP 1 OF 4" title="Tell us about yourself" subtitle="The more context you give, the more precise your Career Twin will be." />

      {/* Domain Selection */}
      <Card style={{ marginBottom: '24px' }}>
        <FieldLabel required error={errors.domain}>Target Career Domain</FieldLabel>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
          {DOMAINS.map(d => (
            <button
              key={d.id}
              onClick={() => { set('domain', d.id); set('targetRole', ''); }}
              style={{
                padding: '14px 16px', borderRadius: '12px', textAlign: 'left',
                border: `2px solid ${profile.domain === d.id ? C.secondary : C.border}`,
                background: profile.domain === d.id ? `${C.secondary}10` : C.card,
                cursor: 'pointer', transition: 'all 0.18s ease',
              }}
            >
              <div style={{ fontSize: '22px', marginBottom: '6px' }}>{d.icon}</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: profile.domain === d.id ? C.secondary : C.text }}>{d.label}</div>
            </button>
          ))}
        </div>
      </Card>

      {/* Target Role */}
      {profile.domain && (
        <Card style={{ marginBottom: '24px' }}>
          <FieldLabel>Target Role</FieldLabel>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {(DOMAINS.find(d => d.id === profile.domain)?.roles || []).map(role => (
              <Pill key={role} label={role} active={profile.targetRole === role} onClick={() => set('targetRole', role)} />
            ))}
          </div>
        </Card>
      )}

      {/* Education + Experience */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <Card>
          <FieldLabel required error={errors.education}>Education Level</FieldLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {educationLevels.map(e => (
              <RadioOption key={e.id} label={e.label} active={profile.education === e.id} onClick={() => set('education', e.id)} />
            ))}
          </div>
        </Card>
        <Card>
          <FieldLabel required error={errors.experience}>Experience Level</FieldLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {experienceLevels.map(e => (
              <RadioOption key={e.id} label={e.label} active={profile.experience === e.id} onClick={() => set('experience', e.id)} />
            ))}
          </div>
        </Card>
      </div>

      {/* Career Goal */}
      <Card style={{ marginBottom: '24px' }}>
        <FieldLabel required error={errors.goal}>Primary Career Goal</FieldLabel>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {goals.map(g => (
            <button
              key={g.id}
              onClick={() => set('goal', g.id)}
              style={{
                padding: '12px 16px', borderRadius: '10px', textAlign: 'left',
                border: `2px solid ${profile.goal === g.id ? C.accent : C.border}`,
                background: profile.goal === g.id ? `${C.accent}10` : C.card,
                color: profile.goal === g.id ? C.accent : C.text,
                fontWeight: profile.goal === g.id ? 700 : 500, fontSize: '13.5px',
                cursor: 'pointer', transition: 'all 0.18s ease',
              }}
            >
              {g.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Privacy Consent */}
      <Card style={{ marginBottom: '32px', background: `${C.primary}05` }}>
        <div style={{ fontSize: '12px', color: C.muted, fontWeight: 600, letterSpacing: '0.8px', marginBottom: '12px' }}>PRIVACY & AI CONSENT</div>
        {[
          { key: 'consentAI', label: 'Allow AI to analyse my skills and generate personalised scores and roadmaps' },
          { key: 'consentPrivacy', label: 'Share my anonymous skill data for platform improvement (no personal identifiers)' },
        ].map(c => (
          <label key={c.key} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', marginBottom: '8px' }}>
            <input type="checkbox" checked={profile[c.key]} onChange={e => set(c.key, e.target.checked)}
              style={{ marginTop: '2px', accentColor: C.secondary, width: '15px', height: '15px' }} />
            <span style={{ fontSize: '13px', color: C.text, lineHeight: 1.5 }}>{c.label}</span>
          </label>
        ))}
      </Card>

      <NavButtons onNext={onNext} onBack={onBack} nextLabel="Continue to Skills →" />
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   STEP 2: SKILL DECLARATION
═══════════════════════════════════════════════════ */
function SkillsStep({ domain, selected, setSelected, onNext, onBack }) {
  const [activeTab, setActiveTab] = useState(domain || 'cse');
  const [search, setSearch] = useState('');
  const [customSkill, setCustomSkill] = useState('');

  const branches = [
    { id: 'cse', label: '💻 Computer Science (CSE)' },
    { id: 'ece', label: '⚡ Electronics & Comm (ECE)' },
    { id: 'mechanical', label: '⚙️ Mechanical Engineering' },
    { id: 'data', label: '🤖 Data & AI' },
    { id: 'all', label: '🌐 All Skill Pools' },
  ];

  let displayPool = [];
  if (activeTab === 'all') {
    displayPool = Array.from(new Set(Object.values(SKILL_POOL).flat()));
  } else {
    displayPool = SKILL_POOL[activeTab] || SKILL_POOL[domain] || SKILL_POOL.cse;
  }

  if (search.trim()) {
    displayPool = displayPool.filter(s => s.toLowerCase().includes(search.toLowerCase().trim()));
  }

  const toggleSkill = (name) => {
    setSelected(prev => {
      const exists = prev.find(s => s.name === name);
      if (exists) return prev.filter(s => s.name !== name);
      return [...prev, { name, level: 50 }];
    });
  };

  const handleAddCustom = (e) => {
    if (e) e.preventDefault();
    if (!customSkill.trim()) return;
    const clean = customSkill.trim();
    if (!selected.some(s => s.name.toLowerCase() === clean.toLowerCase())) {
      setSelected(prev => [...prev, { name: clean, level: 50 }]);
    }
    setCustomSkill('');
  };

  const setLevel = (name, level) => {
    setSelected(prev => prev.map(s => s.name === name ? { ...s, level } : s));
  };

  const levelLabels = [
    { val: 30, label: 'Learning',     color: C.warning },
    { val: 55, label: 'Intermediate', color: C.secondary },
    { val: 78, label: 'Advanced',     color: C.success },
  ];

  return (
    <div>
      <StepHeader icon="⚡" badge="STEP 2 OF 4" title="Declare your current skills" subtitle="Select every skill you have experience with across Computer Science (CSE), Electronics (ECE), Mechanical Engineering, and AI domains." />

      {/* Branch / Category Filter Bar */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '16px' }}>
        {branches.map(b => (
          <button
            key={b.id}
            type="button"
            onClick={() => setActiveTab(b.id)}
            style={{
              padding: '8px 16px', borderRadius: '12px', fontSize: '13px', fontWeight: 700,
              whiteSpace: 'nowrap', cursor: 'pointer', transition: 'all 0.15s ease',
              border: activeTab === b.id ? `2px solid ${C.secondary}` : `1px solid ${C.border}`,
              background: activeTab === b.id ? C.secondary : C.card,
              color: activeTab === b.id ? '#FFFFFF' : C.muted,
              boxShadow: activeTab === b.id ? '0 4px 12px rgba(37,99,235,0.2)' : 'none'
            }}
          >
            {b.label}
          </button>
        ))}
      </div>

      {/* Search & Custom Add Input */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <input
          type="text"
          placeholder="🔍 Search skills (e.g. Embedded C, SolidWorks, Java, VLSI)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1, padding: '10px 14px', borderRadius: '10px', border: `1px solid ${C.border}`,
            fontSize: '13px', outline: 'none', background: C.card
          }}
        />
        <form onSubmit={handleAddCustom} style={{ display: 'flex', gap: '6px' }}>
          <input
            type="text"
            placeholder="Add custom skill..."
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            style={{
              width: '160px', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${C.border}`,
              fontSize: '13px', outline: 'none', background: C.card
            }}
          />
          <button
            type="submit"
            style={{
              padding: '10px 14px', borderRadius: '10px', border: 'none', background: C.accent,
              color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer'
            }}
          >
            ➕ Add
          </button>
        </form>
      </div>

      <Card style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <FieldLabel>{selected.length > 0 ? `${selected.length} skill${selected.length > 1 ? 's' : ''} selected` : 'Select the skills you know'}</FieldLabel>
          {selected.length > 0 && (
            <button onClick={() => setSelected([])} style={{ fontSize: '12px', color: C.muted, background: 'none', border: 'none', cursor: 'pointer' }}>Clear all</button>
          )}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', maxHeight: '280px', overflowY: 'auto', paddingRight: '4px' }}>
          {displayPool.map(skill => {
            const sel = selected.find(s => s.name === skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                style={{
                  padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: 600,
                  border: `2px solid ${sel ? C.accent : C.border}`,
                  background: sel ? `${C.accent}15` : C.card,
                  color: sel ? C.accent : C.muted,
                  cursor: 'pointer', transition: 'all 0.15s ease',
                }}
              >
                {sel ? '✓ ' : ''}{skill}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Level rating for selected skills */}
      {selected.length > 0 && (
        <Card style={{ marginBottom: '32px' }}>
          <FieldLabel>Rate your level for each selected skill</FieldLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {selected.map(s => (
              <div key={s.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '13.5px', fontWeight: 700, color: C.text }}>{s.name}</span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: s.level >= 70 ? C.success : s.level >= 45 ? C.secondary : C.warning }}>
                    {s.level >= 70 ? '● Advanced' : s.level >= 45 ? '● Intermediate' : '● Learning'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {levelLabels.map(lv => (
                    <button
                      key={lv.val}
                      type="button"
                      onClick={() => setLevel(s.name, lv.val)}
                      style={{
                        flex: 1, padding: '7px 0', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600,
                        border: `2px solid ${Math.abs(s.level - lv.val) < 15 ? lv.color : C.border}`,
                        background: Math.abs(s.level - lv.val) < 15 ? `${lv.color}15` : C.bg,
                        color: Math.abs(s.level - lv.val) < 15 ? lv.color : C.muted,
                        cursor: 'pointer', transition: 'all 0.15s',
                      }}
                    >
                      {lv.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <NavButtons onNext={onNext} onBack={onBack} nextLabel="Continue to Assessment →" />
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   STEP 3: ADAPTIVE ASSESSMENT
═══════════════════════════════════════════════════ */
function AssessmentStep({ questions, currentQ, selectedOption, showExplanation, onSelect, onNext, onSkipAll, answers }) {
  if (!questions.length) return null;
  const q = questions[currentQ];
  const isLast = currentQ === questions.length - 1;

  return (
    <div>
      <StepHeader
        icon="🧠"
        badge="STEP 3 OF 4"
        title="Quick Skill Assessment"
        subtitle={`${questions.length} adaptive questions calibrated to your target domain. There's no time pressure — think carefully.`}
      />

      {/* Progress dots */}
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginBottom: '28px' }}>
        {questions.map((_, i) => {
          const ans = answers[i];
          const color = ans ? (ans.correct ? C.success : C.risk) : i === currentQ ? C.secondary : C.border;
          return <div key={i} style={{ width: i === currentQ ? '28px' : '10px', height: '10px', borderRadius: '5px', background: color, transition: 'all 0.3s ease' }} />;
        })}
      </div>

      <Card style={{ marginBottom: '20px' }}>
        {/* Q counter */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '18px' }}>
          <span style={{ fontSize: '11px', fontWeight: 800, color: C.accent, letterSpacing: '1px' }}>QUESTION {currentQ + 1} / {questions.length}</span>
          <button onClick={onSkipAll} style={{ fontSize: '11px', color: C.muted, background: 'none', border: 'none', cursor: 'pointer' }}>Skip assessment</button>
        </div>

        <p style={{ fontSize: '17px', fontWeight: 700, color: C.text, lineHeight: 1.55, marginBottom: '24px' }}>
          {q.q}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {q.options.map((opt, i) => {
            let bg = C.card, border = C.border, color = C.text, fontW = 500;
            if (selectedOption !== null) {
              if (i === q.correct) { bg = `${C.success}12`; border = C.success; color = '#065f46'; fontW = 700; }
              else if (i === selectedOption && i !== q.correct) { bg = '#FEF2F2'; border = '#FCA5A5'; color = '#991B1B'; fontW = 700; }
            } else if (selectedOption === null) {
              // hover state handled via onMouseEnter
            }
            return (
              <button
                key={i}
                onClick={() => selectedOption === null && onSelect(i)}
                disabled={selectedOption !== null}
                style={{
                  padding: '13px 18px', borderRadius: '10px', textAlign: 'left',
                  border: `2px solid ${border}`, background: bg, color,
                  fontWeight: fontW, fontSize: '14px', cursor: selectedOption === null ? 'pointer' : 'default',
                  transition: 'all 0.18s ease', display: 'flex', alignItems: 'center', gap: '10px',
                }}
              >
                <span style={{ width: '22px', height: '22px', borderRadius: '50%', border: `2px solid ${border}`, display: 'grid', placeItems: 'center', fontSize: '11px', fontWeight: 800, flexShrink: 0, color }}>
                  {selectedOption !== null && i === q.correct ? '✓' : selectedOption === i && i !== q.correct ? '✗' : String.fromCharCode(65 + i)}
                </span>
                {opt}
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {showExplanation && (
          <div style={{ marginTop: '18px', padding: '14px 16px', borderRadius: '10px', background: selectedOption === q.correct ? `${C.success}10` : '#FEF9F0', border: `1px solid ${selectedOption === q.correct ? C.success : C.warning}40` }}>
            <span style={{ fontWeight: 700, fontSize: '12px', color: selectedOption === q.correct ? C.success : C.warning }}>
              {selectedOption === q.correct ? '✓ Correct — ' : '✗ Incorrect — '}
            </span>
            <span style={{ fontSize: '13px', color: C.text }}>{q.explanation}</span>
          </div>
        )}
      </Card>

      {showExplanation && (
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={onNext}
            style={{
              background: `linear-gradient(135deg, ${C.secondary}, ${C.accent})`,
              color: 'white', border: 'none', padding: '13px 36px', borderRadius: '12px',
              fontSize: '14px', fontWeight: 700, cursor: 'pointer',
            }}
          >
            {isLast ? 'Generate My Career Launch Report →' : 'Next Question →'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   STEP 4: PROCESSING
═══════════════════════════════════════════════════ */
function ProcessingStep({ processingIdx, messages }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', background: `linear-gradient(135deg, ${C.primary} 0%, #1a3060 100%)`,
      padding: '48px 24px',
    }}>
      {/* Animated orb */}
      <div style={{ position: 'relative', width: '120px', height: '120px', marginBottom: '40px' }}>
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          background: `conic-gradient(${C.accent}, ${C.secondary}, ${C.accent})`,
          animation: 'ob-spin 1.4s linear infinite',
        }} />
        <div style={{
          position: 'absolute', inset: '8px', borderRadius: '50%', background: C.primary,
          display: 'grid', placeItems: 'center', fontSize: '36px',
        }}>
          🤖
        </div>
      </div>

      <h2 style={{ fontSize: '28px', fontWeight: 800, color: 'white', marginBottom: '12px', fontFamily: "'Outfit', sans-serif" }}>
        Building Your Career Twin
      </h2>
      <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.5)', marginBottom: '40px', textAlign: 'center' }}>
        Our AI is analysing your profile against real industry benchmarks
      </p>

      {/* Cycling messages */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', maxWidth: '420px' }}>
        {messages.map((msg, i) => {
          const done = i < processingIdx;
          const active = i === processingIdx;
          return (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
              borderRadius: '10px', background: active ? 'rgba(255,255,255,0.08)' : 'transparent',
              transition: 'all 0.3s ease', opacity: done || active ? 1 : 0.3,
            }}>
              <div style={{ width: '20px', height: '20px', borderRadius: '50%', flexShrink: 0, display: 'grid', placeItems: 'center',
                background: done ? C.success : active ? C.secondary : 'rgba(255,255,255,0.1)',
                fontSize: '11px', color: 'white', fontWeight: 800, transition: 'all 0.3s',
              }}>
                {done ? '✓' : active ? '…' : ''}
              </div>
              <span style={{ fontSize: '14px', color: done ? 'rgba(255,255,255,0.7)' : active ? 'white' : 'rgba(255,255,255,0.3)', fontWeight: active ? 700 : 400 }}>
                {msg}
              </span>
            </div>
          );
        })}
      </div>

      <style>{`@keyframes ob-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   STEP 5: CAREER LAUNCH REPORT
═══════════════════════════════════════════════════ */
function ReportStep({ report, profile, auth, onComplete }) {
  const { readiness, strengths, gaps, roleMatch, sprint, correctCount, totalQ } = report;
  const domain = DOMAINS.find(d => d.id === profile.domain);
  const sprintTypeColors = { learn: C.secondary, build: C.accent, assess: C.warning, update: C.success, apply: C.risk };

  const readinessColor = readiness >= 70 ? C.success : readiness >= 50 ? C.secondary : C.warning;
  const readinessBand = readiness >= 75 ? 'Industry Ready' : readiness >= 55 ? 'Progressing' : 'Early Stage';

  return (
    <div>
      {/* Header */}
      <div style={{ textAlign: 'center', padding: '32px 0 40px', borderBottom: `1px solid ${C.border}`, marginBottom: '32px' }}>
        <div style={{ display: 'inline-block', background: `${C.success}15`, border: `1px solid ${C.success}40`, borderRadius: '20px', padding: '6px 16px', marginBottom: '16px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, color: C.success, letterSpacing: '1px' }}>✓ YOUR CAREER LAUNCH REPORT IS READY</span>
        </div>
        <h1 style={{ fontSize: '34px', fontWeight: 800, color: C.text, fontFamily: "'Outfit', sans-serif", marginBottom: '8px' }}>
          {auth?.user?.split(' ')[0]}'s Career Intelligence Profile
        </h1>
        <p style={{ fontSize: '15px', color: C.muted }}>
          {domain?.icon} Targeting <strong style={{ color: C.text }}>{profile.targetRole || domain?.label || 'your domain'}</strong> · Assessment: {correctCount}/{totalQ} correct
        </p>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
        {/* Readiness Score */}
        <Card style={{ textAlign: 'center', padding: '28px 20px' }}>
          <div style={{ position: 'relative', width: '100px', height: '100px', margin: '0 auto 16px' }}>
            <svg width="100" height="100" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke={C.border} strokeWidth="9" />
              <circle cx="50" cy="50" r="42" fill="none" stroke={readinessColor} strokeWidth="9"
                strokeDasharray={`${2 * Math.PI * 42}`}
                strokeDashoffset={`${2 * Math.PI * 42 * (1 - readiness / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 1s ease' }}
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
              <span style={{ fontSize: '22px', fontWeight: 800, color: readinessColor }}>{readiness}%</span>
            </div>
          </div>
          <div style={{ fontSize: '11px', fontWeight: 800, color: C.muted, letterSpacing: '1px', marginBottom: '4px' }}>INDUSTRY READINESS</div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: readinessColor }}>{readinessBand}</div>
          <div style={{ fontSize: '11.5px', color: C.muted, marginTop: '6px', lineHeight: 1.4 }}>Algorithmic score based on skills, education, experience & assessment</div>
        </Card>

        {/* Role Match */}
        <Card style={{ textAlign: 'center', padding: '28px 20px' }}>
          <div style={{ width: '100px', height: '100px', margin: '0 auto 16px', borderRadius: '50%', background: `${C.secondary}10`, display: 'grid', placeItems: 'center' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: C.secondary }}>{roleMatch}%</span>
          </div>
          <div style={{ fontSize: '11px', fontWeight: 800, color: C.muted, letterSpacing: '1px', marginBottom: '4px' }}>ROLE SKILL MATCH</div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: C.secondary }}>{profile.targetRole || domain?.label}</div>
          <div style={{ fontSize: '11.5px', color: C.muted, marginTop: '6px', lineHeight: 1.4 }}>Based on % of required skills you already possess</div>
        </Card>

        {/* Assessment */}
        <Card style={{ textAlign: 'center', padding: '28px 20px' }}>
          <div style={{ width: '100px', height: '100px', margin: '0 auto 16px', borderRadius: '50%', background: `${C.accent}10`, display: 'grid', placeItems: 'center' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: C.accent }}>{totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0}%</span>
          </div>
          <div style={{ fontSize: '11px', fontWeight: 800, color: C.muted, letterSpacing: '1px', marginBottom: '4px' }}>KNOWLEDGE SCORE</div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: C.accent }}>{correctCount} of {totalQ} correct</div>
          <div style={{ fontSize: '11.5px', color: C.muted, marginTop: '6px', lineHeight: 1.4 }}>Domain-specific conceptual knowledge assessment</div>
        </Card>
      </div>

      {/* Strengths */}
      {strengths.length > 0 && (
        <Card style={{ marginBottom: '24px', borderLeft: `4px solid ${C.accent}` }}>
          <SectionHeader icon="🏆" title="Your Top Strengths" color={C.accent} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {strengths.map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', padding: '14px', background: `${C.accent}08`, borderRadius: '10px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${C.accent}20`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: '16px', fontWeight: 800, color: C.accent }}>#{i + 1}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                    <span style={{ fontWeight: 800, fontSize: '15px', color: C.text }}>{s.skill}</span>
                    <span style={{ padding: '2px 10px', borderRadius: '10px', background: `${C.success}15`, color: C.success, fontSize: '11px', fontWeight: 700 }}>
                      {s.level >= 70 ? 'Advanced' : s.level >= 45 ? 'Intermediate' : 'Learning'} · {s.level}%
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: C.muted, margin: 0, lineHeight: 1.55 }}>{s.insight}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Priority Gaps */}
      {gaps.length > 0 && (
        <Card style={{ marginBottom: '24px', borderLeft: `4px solid ${C.risk}` }}>
          <SectionHeader icon="🎯" title="Priority Skill Gaps to Close" color={C.risk} subtitle="Closing these gaps will have the greatest impact on your industry readiness score." />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {gaps.map((g, i) => {
              const pct = Math.round((g.current / g.minLevel) * 100);
              return (
                <div key={i} style={{ padding: '14px', border: `1px solid ${C.border}`, borderRadius: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 700, fontSize: '14px', color: C.text }}>{g.skill}</span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: C.risk }}>
                      Gap: {g.gap} pts — need {g.minLevel}%, have {g.current}%
                    </span>
                  </div>
                  <div style={{ height: '8px', background: C.border, borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, pct)}%`, background: `linear-gradient(90deg, ${C.risk}, ${C.warning})`, borderRadius: '4px' }} />
                  </div>
                  <div style={{ fontSize: '12px', color: C.muted, marginTop: '6px' }}>
                    Current: {g.current}% → Required: {g.minLevel}% · Priority: {g.priority || 'HIGH'}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* 7-Day Sprint */}
      <Card style={{ marginBottom: '32px', borderLeft: `4px solid ${C.secondary}` }}>
        <SectionHeader icon="🗓️" title="Your 7-Day Starter Sprint" color={C.secondary} subtitle="A personalised action plan based on your highest-priority gap. Complete this to see your readiness score rise." />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {sprint.map((day, i) => {
            const color = sprintTypeColors[day.type] || C.secondary;
            return (
              <div key={i} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, marginTop: '2px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${color}15`, display: 'grid', placeItems: 'center', fontSize: '17px' }}>
                    {day.icon}
                  </div>
                  {i < sprint.length - 1 && <div style={{ width: '2px', height: '20px', background: C.border, marginTop: '4px' }} />}
                </div>
                <div style={{ paddingBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 800, color, letterSpacing: '0.5px' }}>{day.day}</span>
                    <span style={{ fontSize: '10px', color, background: `${color}15`, padding: '1px 7px', borderRadius: '8px', fontWeight: 700, textTransform: 'uppercase' }}>{day.type}</span>
                  </div>
                  <p style={{ fontSize: '13.5px', color: C.text, margin: 0, lineHeight: 1.55 }}>{day.task}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Disclaimer */}
      <div style={{ padding: '14px 16px', background: `${C.warning}10`, border: `1px solid ${C.warning}30`, borderRadius: '10px', marginBottom: '28px' }}>
        <p style={{ margin: 0, fontSize: '12px', color: C.muted, lineHeight: 1.5 }}>
          ⚠️ <strong>Score Disclaimer:</strong> All scores are algorithmic estimates based on your declared skills, education, and assessment results. They are not guarantees of selection or performance. Accuracy improves as you add verified evidence to your Digital Twin.
        </p>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center', paddingBottom: '32px' }}>
        <button
          onClick={onComplete}
          style={{
            background: `linear-gradient(135deg, ${C.secondary}, ${C.accent})`,
            color: 'white', border: 'none', padding: '16px 52px',
            borderRadius: '14px', fontSize: '16px', fontWeight: 800,
            cursor: 'pointer', boxShadow: `0 8px 28px ${C.secondary}35`,
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = ''; }}
        >
          Launch My Career Dashboard →
        </button>
        <p style={{ fontSize: '13px', color: C.muted, marginTop: '12px' }}>
          Your Career Twin, readiness score, and sprint plan are now saved to your dashboard.
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   SHARED LAYOUT HELPERS
═══════════════════════════════════════════════════ */
function Card({ children, style = {} }) {
  return (
    <div style={{
      background: C.card, borderRadius: '16px', border: `1px solid ${C.border}`,
      padding: '24px', boxShadow: '0 1px 4px rgba(15,23,42,0.05)',
      ...style,
    }}>
      {children}
    </div>
  );
}

function StepHeader({ icon, badge, title, subtitle }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <div style={{ fontSize: '11px', fontWeight: 800, color: C.accent, letterSpacing: '1.5px', marginBottom: '10px' }}>{icon} {badge}</div>
      <h2 style={{ fontSize: '26px', fontWeight: 800, color: C.text, fontFamily: "'Outfit', sans-serif", margin: '0 0 8px', letterSpacing: '-0.02em' }}>{title}</h2>
      <p style={{ fontSize: '14.5px', color: C.muted, margin: 0, lineHeight: 1.6 }}>{subtitle}</p>
    </div>
  );
}

function SectionHeader({ icon, title, color, subtitle }) {
  return (
    <div style={{ marginBottom: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: subtitle ? '6px' : 0 }}>
        <span style={{ fontSize: '18px' }}>{icon}</span>
        <span style={{ fontWeight: 800, fontSize: '16px', color: C.text }}>{title}</span>
      </div>
      {subtitle && <p style={{ margin: 0, fontSize: '13px', color: C.muted, lineHeight: 1.5 }}>{subtitle}</p>}
    </div>
  );
}

function RadioOption({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '9px 14px', borderRadius: '8px', textAlign: 'left', width: '100%',
        border: `2px solid ${active ? C.secondary : C.border}`,
        background: active ? `${C.secondary}10` : C.card,
        color: active ? C.secondary : C.text,
        fontWeight: active ? 700 : 500, fontSize: '13.5px',
        cursor: 'pointer', transition: 'all 0.15s ease',
        display: 'flex', alignItems: 'center', gap: '10px',
      }}
    >
      <span style={{
        width: '16px', height: '16px', borderRadius: '50%', flexShrink: 0,
        border: `2px solid ${active ? C.secondary : C.border}`,
        background: active ? C.secondary : 'transparent',
        display: 'grid', placeItems: 'center',
      }}>
        {active && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'white' }} />}
      </span>
      {label}
    </button>
  );
}

function NavButtons({ onNext, onBack, nextLabel = 'Continue →', backLabel = '← Back' }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '32px' }}>
      {onBack ? (
        <button onClick={onBack} style={{ background: 'none', border: `1px solid ${C.border}`, color: C.muted, padding: '11px 22px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
          {backLabel}
        </button>
      ) : <div />}
      <button
        onClick={onNext}
        style={{
          background: `linear-gradient(135deg, ${C.secondary}, ${C.accent})`,
          color: 'white', border: 'none', padding: '12px 28px', borderRadius: '10px',
          fontSize: '14.5px', fontWeight: 700, cursor: 'pointer',
          boxShadow: `0 4px 16px ${C.secondary}30`, transition: 'opacity 0.2s',
        }}
      >
        {nextLabel}
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════════════ */
export default function OnboardingFlow({ auth, onComplete, onSkip }) {
  const PROCESSING_MESSAGES = [
    'Parsing your skill declarations…',
    'Matching against 1,200+ industry roles…',
    'Running AI gap detection engine…',
    'Calibrating your personalised readiness score…',
    'Generating your 7-day sprint plan…',
    'Finalising your Career Launch Report…',
  ];

  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({
    name: auth?.user || '',
    domain: '', targetRole: '', education: '', experience: '',
    workStyle: '', goal: '', consentAI: true, consentPrivacy: true,
  });
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [questions, setQuestions]     = useState([]);
  const [currentQ, setCurrentQ]       = useState(0);
  const [answers, setAnswers]         = useState([]);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [showExp, setShowExp]         = useState(false);
  const [report, setReport]           = useState(null);
  const [processingIdx, setProcessingIdx] = useState(0);
  const [errors, setErrors] = useState({});

  // Load questions when entering assessment step
  useEffect(() => {
    if (step === 3) {
      const pool = QUESTION_BANK[profile.domain] || QUESTION_BANK.general;
      setQuestions(pool);
      setCurrentQ(0);
      setAnswers([]);
      setSelectedOpt(null);
      setShowExp(false);
    }
  }, [step, profile.domain]);

  // Processing animation
  useEffect(() => {
    if (step !== 4) return;
    setProcessingIdx(0);
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setProcessingIdx(i);
      if (i >= PROCESSING_MESSAGES.length - 1) {
        clearInterval(timer);
        const r = generateReport(profile, selectedSkills, answers);
        setReport(r);
        setTimeout(() => setStep(5), 700);
      }
    }, 750);
    return () => clearInterval(timer);
  }, [step]);

  const validateProfile = () => {
    const e = {};
    if (!profile.domain)     e.domain     = 'Required';
    if (!profile.education)  e.education  = 'Required';
    if (!profile.experience) e.experience = 'Required';
    if (!profile.goal)       e.goal       = 'Required';
    if (Object.keys(e).length) { setErrors(e); return false; }
    return true;
  };

  const handleAnswer = (optIdx) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    setShowExp(true);
    setAnswers(prev => [...prev, { correct: optIdx === questions[currentQ].correct }]);
  };

  const handleNextQ = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(q => q + 1);
      setSelectedOpt(null);
      setShowExp(false);
    } else {
      setStep(4);
    }
  };

  const handleSkipAssessment = () => {
    setAnswers([]);
    setStep(4);
  };

  const handleComplete = () => {
    // Save skills to backend silently
    selectedSkills.forEach(s => skillsApi.add({ skill: s.name, level: s.level }).catch(() => {}));
    onComplete(report);
  };

  // ─── Render ───
  const isDark = step === 0 || step === 4;

  return (
    <div style={{
      minHeight: '100vh',
      background: isDark ? `linear-gradient(135deg, ${C.primary} 0%, #152a50 50%, #0e1e3c 100%)` : C.bg,
      fontFamily: "'DM Sans', 'Outfit', sans-serif",
      transition: 'background 0.5s ease',
    }}>
      {/* Sticky progress bar on input steps */}
      {step >= 1 && step <= 3 && (
        <ProgressBar step={step} totalSteps={4} onSkip={onSkip} />
      )}

      {/* Content */}
      <div style={{
        maxWidth: step === 0 || step === 4 ? '100%' : '720px',
        margin: '0 auto',
        padding: step === 0 || step === 4 ? '0' : '40px 24px 24px',
      }}>
        {step === 0 && <WelcomeStep auth={auth} onStart={() => setStep(1)} onSkip={onSkip} />}

        {step === 1 && (
          <ProfileStep
            profile={profile}
            setProfile={setProfile}
            errors={errors}
            onNext={() => { if (validateProfile()) setStep(2); }}
            onBack={() => setStep(0)}
          />
        )}

        {step === 2 && (
          <SkillsStep
            domain={profile.domain}
            selected={selectedSkills}
            setSelected={setSelectedSkills}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}

        {step === 3 && questions.length > 0 && (
          <AssessmentStep
            questions={questions}
            currentQ={currentQ}
            selectedOption={selectedOpt}
            showExplanation={showExp}
            answers={answers}
            onSelect={handleAnswer}
            onNext={handleNextQ}
            onSkipAll={handleSkipAssessment}
          />
        )}

        {step === 4 && (
          <ProcessingStep processingIdx={processingIdx} messages={PROCESSING_MESSAGES} />
        )}

        {step === 5 && report && (
          <ReportStep report={report} profile={profile} auth={auth} onComplete={handleComplete} />
        )}
      </div>
    </div>
  );
}
