#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const rawArgs = process.argv.slice(2);
const args = {};
rawArgs.forEach((a, i) => {
	if (a.startsWith('--')) {
		const key = a.replace(/^--/, '');
		const val = rawArgs[i+1] && !rawArgs[i+1].startsWith('--') ? rawArgs[i+1] : true;
		args[key] = val;
	}
});

const tasksFile = path.join(__dirname, 'tasks.json');
const template = args.template || args.t || 'sample_campaign.js';
const name = args.name || args.n || `task-${Date.now()}`;
const now = Date.now();
const owner = args.owner || process.env.USER || process.env.USERNAME || 'local';
const payload = {
  id: now,
  template,
  name,
  status: 'pending',
  owner,
  enqueuedAt: now,
  createdAt: now,
  retryCount: 0,
  nextAttempt: now
};

let tasks = [];
if (fs.existsSync(tasksFile)) tasks = JSON.parse(fs.readFileSync(tasksFile, 'utf8') || '[]');

tasks.push(payload);
fs.writeFileSync(tasksFile, JSON.stringify(tasks, null, 2), 'utf8');
console.log('Enqueued task:', payload);
