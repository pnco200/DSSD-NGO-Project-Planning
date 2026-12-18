import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';

interface SendMailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private getResendConfig() {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM;

    if (!apiKey || !from) {
      this.logger.error('Faltan variables RESEND_API_KEY o RESEND_FROM para enviar correos');
      throw new InternalServerErrorException('Configuracion de correo no disponible');
    }

    return { apiKey, from };
  }

  async send(options: SendMailOptions): Promise<void> {
    const config = this.getResendConfig();

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          from: config.from,
          to: options.to,
          subject: options.subject,
          text: options.text,
          html: options.html,
        }),
      });

      if (!response.ok) {
        this.logger.error(`No se pudo enviar el correo. Status ${response.status}`);
        throw new InternalServerErrorException('No se pudo enviar el correo');
      }
    } catch {
      this.logger.error('No se pudo enviar el correo');
      throw new InternalServerErrorException('No se pudo enviar el correo');
    }
  }
}
