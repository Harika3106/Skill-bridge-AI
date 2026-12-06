const http = require('http');

async function testAdvice() {
  // First login as student
  const loginData = JSON.stringify({ email: 'student@skillbridge.ai', password: 'password123' });
  const loginOptions = {
    hostname: 'localhost',
    port: 8080,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(loginData)
    }
  };

  const loginRes = await new Promise((resolve, reject) => {
    const req = http.request(loginOptions, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(JSON.parse(body)));
    });
    req.on('error', reject);
    req.write(loginData);
    req.end();
  });

  const token = loginRes.token;
  console.log('Login successful! Token acquired.');

  const questions = [
    'How can I improve my Industry Readiness Score?',
    'what is my best job',
    'What skills am I missing for an AI Engineer?',
    'Analyze my resume and suggest top highlights.',
    'What stipend can I expect for backend roles?',
    'How to prepare for coding interview?'
  ];

  for (const q of questions) {
    const reqData = JSON.stringify({ question: q });
    const options = {
      hostname: 'localhost',
      port: 8080,
      path: '/api/ai/career-advice',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Content-Length': Buffer.byteLength(reqData)
      }
    };

    const resObj = await new Promise((resolve, reject) => {
      const req = http.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => resolve(JSON.parse(body)));
      });
      req.on('error', reject);
      req.write(reqData);
      req.end();
    });

    console.log('\n----------------------------------------');
    console.log('QUESTION:', q);
    console.log('ANSWER:', resObj.answer);
    console.log('NEXT STEPS:', resObj.nextSteps);
  }
}

// Wait for Spring Boot to be ready then test
setTimeout(testAdvice, 5000);
