import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Message } from '../entities/Message';
import { User } from '../entities/User';
import { Lawyer } from '../entities/Lawyer';

export class MessageController {
  // Send a message
  static sendMessage = async (req: Request, res: Response) => {
    try {
      const { receiver_id, lawyer_id, message } = req.body;
      const sender_id = (req as any).user.id;
      const file = (req as any).file;

      // At least message or file must be provided
      if (!receiver_id || (!message && !file)) {
        return res.status(400).json({ message: 'Receiver ID and message or file are required' });
      }

      const messageRepository = AppDataSource.getRepository(Message);
      const userRepository = AppDataSource.getRepository(User);

      // Verify receiver exists
      const receiver = await userRepository.findOne({ where: { id: receiver_id } });
      if (!receiver) {
        return res.status(404).json({ message: 'Receiver not found' });
      }

      const messageData: any = {
        sender_id,
        receiver_id,
        lawyer_id: lawyer_id || null,
        is_read: false,
      };

      if (message) {
        messageData.message = message;
      }

      if (file) {
        messageData.file_url = `/uploads/${file.filename}`;
        messageData.file_name = file.originalname;
        messageData.file_type = file.mimetype;
      }

      const newMessage = messageRepository.create(messageData as any) as unknown as Message;

      const savedNewMessage = await messageRepository.save(newMessage);

      // Load sender details for response
      const savedMessage = await messageRepository.findOne({
        where: { id: savedNewMessage.id },
        relations: ['sender', 'receiver', 'lawyer'],
      });

      res.status(201).json(savedMessage);
    } catch (error) {
      console.error('Error sending message:', error);
      res.status(500).json({ message: 'Failed to send message' });
    }
  };

  // Get conversation between two users
  static getConversation = async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const currentUserId = (req as any).user.id;

      const messageRepository = AppDataSource.getRepository(Message);

      const messages = await messageRepository.find({
        where: [
          { sender_id: currentUserId, receiver_id: parseInt(userId) },
          { sender_id: parseInt(userId), receiver_id: currentUserId },
        ],
        relations: ['sender', 'receiver', 'lawyer'],
        order: { created_at: 'ASC' },
      });

      res.json(messages);
    } catch (error) {
      console.error('Error fetching conversation:', error);
      res.status(500).json({ message: 'Failed to fetch conversation' });
    }
  };

  // Get all conversations for current user
  static getConversations = async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.id;
      const messageRepository = AppDataSource.getRepository(Message);

      // Get all unique conversations
      const messages = await messageRepository
        .createQueryBuilder('message')
        .leftJoinAndSelect('message.sender', 'sender')
        .leftJoinAndSelect('message.receiver', 'receiver')
        .leftJoinAndSelect('message.lawyer', 'lawyer')
        .where('message.sender_id = :userId OR message.receiver_id = :userId', { userId })
        .orderBy('message.created_at', 'DESC')
        .getMany();

      // Group by conversation partner
      const conversationsMap = new Map();

      messages.forEach((msg: Message) => {
        const partnerId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;

        if (!conversationsMap.has(partnerId)) {
          conversationsMap.set(partnerId, {
            partner: msg.sender_id === userId ? msg.receiver : msg.sender,
            lawyer: msg.lawyer,
            lastMessage: msg,
            unreadCount: 0,
          });
        }

        // Count unread messages
        if (msg.receiver_id === userId && !msg.is_read) {
          conversationsMap.get(partnerId).unreadCount++;
        }
      });

      const conversations = Array.from(conversationsMap.values());
      res.json(conversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      res.status(500).json({ message: 'Failed to fetch conversations' });
    }
  };

  // Mark messages as read
  static markAsRead = async (req: Request, res: Response) => {
    try {
      const { senderId } = req.params;
      const receiverId = (req as any).user.id;

      const messageRepository = AppDataSource.getRepository(Message);

      await messageRepository.update(
        {
          sender_id: parseInt(senderId),
          receiver_id: receiverId,
          is_read: false,
        },
        { is_read: true }
      );

      res.json({ message: 'Messages marked as read' });
    } catch (error) {
      console.error('Error marking messages as read:', error);
      res.status(500).json({ message: 'Failed to mark messages as read' });
    }
  };

  // Get unread message count
  static getUnreadCount = async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.id;
      const messageRepository = AppDataSource.getRepository(Message);

      const count = await messageRepository.count({
        where: {
          receiver_id: userId,
          is_read: false,
        },
      });

      res.json({ count });
    } catch (error) {
      console.error('Error fetching unread count:', error);
      res.status(500).json({ message: 'Failed to fetch unread count' });
    }
  };
}
