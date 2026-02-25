import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { LegalService } from '../entities/LegalService';
import { Lawyer } from '../entities/Lawyer';

export const getAllServices = async (req: Request, res: Response) => {
  try {
    const serviceRepo = AppDataSource.getRepository(LegalService);
    const services = await serviceRepo
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.lawyer', 'lawyer')
      .leftJoinAndSelect('lawyer.user', 'user')
      .orderBy('service.created_at', 'DESC')
      .getMany();

    const formatted = services.map(s => ({
      ...s,
      lawyer_name: s.lawyer?.user?.name,
      lawyer_rating: s.lawyer?.rating,
    }));

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
};

export const getServiceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const serviceRepo = AppDataSource.getRepository(LegalService);

    const service = await serviceRepo
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.lawyer', 'lawyer')
      .leftJoinAndSelect('lawyer.user', 'user')
      .where('service.id = :id', { id })
      .getOne();

    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    const formatted = {
      ...service,
      lawyer_name: service.lawyer?.user?.name,
      lawyer_rating: service.lawyer?.rating,
      lawyer_city: service.lawyer?.city,
      lawyer_state: service.lawyer?.state,
      experience_years: service.lawyer?.experience_years,
      specialization: service.lawyer?.specialization,
      lawyer_user_id: service.lawyer?.user_id, // Lawyer's user ID for messaging
    };

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch service' });
  }
};

export const getServicesByLocation = async (req: Request, res: Response) => {
  try {
    const { city, state } = req.params;
    const serviceRepo = AppDataSource.getRepository(LegalService);

    const services = await serviceRepo
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.lawyer', 'lawyer')
      .leftJoinAndSelect('lawyer.user', 'user')
      .where('LOWER(service.city) = LOWER(:city)', { city })
      .andWhere('LOWER(service.state) = LOWER(:state)', { state })
      .orderBy('lawyer.rating', 'DESC')
      .addOrderBy('service.price', 'ASC')
      .getMany();

    const formatted = services.map(s => ({
      ...s,
      lawyer_name: s.lawyer?.user?.name,
      lawyer_rating: s.lawyer?.rating,
    }));

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
};

export const getServicesByCategory = async (req: Request, res: Response) => {
  try {
    const { category } = req.params;
    const serviceRepo = AppDataSource.getRepository(LegalService);

    const services = await serviceRepo
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.lawyer', 'lawyer')
      .leftJoinAndSelect('lawyer.user', 'user')
      .where('LOWER(service.category) = LOWER(:category)', { category })
      .orderBy('lawyer.rating', 'DESC')
      .getMany();

    const formatted = services.map(s => ({
      ...s,
      lawyer_name: s.lawyer?.user?.name,
      lawyer_rating: s.lawyer?.rating,
    }));

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
};

export const getServiceCategories = async (req: Request, res: Response) => {
  try {
    const serviceRepo = AppDataSource.getRepository(LegalService);
    const services = await serviceRepo.find({ select: ['category'] });

    const categoriesSet = new Set<string>();
    services.forEach(service => {
      if (service.category) {
        categoriesSet.add(service.category);
      }
    });

    const categories = Array.from(categoriesSet).sort();
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

export const createService = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { title, description, category, price, city, state, turnaround_time } = req.body;

    if (!title || !description || !price || !city || !state) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    const lawyerRepo = AppDataSource.getRepository(Lawyer);
    const lawyer = await lawyerRepo.findOne({ where: { user_id: userId } });

    if (!lawyer) {
      return res.status(404).json({ error: 'Lawyer profile not found' });
    }

    const serviceRepo = AppDataSource.getRepository(LegalService);
    const service = serviceRepo.create({
      lawyer_id: lawyer.id,
      title,
      description,
      category: category || null,
      price,
      city,
      state,
      turnaround_time: turnaround_time || null,
    });

    await serviceRepo.save(service);

    res.status(201).json({
      message: 'Service created successfully',
      service,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create service' });
  }
};

export const getMyServices = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const lawyerRepo = AppDataSource.getRepository(Lawyer);
    const lawyer = await lawyerRepo.findOne({ where: { user_id: userId } });

    if (!lawyer) {
      return res.status(404).json({ error: 'Lawyer profile not found' });
    }

    const serviceRepo = AppDataSource.getRepository(LegalService);
    const services = await serviceRepo.find({
      where: { lawyer_id: lawyer.id },
      order: { created_at: 'DESC' },
    });

    res.json(services);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
};

export const updateService = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { id } = req.params;
    const { title, description, price, city, state, turnaround_time } = req.body;

    if (!title || !description || !price || !city || !state) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    const lawyerRepo = AppDataSource.getRepository(Lawyer);
    const lawyer = await lawyerRepo.findOne({ where: { user_id: userId } });

    if (!lawyer) {
      return res.status(404).json({ error: 'Lawyer profile not found' });
    }

    const serviceRepo = AppDataSource.getRepository(LegalService);
    const service = await serviceRepo.findOne({ where: { id: parseInt(id) } });

    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    // Check if the service belongs to this lawyer
    if (service.lawyer_id !== lawyer.id) {
      return res.status(403).json({ error: 'Not authorized to update this service' });
    }

    // Update service fields
    service.title = title;
    service.description = description;
    service.price = price;
    service.city = city;
    service.state = state;
    service.turnaround_time = turnaround_time || null;

    await serviceRepo.save(service);

    res.json({
      message: 'Service updated successfully',
      service,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update service' });
  }
};

export const deleteService = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { id } = req.params;

    const lawyerRepo = AppDataSource.getRepository(Lawyer);
    const lawyer = await lawyerRepo.findOne({ where: { user_id: userId } });

    if (!lawyer) {
      return res.status(404).json({ error: 'Lawyer profile not found' });
    }

    const serviceRepo = AppDataSource.getRepository(LegalService);
    const service = await serviceRepo.findOne({ where: { id: parseInt(id) } });

    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    // Check if the service belongs to this lawyer
    if (service.lawyer_id !== lawyer.id) {
      return res.status(403).json({ error: 'Not authorized to delete this service' });
    }

    await serviceRepo.remove(service);

    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete service' });
  }
};
