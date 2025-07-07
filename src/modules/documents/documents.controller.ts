import { 
  Controller, 
  Get, 
  Post, 
  Delete, 
  Param, 
  UseGuards, 
  Query,
  UseInterceptors,
  UploadedFile,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { 
  ApiTags, 
  ApiOperation, 
  ApiBearerAuth, 
  ApiQuery, 
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { DocumentType } from '../../common/enums';

@ApiTags('Documentos')
@ApiBearerAuth()
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear registro de documento' })
  create(@Body() createDto: CreateDocumentDto, @CurrentUser() user: User) {
    return this.documentsService.create(createDto, user);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Subir documento' })
  @ApiBody({ type: UploadDocumentDto })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadDto: UploadDocumentDto,
    @CurrentUser() user: User,
  ) {
    if (!file) {
      throw new BadRequestException('No se ha proporcionado ningún archivo');
    }

    return this.documentsService.uploadFile(
      file,
      uploadDto.entityId,
      uploadDto.entityType,
      uploadDto.documentType,
      user,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Obtener documentos' })
  @ApiQuery({ name: 'entityId', required: false })
  @ApiQuery({ name: 'entityType', required: false })
  @ApiQuery({ name: 'documentType', enum: DocumentType, required: false })
  @ApiQuery({ name: 'uploadedBy', required: false })
  findAll(
    @Query('entityId') entityId?: string,
    @Query('entityType') entityType?: string,
    @Query('documentType') documentType?: DocumentType,
    @Query('uploadedBy') uploadedBy?: string,
  ) {
    return this.documentsService.findAll({
      entityId,
      entityType,
      documentType,
      uploadedBy,
    });
  }

  @Get('entity/:entityType/:entityId')
  @ApiOperation({ summary: 'Obtener documentos de una entidad' })
  findByEntity(
    @Param('entityId') entityId: string,
    @Param('entityType') entityType: string,
  ) {
    return this.documentsService.findByEntity(entityId, entityType);
  }

  @Get('stats/:entityType/:entityId')
  @ApiOperation({ summary: 'Obtener estadísticas de documentos de una entidad' })
  getDocumentStats(
    @Param('entityId') entityId: string,
    @Param('entityType') entityType: string,
  ) {
    return this.documentsService.getDocumentStats(entityId, entityType);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener documento por ID' })
  findOne(@Param('id') id: string) {
    return this.documentsService.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar documento' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.documentsService.remove(id, user);
  }
}
