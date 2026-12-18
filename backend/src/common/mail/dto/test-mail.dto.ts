import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class TestMailDto {
  @ApiProperty({
    description: 'Correo del destinatario de la prueba',
    example: 'destinatario@correo.com',
  })
  @IsEmail()
  to: string;

  @ApiProperty({
    description: 'Mensaje de texto plano a enviar',
    example: 'Esto es un correo de prueba del servicio de notificaciones.',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}
