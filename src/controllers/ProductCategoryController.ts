import { Request, Response } from 'express';
import * as yup from 'yup';
import { sendError } from './sendError';
import { ProductCategoryService } from '../services/ProductCategoryService';

const productCategoryService = new ProductCategoryService();

export class ProductCategoryController {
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

      const existingCategory = await productCategoryService.findByName(validated.name);
      if (existingCategory) {
        res.status(400).json({
          error: 'Já existe uma categoria cadastrada com esse nome.',
        });
        return;
      }

      const result = await productCategoryService.create({ name: validated.name });
      res.status(201).json(result);
    } catch (error: unknown) {
      if (error instanceof yup.ValidationError) {
        res.status(400).json({
          error: error.errors,
        });
        return;
      }
      sendError(res, error, 'Erro ao criar product category');
      return;
    }
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await productCategoryService.findAll(page, limit);
      res.json(result);
    } catch (error: unknown) {
      sendError(res, error, 'Erro ao buscar product categories');
      return;
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const result = await productCategoryService.findById(id);
      if (!result) {
        res.status(404).json({ error: 'Product Category não encontrada' });
        return;
      }
      res.json(result);
    } catch (error: unknown) {
      sendError(res, error, 'Erro ao buscar product category');
      return;
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);

      const category = await productCategoryService.findById(id);
      if (!category) {
        res.status(404).json({ error: 'Product Category não encontrada para atualizar' });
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

      const existingCategory = await productCategoryService.findByName(validated.name, id);
      if (existingCategory) {
        res.status(400).json({
          error: 'Já existe uma categoria cadastrada com esse nome.',
        });
        return;
      }

      const updated = await productCategoryService.update(id, { name: validated.name });
      if (!updated) {
        res.status(404).json({ error: 'Product Category não encontrada para atualizar' });
        return;
      }
      res.json({ message: 'Product Category atualizada com sucesso' });
    } catch (error: unknown) {
      if (error instanceof yup.ValidationError) {
        res.status(400).json({
          error: error.errors,
        });
        return;
      }
      sendError(res, error, 'Erro ao atualizar product category');
      return;
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const deleted = await productCategoryService.delete(id);
      if (!deleted) {
        res.status(404).json({ error: 'Product Category não encontrada para deletar' });
        return;
      }
      res.json({ message: 'Product Category deletada com sucesso' });
    } catch (error: unknown) {
      sendError(res, error, 'Erro ao deletar product category');
      return;
    }
  }
}
