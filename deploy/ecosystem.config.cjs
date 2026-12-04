// PM2: pm2 start deploy/ecosystem.config.cjs && pm2 save
const path = require('path');

module.exports = {
  apps: [
    {
      name: 'albaraa',
      cwd: path.join(__dirname, '..', 'server'),
      script: 'src/index.js',
      env: { NODE_ENV: 'production' },
      exec_mode: 'fork',
      instances: 1,
      min_uptime: '10s',
      max_restarts: 10,
      autorestart: true,
      max_memory_restart: '400M',
      time: true,
    },
  ],
};
