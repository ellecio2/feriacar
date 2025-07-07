import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { MessageStatus } from '../../../common/enums';
import { User } from '../../users/entities/user.entity';

@Entity('whatsapp_messages')
export class WhatsappMessage extends BaseEntity {
  @Column({ type: 'uuid', nullable: true, name: 'sender_id' })
  senderId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'sender_id' })
  sender: User;

  @Column({ type: 'uuid', nullable: true, name: 'recipient_id' })
  recipientId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'recipient_id' })
  recipient: User;

  @Column({ type: 'varchar', length: 20, name: 'recipient_phone' })
  recipientPhone: string;

  @Column({ type: 'text', name: 'message_content' })
  messageContent: string;

  @Column({
    type: 'enum',
    enum: MessageStatus,
    default: MessageStatus.ENVIADO,
  })
  status: MessageStatus;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'twilio_message_sid' })
  twilioMessageSid: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'message_type' })
  messageType: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: any;
}
