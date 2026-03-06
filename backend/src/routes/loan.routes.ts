import { Router } from 'express';
import { create, list, getById, approve, reject } from '../controllers/loan.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';

const router = Router();

router.use(authenticate);

router.post('/', authorize('USER'), create);
router.get('/', list);
router.get('/:id', getById);
router.patch('/:id/approve', authorize('ADMIN'), approve);
router.patch('/:id/reject', authorize('ADMIN'), reject);

export { router as loanRoutes };
