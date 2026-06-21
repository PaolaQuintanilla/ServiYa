/**
 * Create (or promote) the local admin user for apps/admin.
 *
 *   bun --filter api admin:create
 *
 * Goes through Better Auth's sign-up so the password is hashed the same way the
 * login path expects, then bumps the row to role=ADMIN. Re-runnable: if the user
 * already exists, sign-up is skipped and the role is (re)applied.
 */
import { PrismaClient } from '@prisma/client';
import { auth } from '../src/auth/auth';

const EMAIL = process.env.ADMIN_EMAIL ?? 'admin@alaorden.local';
const PASSWORD = process.env.ADMIN_PASSWORD ?? 'admin12345';
const NAME = process.env.ADMIN_NAME ?? 'Platform Admin';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: EMAIL } });

  if (!existing) {
    try {
      await auth.api.signUpEmail({
        body: { email: EMAIL, password: PASSWORD, name: NAME },
      });
      console.log(`Created auth user ${EMAIL}.`);
    } catch (e) {
      // Tolerate a race / pre-existing credential row.
      console.warn(
        `Sign-up did not create a new user (${
          e instanceof Error ? e.message : String(e)
        }); will still apply the ADMIN role.`,
      );
    }
  } else {
    console.log(`User ${EMAIL} already exists; promoting to ADMIN.`);
  }

  const admin = await prisma.user.update({
    where: { email: EMAIL },
    data: { role: 'ADMIN', onboardedAt: new Date() },
    select: { id: true, email: true, role: true },
  });

  console.log('\nAdmin ready:');
  console.log(`  email:    ${admin.email}`);
  console.log(`  password: ${PASSWORD}`);
  console.log(`  role:     ${admin.role}`);
  console.log('\nSign in at the admin app (http://localhost:3001/sign-in).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    // Better Auth holds an open Redis connection; force-exit so the script ends.
    process.exit(0);
  });
