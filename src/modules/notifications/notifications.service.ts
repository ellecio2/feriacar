import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../../common/enums';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  async create(createDto: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepository.create(createDto);
    return this.notificationRepository.save(notification);
  }

  async findAll(user: User, unreadOnly: boolean = false): Promise<Notification[]> {
    const where: any = { userId: user.id };
    
    if (unreadOnly) {
      where.isRead = false;
    }

    return this.notificationRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, user: User): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id },
    });

    if (!notification) {
      throw new NotFoundException('Notificación no encontrada');
    }

    // Verificar que la notificación pertenece al usuario
    if (notification.userId !== user.id && user.role !== UserRole.ADMIN) {
      throw new NotFoundException('Notificación no encontrada');
    }

    return notification;
  }

  async markAsRead(id: string, user: User): Promise<Notification> {
    const notification = await this.findOne(id, user);
    notification.isRead = true;
    return this.notificationRepository.save(notification);
  }

  async markAllAsRead(user: User): Promise<void> {
    await this.notificationRepository.update(
      { userId: user.id, isRead: false },
      { isRead: true }
    );
  }

  async getUnreadCount(user: User): Promise<number> {
    return this.notificationRepository.count({
      where: { userId: user.id, isRead: false },
    });
  }

  async remove(id: string, user: User): Promise<void> {
    const notification = await this.findOne(id, user);
    await this.notificationRepository.remove(notification);
  }
}
