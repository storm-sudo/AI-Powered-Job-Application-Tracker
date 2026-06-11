const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function run() {
  console.log('Querying users...');
  const users = await prisma.user.findMany();
  console.log('Users found:', users.map(u => ({ id: u.id, email: u.email, role: u.role })));
  await prisma.$disconnect();
  await pool.end();
}

run().catch(err => {
  console.error('Error querying database:', err);
  process.exit(1);
});
