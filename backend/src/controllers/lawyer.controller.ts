import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Lawyer } from '../entities/Lawyer';

export const getAllLawyers = async (req: Request, res: Response) => {
  try {
    const lawyerRepo = AppDataSource.getRepository(Lawyer);
    const lawyers = await lawyerRepo
      .createQueryBuilder('lawyer')
      .leftJoinAndSelect('lawyer.user', 'user')
      .orderBy('lawyer.rating', 'DESC')
      .getMany();

    const formatted = lawyers.map(l => ({
      ...l,
      name: l.user?.name,
      email: l.user?.email,
      phone: l.user?.phone,
    }));

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch lawyers' });
  }
};

export const getLawyerById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const lawyerRepo = AppDataSource.getRepository(Lawyer);

    const lawyer = await lawyerRepo
      .createQueryBuilder('lawyer')
      .leftJoinAndSelect('lawyer.user', 'user')
      .where('lawyer.id = :id', { id })
      .getOne();

    if (!lawyer) {
      return res.status(404).json({ error: 'Lawyer not found' });
    }

    const formatted = {
      ...lawyer,
      name: lawyer.user?.name,
      email: lawyer.user?.email,
      phone: lawyer.user?.phone,
    };

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch lawyer' });
  }
};

export const getLawyersByLocation = async (req: Request, res: Response) => {
  try {
    const { city, state } = req.params;
    const lawyerRepo = AppDataSource.getRepository(Lawyer);

    const lawyers = await lawyerRepo
      .createQueryBuilder('lawyer')
      .leftJoinAndSelect('lawyer.user', 'user')
      .where('LOWER(lawyer.city) = LOWER(:city)', { city })
      .andWhere('LOWER(lawyer.state) = LOWER(:state)', { state })
      .orderBy('lawyer.rating', 'DESC')
      .getMany();

    const formatted = lawyers.map(l => ({
      ...l,
      name: l.user?.name,
      email: l.user?.email,
      phone: l.user?.phone,
    }));

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch lawyers' });
  }
};

export const getSpecializations = async (req: Request, res: Response) => {
  try {
    const lawyerRepo = AppDataSource.getRepository(Lawyer);
    const lawyers = await lawyerRepo.find();

    const specializationsSet = new Set<string>();
    lawyers.forEach(lawyer => {
      lawyer.specialization?.forEach(spec => specializationsSet.add(spec));
    });

    const specializations = Array.from(specializationsSet).sort();
    res.json(specializations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch specializations' });
  }
};
