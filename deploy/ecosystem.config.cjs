// Optional PM2 config if deploying on Hostinger KVM 2 without Docker.
// Run after `npm ci && npm run build`:
//   pm2 start deploy/ecosystem.config.cjs && pm2 save && pm2 startup

module.exports = {
  apps: [
    {
      name: "farminix-storefront",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000 -H 127.0.0.1",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_memory_restart: "1G",
      env: {
        NODE_ENV: "production",
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  ],
};
