import { Request, Response } from 'express';
import * as yup from 'yup';
import { sendError } from './sendError';
import { ProductSituationService } from '../services/ProductSituationService';

const productSituationService = new ProductSituationService();

export class ProductSituationController {
  async create(req: Request, res: Response): Promise<void> {
    try {
      const schema = yup.object().shape({
        name: yup
          .string()
          .trim()
          .required('O campo nome é obrigatório!')
          .max(255, 'O campo nome deve ter no máximo 255 caracteres!'),
      });

      const validated = await schema.validate(req.body, { abortEarly: false });

      const existingSituation = await productSituationService.findByName(validated.name);
      if (existingSituation) {
        res.status(400).json({
          error: 'Já existe uma situação de produto cadastrada com esse nome.',
        });
        return;
      }

      const result = await productSituationService.create({ name: validated.name });
      res.status(201).json(result);
    } catch (error: unknown) {
      if (error instanceof yup.ValidationError) {
        res.status(400).json({
          error: error.errors,
        });
        return;
      }
      sendError(res, error, 'Erro ao criar product situation');
      return;
    }
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await productSituationService.findAll(page, limit);
      res.json(result);
    } catch (error: unknown) {
      sendError(res, error, 'Erro ao buscar product situations');
      return;
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const result = await productSituationService.findById(id);
      if (!result) {
        res.status(404).json({ error: 'Product Situation não encontrada' });
        return;
      }
      res.json(result);
    } catch (error: unknown) {
      sendError(res, error, 'Erro ao buscar product situation');
      return;
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);

      const situation = await productSituationService.findById(id);
      if (!situation) {
        res.status(404).json({ error: 'Product Situation não encontrada para atualizar' });
        return;
      }

      const schema = yup.object().shape({
        name: yup
          .string()
          .trim()
          .required('O campo nome é obrigatório!')
          .max(255, 'O campo nome deve ter no máximo 255 caracteres!'),
      });

      const validated = await schema.validate(req.body, { abortEarly: false });

      const existingSituation = await productSituationService.findByName(validated.name, id);
      if (existingSituation) {
        res.status(400).json({
          error: 'Já existe uma situação de produto cadastrada com esse nome.',
        });
        return;
      }

      const updated = await productSituationService.update(id, { name: validated.name });
      if (!updated) {
        res.status(404).json({ error: 'Product Situation não encontrada para atualizar' });
        return;
      }
      res.json({ message: 'Product Situation atualizada com sucesso' });
    } catch (error: unknown) {
      if (error instanceof yup.ValidationError) {
        res.status(400).json({
          error: error.errors,
        });
        return;
      }
      sendError(res, error, 'Erro ao atualizar product situation');
      return;
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const deleted = await productSituationService.delete(id);
      if (!deleted) {
        res.status(404).json({ error: 'Product Situation não encontrada para deletar' });
        return;
      }
      res.json({ message: 'Product Situation deletada com sucesso' });
    } catch (error: unknown) {
      sendError(res, error, 'Erro ao deletar product situation');
      return;
    }
  }
}
