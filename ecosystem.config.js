module.exports = {
  apps: [
    {
      name: 'jamal-backend',
      script: 'dist/main.js',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        MY_IP: 'https://api.letemple-reformerpilates.fr',
        ALLOWED_ORIGINS: 'https://admin.letemple-reformerpilates.fr,https://letemple-reformerpilates.fr',
      },
    }
  ]
};
