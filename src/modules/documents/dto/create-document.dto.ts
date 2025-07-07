import { IsNotEmpty, IsString, IsUUID, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DocumentType } from '../../../common/enums';

export class CreateDocumentDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  entityId: string;

  @ApiProperty({ example: 'vehicle' })
  @IsString()
  @IsNotEmpty()
  entityType: string;

  @ApiProperty({ enum: DocumentType, example: DocumentType.VERIFICACION_LEGAL })
  @IsEnum(DocumentType)
  @IsNotEmpty()
  documentType: DocumentType;

  @ApiProperty({ example: 'https://storage.example.com/documents/vl-12345.pdf' })
  @IsString()
  @IsNotEmpty()
  fileUrl: string;

  @ApiProperty({ example: 'verificacion-legal-toyota-corolla.pdf' })
  @IsString()
  @IsOptional()
  fileName?: string;
}
