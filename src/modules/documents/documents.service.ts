import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from './entities/document.entity';
import { CreateDocumentDto } from './dto/create-document.dto';
import { User } from '../users/entities/user.entity';
import { DocumentType } from '../../common/enums';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class DocumentsService {
  private readonly uploadPath: string;

  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
    private readonly configService: ConfigService,
  ) {
    // Configurar ruta de uploads
    this.uploadPath = this.configService.get<string>('UPLOAD_PATH') || './uploads';
    this.ensureUploadDirectory();
  }

  private ensureUploadDirectory() {
    const directories = [
      'vehicles',
      'applications',
      'clients',
      'appraisals',
    ];

    directories.forEach(dir => {
      const fullPath = path.join(this.uploadPath, dir);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
    });
  }

  async create(createDto: CreateDocumentDto, user: User): Promise<Document> {
    const document = this.documentRepository.create({
      ...createDto,
      uploadedBy: user.id,
    });

    return this.documentRepository.save(document);
  }

  async uploadFile(
    file: Express.Multer.File,
    entityId: string,
    entityType: string,
    documentType: DocumentType,
    user: User,
  ): Promise<Document> {
    // Validar tipo de archivo
    const allowedMimeTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/jpg',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Tipo de archivo no permitido');
    }

    // Validar tamaño (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new BadRequestException('El archivo excede el tamaño máximo permitido (10MB)');
    }

    // Generar nombre único para el archivo
    const fileExtension = path.extname(file.originalname);
    const uniqueName = `${entityType}-${entityId}-${documentType}-${Date.now()}${fileExtension}`;
    const relativePath = path.join(entityType + 's', uniqueName);
    const fullPath = path.join(this.uploadPath, relativePath);

    // Guardar archivo
    try {
      fs.writeFileSync(fullPath, file.buffer);
    } catch (error) {
      throw new BadRequestException('Error al guardar el archivo');
    }

    // Crear registro en base de datos
    const fileUrl = `/uploads/${relativePath}`;
    const document = this.documentRepository.create({
      entityId,
      entityType,
      documentType,
      fileUrl,
      fileName: file.originalname,
      uploadedBy: user.id,
    });

    return this.documentRepository.save(document);
  }

  async findAll(filters?: {
    entityId?: string;
    entityType?: string;
    documentType?: DocumentType;
    uploadedBy?: string;
  }): Promise<Document[]> {
    const query = this.documentRepository.createQueryBuilder('document')
      .leftJoinAndSelect('document.uploader', 'uploader');

    if (filters?.entityId) {
      query.andWhere('document.entityId = :entityId', { entityId: filters.entityId });
    }

    if (filters?.entityType) {
      query.andWhere('document.entityType = :entityType', { entityType: filters.entityType });
    }

    if (filters?.documentType) {
      query.andWhere('document.documentType = :documentType', { 
        documentType: filters.documentType 
      });
    }

    if (filters?.uploadedBy) {
      query.andWhere('document.uploadedBy = :uploadedBy', { uploadedBy: filters.uploadedBy });
    }

    return query.orderBy('document.createdAt', 'DESC').getMany();
  }

  async findOne(id: string): Promise<Document> {
    const document = await this.documentRepository.findOne({
      where: { id },
      relations: ['uploader'],
    });

    if (!document) {
      throw new NotFoundException('Documento no encontrado');
    }

    return document;
  }

  async findByEntity(entityId: string, entityType: string): Promise<Document[]> {
    return this.documentRepository.find({
      where: { entityId, entityType },
      relations: ['uploader'],
      order: { createdAt: 'DESC' },
    });
  }

  async remove(id: string, user: User): Promise<void> {
    const document = await this.findOne(id);

    // Verificar permisos (por ahora solo el que subió o admin)
    if (document.uploadedBy !== user.id && user.role !== 'admin') {
      throw new BadRequestException('No tienes permisos para eliminar este documento');
    }

    // Eliminar archivo físico si es local
    if (document.fileUrl.startsWith('/uploads/')) {
      const filePath = path.join(this.uploadPath, document.fileUrl.replace('/uploads/', ''));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await this.documentRepository.remove(document);
  }

  async getDocumentStats(entityId: string, entityType: string): Promise<any> {
    const documents = await this.findByEntity(entityId, entityType);
    
    const stats = {
      total: documents.length,
      byType: {} as Record<string, number>,
      required: this.getRequiredDocuments(entityType),
      missing: [] as string[],
    };

    // Contar por tipo
    documents.forEach(doc => {
      stats.byType[doc.documentType] = (stats.byType[doc.documentType] || 0) + 1;
    });

    // Identificar documentos faltantes
    stats.required.forEach(reqDoc => {
      if (!stats.byType[reqDoc]) {
        stats.missing.push(reqDoc);
      }
    });

    return stats;
  }

  private getRequiredDocuments(entityType: string): DocumentType[] {
    const requirements: Record<string, DocumentType[]> = {
      vehicle: [DocumentType.VERIFICACION_LEGAL],
      application: [
        DocumentType.CEDULA,
        DocumentType.ESTADO_CUENTA,
        DocumentType.CARTA_TRABAJO,
      ],
      client: [DocumentType.CEDULA],
    };

    return requirements[entityType] || [];
  }
}
