import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { ProfessionalCategory } from '../entities/ProfessionalCategory';

export const categoryController = {
  // Get all active categories
  getAllCategories: async (req: Request, res: Response) => {
    try {
      const categoryRepo = AppDataSource.getRepository(ProfessionalCategory);
      const categories = await categoryRepo.find({
        where: { is_active: true },
        order: { name: 'ASC' }
      });

      res.json(categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  },

  // Admin: Get all categories (including inactive)
  getAllCategoriesAdmin: async (req: Request, res: Response) => {
    try {
      const categoryRepo = AppDataSource.getRepository(ProfessionalCategory);
      const categories = await categoryRepo.find({
        order: { name: 'ASC' }
      });

      res.json(categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  },

  // Admin: Create new category
  createCategory: async (req: Request, res: Response) => {
    try {
      const { name, slug, description, registration_label, icon } = req.body;

      if (!name || !slug) {
        return res.status(400).json({ error: 'Name and slug are required' });
      }

      const categoryRepo = AppDataSource.getRepository(ProfessionalCategory);

      // Check if slug already exists
      const existing = await categoryRepo.findOne({ where: { slug } });
      if (existing) {
        return res.status(400).json({ error: 'Category with this slug already exists' });
      }

      const category = categoryRepo.create({
        name,
        slug,
        description,
        registration_label,
        icon,
        is_active: true
      });

      await categoryRepo.save(category);
      res.status(201).json(category);
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({ error: 'Failed to create category' });
    }
  },

  // Admin: Update category
  updateCategory: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { name, slug, description, registration_label, icon, is_active } = req.body;

      const categoryRepo = AppDataSource.getRepository(ProfessionalCategory);
      const category = await categoryRepo.findOne({ where: { id: parseInt(id) } });

      if (!category) {
        return res.status(404).json({ error: 'Category not found' });
      }

      // Check if new slug conflicts with another category
      if (slug && slug !== category.slug) {
        const existing = await categoryRepo.findOne({ where: { slug } });
        if (existing) {
          return res.status(400).json({ error: 'Category with this slug already exists' });
        }
      }

      category.name = name || category.name;
      category.slug = slug || category.slug;
      category.description = description !== undefined ? description : category.description;
      category.registration_label = registration_label !== undefined ? registration_label : category.registration_label;
      category.icon = icon !== undefined ? icon : category.icon;
      category.is_active = is_active !== undefined ? is_active : category.is_active;

      await categoryRepo.save(category);
      res.json(category);
    } catch (error) {
      console.error('Error updating category:', error);
      res.status(500).json({ error: 'Failed to update category' });
    }
  },

  // Admin: Delete category
  deleteCategory: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const categoryRepo = AppDataSource.getRepository(ProfessionalCategory);
      const category = await categoryRepo.findOne({ where: { id: parseInt(id) } });

      if (!category) {
        return res.status(404).json({ error: 'Category not found' });
      }

      await categoryRepo.remove(category);
      res.json({ message: 'Category deleted successfully' });
    } catch (error) {
      console.error('Error deleting category:', error);
      res.status(500).json({ error: 'Failed to delete category' });
    }
  }
};
