const http = require('http');
const fs = require('fs');
const hostname = '127.0.0.1';
const os = require('os');
const port = 3000;

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain');
  // Example OS routes
  if (req.url === '/os-info') {
    const info = {
      hostname: os.hostname(),
      platform: os.platform(),
      release: os.release(),
      type: os.type(),
    };
    res.statusCode = 200;
    res.end(`OS info:\n${JSON.stringify(info, null, 2)}`);
    return;
  }

  if (req.url === '/os-memory') {
    const details = {
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      uptimeSeconds: os.uptime(),
      cpus: os.cpus().length,
     
    };
    res.statusCode = 200;
    res.end(`OS memory/cpu details:\n${JSON.stringify(details, null, 2)}`);
    return;
  }
  if (req.url === '/create') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      fs.writeFile('new.txt', body, (err) => {
        if (err) {
          res.statusCode = 500;
          res.end('Error creating file');
          return;
        }
        console.log('wrote');
        res.statusCode = 201;
        res.end('File created: new.txt');
      });
    });
    return;
  }

  if (req.url === '/read' && req.method === 'GET') {
    fs.readFile('new.txt', 'utf8', (err, data) => {
      if (err) {
        res.statusCode = 404;
        res.end('File not found. Create it first at /create');
        return;
      }
      res.statusCode = 200;
      res.end(`File contents:\n${data}`);
    });
    return;
  }

  res.statusCode = 200;
  res.end('Hello from the most basic Node.js HTTP server!\nUse /create to write new.txt and /read to read it.');
});

server.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});
fs.readFile