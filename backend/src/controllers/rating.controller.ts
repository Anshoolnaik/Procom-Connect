import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Review } from '../entities/Review';
import { Lawyer } from '../entities/Lawyer';
import { User } from '../entities/User';

// Submit a rating for a lawyer
export const submitRating = async (req: Request, res: Response) => {
  try {
    const { lawyer_id, rating, comment, order_id } = req.body;
    const client_id = (req as any).user?.id;

    if (!client_id) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    if (!lawyer_id) {
      return res.status(400).json({ error: 'Lawyer ID is required' });
    }

    const reviewRepo = AppDataSource.getRepository(Review);
    const lawyerRepo = AppDataSource.getRepository(Lawyer);

    // Check if user has already rated this lawyer
    const existingRating = await reviewRepo.findOne({
      where: { client_id, lawyer_id }
    });

    if (existingRating) {
      return res.status(400).json({ error: 'You have already rated this lawyer' });
    }

    // Create and save the rating
    const newReview = reviewRepo.create({
      client_id,
      lawyer_id,
      rating,
      comment: comment || null,
      order_id: order_id || null
    });

    await reviewRepo.save(newReview);

    // Update lawyer's average rating
    const reviews = await reviewRepo.find({ where: { lawyer_id } });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await lawyerRepo.update(lawyer_id, { rating: parseFloat(avgRating.toFixed(2)) });

    res.status(201).json({
      message: 'Rating submitted successfully',
      rating: newReview
    });
  } catch (error: any) {
    console.error('Error submitting rating:', error);
    res.status(500).json({ error: 'Failed to submit rating' });
  }
};

// Get ratings for a lawyer
export const getLawyerRatings = async (req: Request, res: Response) => {
  try {
    const { lawyer_id } = req.params;

    const reviewRepo = AppDataSource.getRepository(Review);

    const reviews = await reviewRepo
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.client', 'client')
      .where('review.lawyer_id = :lawyer_id', { lawyer_id })
      .orderBy('review.created_at', 'DESC')
      .getMany();

    const formatted = reviews.map(r => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      created_at: r.created_at,
      client_name: r.client?.name || 'Anonymous'
    }));

    res.json(formatted);
  } catch (error: any) {
    console.error('Error fetching ratings:', error);
    res.status(500).json({ error: 'Failed to fetch ratings' });
  }
};

// Check if user has rated a lawyer
export const checkUserRating = async (req: Request, res: Response) => {
  try {
    const { lawyer_id } = req.params;
    const client_id = (req as any).user?.id;

    if (!client_id) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const reviewRepo = AppDataSource.getRepository(Review);

    const existingRating = await reviewRepo.findOne({
      where: { client_id, lawyer_id: parseInt(lawyer_id) }
    });

    res.json({
      hasRated: !!existingRating,
      rating: existingRating || null
    });
  } catch (error: any) {
    console.error('Error checking rating:', error);
    res.status(500).json({ error: 'Failed to check rating' });
  }
};
