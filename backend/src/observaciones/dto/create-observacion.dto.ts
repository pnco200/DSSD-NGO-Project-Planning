import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateObservacionDto {
  @ApiProperty({
    description: 'ID externo de la observacion',
    example: 'OBS-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  id_externa?: string;

  @ApiProperty({ description: 'Titulo de la observacion', example: 'Titulo ejemplo' })
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({ description: 'Comentario de la observacion', example: 'Comentario ejemplo' })
  @IsString()
  @IsNotEmpty()
  comentario: string;
}
