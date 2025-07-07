import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TwilioWebhookDto {
  @ApiProperty()
  @IsString()
  MessageSid: string;

  @ApiProperty()
  @IsString()
  MessageStatus: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  ErrorCode?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  ErrorMessage?: string;
}
