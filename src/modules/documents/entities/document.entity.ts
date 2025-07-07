import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { DocumentType } from '../../../common/enums';
import { User } from '../../users/entities/user.entity';

@Entity('documents')
export class Document extends BaseEntity {
  @Column({ type: 'uuid', name: 'entity_id' })
  entityId: string;

  @Column({ type: 'varchar', length: 50, name: 'entity_type' })
  entityType: string;

  @Column({
    type: 'enum',
    enum: DocumentType,
    name: 'document_type'
  })
  documentType: DocumentType;

  @Column({ type: 'text', name: 'file_url' })
  fileUrl: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'file_name' })
  fileName: string;

  @Column({ type: 'uuid', nullable: true, name: 'uploaded_by' })
  uploadedBy: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'uploaded_by' })
  uploader: User;
}
