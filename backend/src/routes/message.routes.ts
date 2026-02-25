import { Router } from 'express';
import { MessageController } from '../controllers/message.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Send a message (with optional file)
router.post('/', upload.single('file'), MessageController.sendMessage);

// Get all conversations
router.get('/conversations', MessageController.getConversations);

// Get conversation with specific user
router.get('/conversation/:userId', MessageController.getConversation);

// Mark messages as read
router.patch('/read/:senderId', MessageController.markAsRead);

// Get unread count
router.get('/unread-count', MessageController.getUnreadCount);

export default router;
