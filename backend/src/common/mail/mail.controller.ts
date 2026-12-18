import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MailService } from './mail.service';
import { TestMailDto } from './dto/test-mail.dto';

@ApiTags('mail')
@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Post('test')
  @ApiOperation({ summary: 'Enviar un correo de prueba' })
  @ApiResponse({
    status: 200,
    description: 'Correo de prueba enviado exitosamente',
    schema: {
      properties: {
        message: { type: 'string' },
        to: { type: 'string' },
      },
    },
  })
  async sendTestMail(@Body() dto: TestMailDto) {
    await this.mailService.send({
      to: dto.to,
      subject: 'Prueba de correo',
      text: dto.message,
    });

    return { message: 'Correo de prueba enviado', to: dto.to };
  }
}
