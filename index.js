import http from 'http';
import fs from 'fs';
import nodemailer from 'nodemailer';
import os from 'os';
import dotenv from 'dotenv';

dotenv.config();

const hostname = '127.0.0.1';
const port = 3000;

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'nodemailer489@gmail.com',
    pass: process.env.GOOGLE_APP_PASSWORD?.replace(/\s+/g, ''),
  },
});

try {
  await transporter.verify();
  console.log('Server is ready to take our messages');
} catch (err) {
  console.error('Verification failed:', err);
}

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
// node mailer 

if(req.url ==='/signup' && req.method === 'POST'){
  let body = "";
  req.on("data", (chunk)=>{
    body+=chunk;
  })

  req.on("end", async()=>{
    try{
      const {name, email}= JSON.parse(body);
      await transporter.sendMail(
        {
          from: "nodemailer489@gmail.com",
          to : email,
          subject: " Welcome to our app",
          text: `HEy ${name}, weclome to our app`
        }
      );
      res.end("email sent");
    }
    catch(error){
       console.log(error);
       res.end("something went wrong");
    }
  });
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
