const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = 'owner@umkm.com';
  
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('Owner already exists!');
    return;
  }

  const hashedPassword = await bcrypt.hash('password123', 10);
  
  await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name: 'Owner Biasa',
      role: 'OWNER',
    }
  });

  const adminEmail = 'admin@umkm.com';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: 'Admin Kasir',
        role: 'ADMIN',
      }
    });
  }

  console.log('Seeded Owner and Admin successfully.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
