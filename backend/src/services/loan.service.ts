import prisma from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { LoanStatus, Role } from '@prisma/client';

export async function createLoan(
  userId: number,
  data: { amount: number; termMonths: number; purpose: string },
) {
  return prisma.loan.create({
    data: {
      amount: data.amount,
      termMonths: data.termMonths,
      purpose: data.purpose,
      userId,
    },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
}

export async function getLoans(userId: number, role: string) {
  const where = role === Role.ADMIN ? {} : { userId };

  return prisma.loan.findMany({
    where,
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getLoanById(loanId: number, userId: number, role: string) {
  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  if (!loan) {
    throw new AppError('Loan not found', 404);
  }

  if (role !== Role.ADMIN && loan.userId !== userId) {
    throw new AppError('Access denied', 403);
  }

  return loan;
}

export async function approveLoan(loanId: number, adminNotes?: string) {
  const loan = await prisma.loan.findUnique({ where: { id: loanId } });

  if (!loan) {
    throw new AppError('Loan not found', 404);
  }

  if (loan.status !== LoanStatus.PENDING) {
    throw new AppError('Only pending loans can be approved', 400);
  }

  return prisma.loan.update({
    where: { id: loanId },
    data: { status: LoanStatus.APPROVED, adminNotes },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
}

export async function rejectLoan(loanId: number, adminNotes?: string) {
  const loan = await prisma.loan.findUnique({ where: { id: loanId } });

  if (!loan) {
    throw new AppError('Loan not found', 404);
  }

  if (loan.status !== LoanStatus.PENDING) {
    throw new AppError('Only pending loans can be rejected', 400);
  }

  return prisma.loan.update({
    where: { id: loanId },
    data: { status: LoanStatus.REJECTED, adminNotes },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
}
