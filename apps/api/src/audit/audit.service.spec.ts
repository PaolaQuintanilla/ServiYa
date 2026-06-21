import { AuditService } from './audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { auditContext } from './audit-context';

type CreateArg = { data: Record<string, unknown> };

function make(create: jest.Mock<Promise<unknown>, [CreateArg]>) {
  const prisma = { auditLog: { create } } as unknown as PrismaService;
  return new AuditService(prisma);
}

describe('AuditService', () => {
  it('writes a row with actor + ip/user-agent from the ALS context', async () => {
    const create = jest
      .fn<Promise<unknown>, [CreateArg]>()
      .mockResolvedValue({});
    const svc = make(create);

    await auditContext.run({ ip: '1.2.3.4', userAgent: 'jest' }, () =>
      svc.log('actor1', 'ROLE_CHANGED', 'User', 'u1', { role: 'PROVIDER' }),
    );

    const data = create.mock.calls[0][0].data;
    expect(data.actorId).toBe('actor1');
    expect(data.action).toBe('ROLE_CHANGED');
    expect(data.targetId).toBe('u1');
    expect(data.ip).toBe('1.2.3.4');
    expect(data.userAgent).toBe('jest');
  });

  it('never throws when the write fails', async () => {
    const create = jest
      .fn<Promise<unknown>, [CreateArg]>()
      .mockRejectedValue(new Error('db down'));
    const svc = make(create);
    await expect(
      svc.log('actor1', 'ACTION', 'Thing', 't1'),
    ).resolves.toBeUndefined();
  });
});
