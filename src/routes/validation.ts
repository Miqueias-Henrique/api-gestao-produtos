import { Request, Response, NextFunction } from 'express';

export function validateId(req: Request, res: Response, next: NextFunction): void {
  if (!/^[1-9]\d*$/.test(String(req.params.id)) || !Number.isSafeInteger(Number(req.params.id))) {
    res.status(400).json({ error: 'ID deve ser um inteiro positivo.' });
    return;
  }
  next();
}

export function validatePagination(req: Request, res: Response, next: NextFunction): void {
  for (const key of ['page', 'limit'] as const) {
    const value = req.query[key];
    if (value === undefined) continue;
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
      res.status(400).json({ error: `${key} deve ser um inteiro positivo.` });
      return;
    }
  }
  if (req.query.limit !== undefined && Number(req.query.limit) > 100) {
    res.status(400).json({ error: 'limit deve ser no máximo 100.' });
    return;
  }
  next();
}
