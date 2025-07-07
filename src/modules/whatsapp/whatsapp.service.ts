import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { WhatsappMessage } from './entities/whatsapp-message.entity';
import { SendMessageDto } from './dto/send-message.dto';
import { User } from '../users/entities/user.entity';
import { MessageStatus } from '../../common/enums';
import * as twilio from 'twilio';
import { 
  WHATSAPP_TEMPLATES, 
  renderTemplate, 
  validateTemplateParams,
  TEMPLATE_NAMES 
} from './templates/whatsapp-templates';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);
  private twilioClient: twilio.Twilio;
  private twilioPhoneNumber: string;
  private isConfigured: boolean = false;

  constructor(
    @InjectRepository(WhatsappMessage)
    private readonly messageRepository: Repository<WhatsappMessage>,
    private readonly configService: ConfigService,
  ) {
    const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
    const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
    this.twilioPhoneNumber = this.configService.get<string>('TWILIO_WHATSAPP_NUMBER') || '';
    
    if (accountSid && authToken && this.twilioPhoneNumber) {
      try {
        this.twilioClient = twilio(accountSid, authToken);
        this.isConfigured = true;
        this.logger.log('Twilio WhatsApp configurado correctamente');
      } catch (error) {
        this.logger.error('Error configurando Twilio:', error);
        this.isConfigured = false;
      }
    } else {
      this.logger.warn('Twilio WhatsApp no configurado - falta configuración en .env');
    }
  }

  async sendMessage(sendDto: SendMessageDto, sender?: User): Promise<WhatsappMessage> {
    // Crear registro en base de datos
    const message = this.messageRepository.create({
      senderId: sender?.id,
      recipientId: sendDto.recipientId,
      recipientPhone: this.formatPhoneNumber(sendDto.recipientPhone),
      messageContent: sendDto.messageContent,
      status: MessageStatus.ENVIADO,
    });

    const savedMessage = await this.messageRepository.save(message);

    // Enviar mensaje por Twilio si está configurado
    if (this.isConfigured && this.twilioClient) {
      try {
        const twilioMessage = await this.twilioClient.messages.create({
          body: sendDto.messageContent,
          from: `whatsapp:${this.twilioPhoneNumber}`,
          to: `whatsapp:${message.recipientPhone}`,
        });

        // Actualizar con el SID de Twilio
        savedMessage.twilioMessageSid = twilioMessage.sid;
        savedMessage.status = MessageStatus.ENVIADO;
        await this.messageRepository.save(savedMessage);
        
        this.logger.log(`Mensaje WhatsApp enviado exitosamente. SID: ${twilioMessage.sid}`);
      } catch (error) {
        // Si falla Twilio, marcar como error
        savedMessage.status = MessageStatus.ERROR;
        await this.messageRepository.save(savedMessage);
        
        this.logger.error('Error enviando mensaje WhatsApp:', error);
        // No lanzar error para no interrumpir el flujo
      }
    } else {
      this.logger.warn('Mensaje guardado pero no enviado - Twilio no configurado');
    }

    return savedMessage;
  }

  async sendTemplateMessage(
    template: string,
    params: Record<string, string>,
    recipientPhone: string,
    recipientId?: string,
    sender?: User,
  ): Promise<WhatsappMessage> {
    // Validar que el template existe
    if (!TEMPLATE_NAMES.includes(template)) {
      throw new BadRequestException(`Template '${template}' no existe`);
    }

    // Validar parámetros
    if (!validateTemplateParams(template, params)) {
      const requiredParams = WHATSAPP_TEMPLATES[template].variables;
      throw new BadRequestException(
        `Faltan parámetros requeridos para el template '${template}'. Requeridos: ${requiredParams.join(', ')}`
      );
    }

    // Renderizar el template
    const messageContent = renderTemplate(template, params);

    return this.sendMessage({
      recipientPhone,
      recipientId,
      messageContent,
      messageType: template,
      metadata: { template, params },
    }, sender);
  }

  async getMessages(filters?: {
    senderId?: string;
    recipientId?: string;
    status?: MessageStatus;
    startDate?: Date;
    endDate?: Date;
    messageType?: string;
  }): Promise<WhatsappMessage[]> {
    const query = this.messageRepository.createQueryBuilder('message')
      .leftJoinAndSelect('message.sender', 'sender')
      .leftJoinAndSelect('message.recipient', 'recipient');

    if (filters?.senderId) {
      query.andWhere('message.senderId = :senderId', { senderId: filters.senderId });
    }

    if (filters?.recipientId) {
      query.andWhere('message.recipientId = :recipientId', { recipientId: filters.recipientId });
    }

    if (filters?.status) {
      query.andWhere('message.status = :status', { status: filters.status });
    }

    if (filters?.messageType) {
      query.andWhere('message.metadata->>\'template\' = :messageType', { messageType: filters.messageType });
    }

    if (filters?.startDate && filters?.endDate) {
      query.andWhere('message.createdAt BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    return query.orderBy('message.createdAt', 'DESC').getMany();
  }

  async getConversation(userId1: string, userId2: string): Promise<WhatsappMessage[]> {
    return this.messageRepository
      .createQueryBuilder('message')
      .where(
        '(message.senderId = :userId1 AND message.recipientId = :userId2) OR ' +
        '(message.senderId = :userId2 AND message.recipientId = :userId1)',
        { userId1, userId2 }
      )
      .orderBy('message.createdAt', 'ASC')
      .getMany();
  }

  async updateMessageStatus(twilioMessageSid: string, status: string): Promise<void> {
    const message = await this.messageRepository.findOne({
      where: { twilioMessageSid },
    });

    if (message) {
      // Mapear estados de Twilio a nuestros estados
      const statusMap: Record<string, MessageStatus> = {
        'sent': MessageStatus.ENVIADO,
        'delivered': MessageStatus.ENTREGADO,
        'read': MessageStatus.LEIDO,
        'failed': MessageStatus.ERROR,
        'undelivered': MessageStatus.ERROR,
      };

      message.status = statusMap[status] || message.status;
      await this.messageRepository.save(message);
      
      this.logger.log(`Estado de mensaje actualizado: ${twilioMessageSid} -> ${status}`);
    }
  }

  private formatPhoneNumber(phone: string): string {
    // Eliminar espacios, guiones y paréntesis
    let cleaned = phone.replace(/[\s\-\(\)]/g, '');
    
    // Si no empieza con +, agregar código de país RD
    if (!cleaned.startsWith('+')) {
      if (cleaned.startsWith('1809') || cleaned.startsWith('1829') || cleaned.startsWith('1849')) {
        cleaned = '+' + cleaned;
      } else if (cleaned.startsWith('809') || cleaned.startsWith('829') || cleaned.startsWith('849')) {
        cleaned = '+1' + cleaned;
      } else {
        // Asumir que es un número RD sin código de área
        cleaned = '+1809' + cleaned;
      }
    }
    
    return cleaned;
  }

  async sendBulkMessages(
    template: string,
    recipientsList: Array<{ phone: string; userId?: string; params: Record<string, string> }>,
    sender?: User,
  ): Promise<{ successful: WhatsappMessage[]; failed: Array<{ phone: string; error: string }> }> {
    const successful: WhatsappMessage[] = [];
    const failed: Array<{ phone: string; error: string }> = [];

    // Validar que el template existe
    if (!TEMPLATE_NAMES.includes(template)) {
      throw new BadRequestException(`Template '${template}' no existe`);
    }

    for (const recipient of recipientsList) {
      try {
        const message = await this.sendTemplateMessage(
          template,
          recipient.params,
          recipient.phone,
          recipient.userId,
          sender,
        );
        successful.push(message);
        
        // Esperar un poco entre mensajes para no saturar
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        this.logger.error(`Error enviando mensaje a ${recipient.phone}:`, error);
        failed.push({
          phone: recipient.phone,
          error: error.message || 'Error desconocido',
        });
      }
    }

    this.logger.log(`Envío masivo completado: ${successful.length} exitosos, ${failed.length} fallidos`);

    return { successful, failed };
  }

  async getMessageStats(userId?: string): Promise<any> {
    const query = this.messageRepository.createQueryBuilder('message');
    
    if (userId) {
      query.where('message.senderId = :userId OR message.recipientId = :userId', { userId });
    }

    const messages = await query.getMany();

    const stats = {
      total: messages.length,
      sent: messages.filter(m => m.status === MessageStatus.ENVIADO).length,
      delivered: messages.filter(m => m.status === MessageStatus.ENTREGADO).length,
      read: messages.filter(m => m.status === MessageStatus.LEIDO).length,
      errors: messages.filter(m => m.status === MessageStatus.ERROR).length,
      byHour: this.groupMessagesByHour(messages),
      byTemplate: this.groupMessagesByTemplate(messages),
      avgResponseTime: await this.calculateAvgResponseTime(userId),
    };

    return stats;
  }

  private groupMessagesByHour(messages: WhatsappMessage[]): Record<number, number> {
    const byHour: Record<number, number> = {};
    
    messages.forEach(message => {
      const hour = new Date(message.createdAt).getHours();
      byHour[hour] = (byHour[hour] || 0) + 1;
    });

    return byHour;
  }

  private groupMessagesByTemplate(messages: WhatsappMessage[]): Record<string, number> {
    const byTemplate: Record<string, number> = {};
    
    messages.forEach(message => {
      if (message.metadata && message.metadata.template) {
        const template = message.metadata.template;
        byTemplate[template] = (byTemplate[template] || 0) + 1;
      } else {
        byTemplate['custom'] = (byTemplate['custom'] || 0) + 1;
      }
    });

    return byTemplate;
  }

  private async calculateAvgResponseTime(userId?: string): Promise<number> {
    // Calcular tiempo promedio de respuesta
    // Por simplicidad, retornamos 0 por ahora
    // En producción, esto calcularía el tiempo entre mensajes en conversaciones
    return 0;
  }

  // Métodos específicos para la feria
  async sendFinanceApprovalNotification(
    clientData: {
      name: string;
      phone: string;
      userId?: string;
    },
    financeData: {
      vehicle: string;
      financeCompany: string;
      amount: string;
      months: number;
      monthlyPayment: string;
      kioskLocation: string;
    },
  ): Promise<WhatsappMessage> {
    return this.sendTemplateMessage(
      'finance_approved',
      {
        clientName: clientData.name,
        vehicle: financeData.vehicle,
        financeCompany: financeData.financeCompany,
        amount: financeData.amount,
        months: financeData.months.toString(),
        monthlyPayment: financeData.monthlyPayment,
        kioskLocation: financeData.kioskLocation,
      },
      clientData.phone,
      clientData.userId,
    );
  }

  async sendGPSTurnNotification(
    clientData: {
      name: string;
      phone: string;
      userId?: string;
    },
    turnData: {
      turnNumber: string;
      estimatedTime: string;
      gpsStandLocation: string;
      vehicle: string;
    },
  ): Promise<WhatsappMessage> {
    return this.sendTemplateMessage(
      'gps_turn_assigned',
      {
        clientName: clientData.name,
        turnNumber: turnData.turnNumber,
        estimatedTime: turnData.estimatedTime,
        gpsStandLocation: turnData.gpsStandLocation,
        vehicle: turnData.vehicle,
      },
      clientData.phone,
      clientData.userId,
    );
  }

  async sendVehicleReadyNotification(
    clientData: {
      name: string;
      phone: string;
      userId?: string;
    },
    deliveryData: {
      vehicle: string;
      dealerStand: string;
      salesPerson: string;
    },
  ): Promise<WhatsappMessage> {
    return this.sendTemplateMessage(
      'vehicle_ready',
      {
        clientName: clientData.name,
        vehicle: deliveryData.vehicle,
        dealerStand: deliveryData.dealerStand,
        salesPerson: deliveryData.salesPerson,
      },
      clientData.phone,
      clientData.userId,
    );
  }

  // Método para obtener templates disponibles (útil para el frontend)
  getAvailableTemplates(): Array<{ name: string; displayName: string; variables: string[] }> {
    return Object.entries(WHATSAPP_TEMPLATES).map(([key, template]) => ({
      name: key,
      displayName: template.name,
      variables: template.variables,
    }));
  }

  // Verificar si Twilio está configurado
  isWhatsAppConfigured(): boolean {
    return this.isConfigured;
  }
}
