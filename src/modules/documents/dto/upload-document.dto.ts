import { IsNotEmpty, IsString, IsUUID, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DocumentType } from '../../../common/enums';

export class UploadDocumentDto {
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

  @ApiProperty({ type: 'string', format: 'binary', description: 'Archivo a subir' })
  file: any;
}
