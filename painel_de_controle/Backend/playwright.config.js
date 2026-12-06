require('dotenv').config(); // carrega o .env em process.env (é de onde vem a TEST_API_KEY)
const { defineConfig } = require('@playwright/test'); // função que monta a configuração

module.exports = defineConfig({
  testDir: './tests/api', // pasta onde ficam os testes da API
  workers: 1, // roda um arquivo por vez, porque todos usam o mesmo banco
  use: { baseURL: 'http://localhost:3001' }, // assim os testes escrevem só '/auth/login' em vez da URL inteira
});