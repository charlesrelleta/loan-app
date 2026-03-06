import { Request, Response, NextFunction } from 'express';
import { createLoanSchema, loanActionSchema } from '../utils/validation';
import * as loanService from '../services/loan.service';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createLoanSchema.parse(req.body);
    const loan = await loanService.createLoan(req.user!.userId, data);
    res.status(201).json({ status: 'success', data: loan });
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const loans = await loanService.getLoans(req.user!.userId, req.user!.role);
    res.json({ status: 'success', data: loans });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const loanId = parseInt(req.params.id as string, 10);
    const loan = await loanService.getLoanById(loanId, req.user!.userId, req.user!.role);
    res.json({ status: 'success', data: loan });
  } catch (error) {
    next(error);
  }
}

export async function approve(req: Request, res: Response, next: NextFunction) {
  try {
    const loanId = parseInt(req.params.id as string, 10);
    const { adminNotes } = loanActionSchema.parse(req.body);
    const loan = await loanService.approveLoan(loanId, adminNotes);
    res.json({ status: 'success', data: loan });
  } catch (error) {
    next(error);
  }
}

export async function reject(req: Request, res: Response, next: NextFunction) {
  try {
    const loanId = parseInt(req.params.id as string, 10);
    const { adminNotes } = loanActionSchema.parse(req.body);
    const loan = await loanService.rejectLoan(loanId, adminNotes);
    res.json({ status: 'success', data: loan });
  } catch (error) {
    next(error);
  }
}
