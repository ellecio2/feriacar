import { Controller, Get, Post, Body, Query, UseGuards, Param, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { WhatsappService } from './whatsapp.service';
import { SendMessageDto } from './dto/send-message.dto';
import { TwilioWebhookDto } from './dto/webhook.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, MessageStatus } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('WhatsApp')
@ApiBearerAuth()
@Controller('whatsapp')
@UseGuards(RolesGuard)
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Post('send')
  @Roles(UserRole.ADMIN, UserRole.FINANCIERA, UserRole.DEALER)
  @ApiOperation({ summary: 'Enviar mensaje de WhatsApp' })
  sendMessage(@Body() sendDto: SendMessageDto, @CurrentUser() user: User) {
    return this.whatsappService.sendMessage(sendDto, user);
  }

  @Post('send-template')
  @Roles(UserRole.ADMIN, UserRole.FINANCIERA, UserRole.DEALER, UserRole.GPS, UserRole.ASEGURADORA)
  @ApiOperation({ summary: 'Enviar mensaje usando plantilla' })
  sendTemplateMessage(
    @Body() body: {
      template: string;
      params: Record<string, string>;
      recipientPhone: string;
      recipientId?: string;
    },
    @CurrentUser() user: User,
  ) {
    return this.whatsappService.sendTemplateMessage(
      body.template,
      body.params,
      body.recipientPhone,
      body.recipientId,
      user,
    );
  }

  @Post('webhook')
  @Public()
  @ApiOperation({ summary: 'Webhook para actualizaciones de Twilio' })
  async handleWebhook(@Body() webhookData: TwilioWebhookDto) {
    await this.whatsappService.updateMessageStatus(
      webhookData.MessageSid,
      webhookData.MessageStatus,
    );
    return { success: true };
  }

  @Get('templates')
  @ApiOperation({ summary: 'Obtener plantillas disponibles' })
  getAvailableTemplates() {
    return this.whatsappService.getAvailableTemplates();
  }

  @Get('status')
  @ApiOperation({ summary: 'Verificar estado de configuración WhatsApp' })
  getWhatsAppStatus() {
    return {
      configured: this.whatsappService.isWhatsAppConfigured(),
      service: 'Twilio WhatsApp Business API',
    };
  }

  @Get()
  @ApiOperation({ summary: 'Obtener mensajes' })
  @ApiQuery({ name: 'senderId', required: false })
  @ApiQuery({ name: 'recipientId', required: false })
  @ApiQuery({ name: 'status', enum: MessageStatus, required: false })
  @ApiQuery({ name: 'messageType', required: false })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  getMessages(
    @Query('senderId') senderId?: string,
    @Query('recipientId') recipientId?: string,
    @Query('status') status?: MessageStatus,
    @Query('messageType') messageType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.whatsappService.getMessages({
      senderId,
      recipientId,
      status,
      messageType,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('conversation/:userId1/:userId2')
  @ApiOperation({ summary: 'Obtener conversación entre dos usuarios' })
  getConversation(
    @Param('userId1') userId1: string,
    @Param('userId2') userId2: string,
  ) {
    return this.whatsappService.getConversation(userId1, userId2);
  }

  @Get('stats')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener estadísticas de mensajes' })
  @ApiQuery({ name: 'userId', required: false })
  getStats(@Query('userId') userId?: string) {
    return this.whatsappService.getMessageStats(userId);
  }

  @Post('bulk-send')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Enviar mensajes masivos' })
  async sendBulkMessages(
    @Body() body: {
      template: string;
      recipients: Array<{ phone: string; userId?: string; params: Record<string, string> }>;
    },
    @CurrentUser() user: User,
  ) {
    const result = await this.whatsappService.sendBulkMessages(
      body.template,
      body.recipients,
      user,
    );

    return {
      summary: {
        total: body.recipients.length,
        successful: result.successful.length,
        failed: result.failed.length,
      },
      details: result,
    };
  }

  // Endpoints específicos para casos de uso de la feria
  @Post('notify/finance-approval')
  @Roles(UserRole.ADMIN, UserRole.FINANCIERA)
  @ApiOperation({ summary: 'Notificar aprobación de financiamiento' })
  async notifyFinanceApproval(
    @Body() body: {
      clientName: string;
      clientPhone: string;
      clientUserId?: string;
      vehicle: string;
      financeCompany: string;
      amount: string;
      months: number;
      monthlyPayment: string;
      kioskLocation: string;
    },
    @CurrentUser() user: User,
  ) {
    if (!body.clientPhone || !body.clientName) {
      throw new BadRequestException('Datos del cliente son requeridos');
    }

    return this.whatsappService.sendFinanceApprovalNotification(
      {
        name: body.clientName,
        phone: body.clientPhone,
        userId: body.clientUserId,
      },
      {
        vehicle: body.vehicle,
        financeCompany: body.financeCompany,
        amount: body.amount,
        months: body.months,
        monthlyPayment: body.monthlyPayment,
        kioskLocation: body.kioskLocation,
      },
    );
  }

  @Post('notify/gps-turn')
  @Roles(UserRole.ADMIN, UserRole.GPS)
  @ApiOperation({ summary: 'Notificar turno de instalación GPS' })
  async notifyGPSTurn(
    @Body() body: {
      clientName: string;
      clientPhone: string;
      clientUserId?: string;
      turnNumber: string;
      estimatedTime: string;
      gpsStandLocation: string;
      vehicle: string;
    },
    @CurrentUser() user: User,
  ) {
    return this.whatsappService.sendGPSTurnNotification(
      {
        name: body.clientName,
        phone: body.clientPhone,
        userId: body.clientUserId,
      },
      {
        turnNumber: body.turnNumber,
        estimatedTime: body.estimatedTime,
        gpsStandLocation: body.gpsStandLocation,
        vehicle: body.vehicle,
      },
    );
  }

  @Post('notify/vehicle-ready')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Notificar vehículo listo para entrega' })
  async notifyVehicleReady(
    @Body() body: {
      clientName: string;
      clientPhone: string;
      clientUserId?: string;
      vehicle: string;
      dealerStand: string;
      salesPerson: string;
    },
    @CurrentUser() user: User,
  ) {
    return this.whatsappService.sendVehicleReadyNotification(
      {
        name: body.clientName,
        phone: body.clientPhone,
        userId: body.clientUserId,
      },
      {
        vehicle: body.vehicle,
        dealerStand: body.dealerStand,
        salesPerson: body.salesPerson,
      },
    );
  }

  @Post('test-message')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Enviar mensaje de prueba (solo admin)' })
  async sendTestMessage(
    @Body() body: {
      phone: string;
      template?: string;
    },
  ) {
    const testParams = {
      clientName: 'Cliente Prueba',
      vehicle: 'Toyota Corolla 2023',
      financeCompany: 'Banco Popular',
      amount: 'RD$ 1,500,000',
      months: '60',
      monthlyPayment: 'RD$ 28,500',
      kioskLocation: 'Stand B-15',
    };

    if (body.template) {
      return this.whatsappService.sendTemplateMessage(
        body.template,
        testParams,
        body.phone,
      );
    } else {
      return this.whatsappService.sendMessage({
        recipientPhone: body.phone,
        messageContent: '🚗 Este es un mensaje de prueba del sistema de Feria de Vehículos RD',
      });
    }
  }
}
