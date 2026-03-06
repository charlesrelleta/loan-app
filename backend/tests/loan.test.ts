import { Role, LoanStatus } from '@prisma/client';

jest.mock('../src/utils/prisma', () => ({
  __esModule: true,
  default: {
    loan: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  },
}));

import request from 'supertest';
import app from '../src/app';
import prisma from '../src/utils/prisma';
import { generateToken } from '../src/utils/jwt';

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

function makeToken(role: Role = Role.USER, userId = 1) {
  return generateToken({ userId, email: `${role.toLowerCase()}@test.com`, role });
}

const baseLoan = {
  id: 1,
  amount: 10000,
  termMonths: 12,
  purpose: 'Home renovation',
  status: LoanStatus.PENDING,
  adminNotes: null,
  userId: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
  user: { id: 1, name: 'Test User', email: 'user@test.com' },
};

describe('Loan Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/loans', () => {
    it('should allow USER to create a loan', async () => {
      const token = makeToken(Role.USER);
      (mockPrisma.loan.create as jest.Mock).mockResolvedValue(baseLoan);

      const res = await request(app)
        .post('/api/loans')
        .set('Authorization', `Bearer ${token}`)
        .send({ amount: 10000, termMonths: 12, purpose: 'Home renovation' });

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.amount).toBe(10000);
    });

    it('should prevent ADMIN from creating a loan', async () => {
      const token = makeToken(Role.ADMIN);

      const res = await request(app)
        .post('/api/loans')
        .set('Authorization', `Bearer ${token}`)
        .send({ amount: 10000, termMonths: 12, purpose: 'Test' });

      expect(res.status).toBe(403);
    });

    it('should return 401 without auth', async () => {
      const res = await request(app)
        .post('/api/loans')
        .send({ amount: 10000, termMonths: 12, purpose: 'Test' });

      expect(res.status).toBe(401);
    });

    it('should validate loan data', async () => {
      const token = makeToken(Role.USER);

      const res = await request(app)
        .post('/api/loans')
        .set('Authorization', `Bearer ${token}`)
        .send({ amount: -100, termMonths: 0, purpose: '' });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/loans', () => {
    it('should return loans for authenticated USER', async () => {
      const token = makeToken(Role.USER);
      (mockPrisma.loan.findMany as jest.Mock).mockResolvedValue([baseLoan]);

      const res = await request(app).get('/api/loans').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('should return all loans for ADMIN', async () => {
      const token = makeToken(Role.ADMIN);
      (mockPrisma.loan.findMany as jest.Mock).mockResolvedValue([baseLoan]);

      const res = await request(app).get('/api/loans').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });
  });

  describe('GET /api/loans/:id', () => {
    it('should return a specific loan', async () => {
      const token = makeToken(Role.USER);
      (mockPrisma.loan.findUnique as jest.Mock).mockResolvedValue(baseLoan);

      const res = await request(app).get('/api/loans/1').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(1);
    });

    it('should return 404 for non-existent loan', async () => {
      const token = makeToken(Role.USER);
      (mockPrisma.loan.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app).get('/api/loans/999').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
    });

    it('should prevent USER from viewing another users loan', async () => {
      const token = makeToken(Role.USER, 2);
      (mockPrisma.loan.findUnique as jest.Mock).mockResolvedValue(baseLoan);

      const res = await request(app).get('/api/loans/1').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(403);
    });
  });

  describe('PATCH /api/loans/:id/approve', () => {
    it('should allow ADMIN to approve a pending loan', async () => {
      const token = makeToken(Role.ADMIN);
      (mockPrisma.loan.findUnique as jest.Mock).mockResolvedValue(baseLoan);
      (mockPrisma.loan.update as jest.Mock).mockResolvedValue({
        ...baseLoan,
        status: LoanStatus.APPROVED,
        adminNotes: 'Looks good',
      });

      const res = await request(app)
        .patch('/api/loans/1/approve')
        .set('Authorization', `Bearer ${token}`)
        .send({ adminNotes: 'Looks good' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('APPROVED');
    });

    it('should prevent USER from approving loans', async () => {
      const token = makeToken(Role.USER);

      const res = await request(app)
        .patch('/api/loans/1/approve')
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(res.status).toBe(403);
    });

    it('should reject approving an already approved loan', async () => {
      const token = makeToken(Role.ADMIN);
      (mockPrisma.loan.findUnique as jest.Mock).mockResolvedValue({
        ...baseLoan,
        status: LoanStatus.APPROVED,
      });

      const res = await request(app)
        .patch('/api/loans/1/approve')
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(res.status).toBe(400);
    });
  });

  describe('PATCH /api/loans/:id/reject', () => {
    it('should allow ADMIN to reject a pending loan', async () => {
      const token = makeToken(Role.ADMIN);
      (mockPrisma.loan.findUnique as jest.Mock).mockResolvedValue(baseLoan);
      (mockPrisma.loan.update as jest.Mock).mockResolvedValue({
        ...baseLoan,
        status: LoanStatus.REJECTED,
        adminNotes: 'Insufficient income',
      });

      const res = await request(app)
        .patch('/api/loans/1/reject')
        .set('Authorization', `Bearer ${token}`)
        .send({ adminNotes: 'Insufficient income' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('REJECTED');
    });

    it('should prevent USER from rejecting loans', async () => {
      const token = makeToken(Role.USER);

      const res = await request(app)
        .patch('/api/loans/1/reject')
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(res.status).toBe(403);
    });
  });
});
