const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

console.log('========================================================');
console.log('SkillBridge AI Backend Bootstrapper & Runner');
console.log('========================================================');

// 1. Locate JDK 21
let javaHome = process.env.JAVA_HOME;
const candidateJdks = [
  'C:\\Program Files\\Eclipse Adoptium\\jdk-21.0.12.101-hotspot',
  'C:\\Program Files\\Eclipse Adoptium\\jdk-21',
  'C:\\Program Files\\Android\\Android Studio\\jbr',
  'C:\\Program Files\\Java\\jdk-21'
];

if (!javaHome || !fs.existsSync(path.join(javaHome, 'bin', 'java.exe'))) {
  for (const candidate of candidateJdks) {
    if (fs.existsSync(path.join(candidate, 'bin', 'java.exe'))) {
      javaHome = candidate;
      break;
    }
  }
}

if (javaHome && fs.existsSync(path.join(javaHome, 'bin', 'java.exe'))) {
  console.log(`[✓] JDK 21 Found: ${javaHome}`);
} else {
  console.log('[!] Warning: Specific JDK 21 folder not auto-detected. Using system default Java.');
}

// 2. Ensure Maven is available locally
const backendDir = __dirname;
const mavenDir = path.join(backendDir, '.mvn', 'apache-maven-3.9.9');
const mvnCmd = path.join(mavenDir, 'bin', 'mvn.cmd');

if (!fs.existsSync(mvnCmd)) {
  console.log('[...] Downloading Maven automatically for zero-setup execution...');
  const zipPath = path.join(process.env.TEMP || 'C:\\Windows\\Temp', 'maven.zip');
  const mvnUrl = 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip';

  try {
    const psCmd = `powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri '${mvnUrl}' -OutFile '${zipPath}'; Expand-Archive -Path '${zipPath}' -DestinationPath '${path.join(backendDir, '.mvn')}' -Force; Remove-Item '${zipPath}' -ErrorAction SilentlyContinue"`;
    execSync(psCmd, { stdio: 'inherit' });
  } catch (err) {
    console.error('Failed to download Maven automatically:', err.message);
  }
}

if (fs.existsSync(mvnCmd)) {
  console.log(`[✓] Maven Engine Ready: ${mvnCmd}`);
} else {
  console.error('[X] Could not prepare Maven. Please check internet connection or install Maven manually.');
  process.exit(1);
}

// 3. Clean stale .lastUpdated lock files in local .m2 repository
try {
  const m2Repo = path.join(process.env.USERPROFILE || 'C:\\Users\\USER', '.m2', 'repository');
  if (fs.existsSync(m2Repo)) {
    const cleanCmd = `powershell -Command "Get-ChildItem -Path '${m2Repo}' -Recurse -Filter '*.lastUpdated' -ErrorAction SilentlyContinue | Remove-Item -Force"`;
    execSync(cleanCmd, { stdio: 'ignore' });
  }
} catch (_) {}

// 4. Launch Spring Boot application
console.log('\n[🚀] Starting Spring Boot 3.4.3 Backend on http://localhost:8080/api ...\n');

const env = { ...process.env };

// 3b. Read .env file if present
const envPaths = [
  path.join(backendDir, '..', '.env'),
  path.join(backendDir, '.env')
];
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    console.log(`[✓] Environment configuration loaded from ${envPath}`);
    try {
      const content = fs.readFileSync(envPath, 'utf8');
      content.split(/\r?\n/).forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
          const idx = trimmed.indexOf('=');
          const key = trimmed.substring(0, idx).trim();
          const val = trimmed.substring(idx + 1).trim().replace(/^["']|["']$/g, '');
          if (key) {
            env[key] = val;
          }
        }
      });
    } catch (e) {
      console.warn(`Could not parse ${envPath}:`, e.message);
    }
  }
}
if (javaHome) env.JAVA_HOME = javaHome;
env.PATH = `${path.join(javaHome || '', 'bin')};${path.join(mavenDir, 'bin')};${env.PATH}`;

const child = spawn(mvnCmd, ['spring-boot:run'], {
  cwd: backendDir,
  env,
  stdio: 'inherit',
  shell: true
});

child.on('exit', (code) => {
  console.log(`Backend process exited with code ${code}`);
});
