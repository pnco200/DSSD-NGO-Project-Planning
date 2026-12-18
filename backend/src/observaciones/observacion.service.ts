import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Observacion } from './observacion.entity';
import { CreateObservacionDto } from './dto/create-observacion.dto';
import { UpdateObservacionDto } from './dto/update-observacion.dto';
import { Etapa } from '../etapas/etapa.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { MailService } from 'src/common/mail/mail.service';

@Injectable()
export class ObservacionService {
  constructor(
    @InjectRepository(Observacion)
    private readonly observacionRepo: Repository<Observacion>,
    @InjectRepository(Etapa)
    private readonly etapaRepo: Repository<Etapa>,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    private readonly mailService: MailService,
  ) {}

  async create(etapaIdExterna: string, dto: CreateObservacionDto, user: any): Promise<Observacion> {
    const etapa = await this.etapaRepo.findOne({
      where: { id_externa: etapaIdExterna },
      relations: ['ong_ejecutora', 'proyecto'],
    });
    const usuario = await this.usuarioRepo.findOne({ where: { id: user.sub } });

    if (!etapa) throw new NotFoundException('Etapa no encontrada');
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    const observacion = this.observacionRepo.create({
      id_externa: dto.id_externa,
      titulo: dto.titulo,
      comentario: dto.comentario,
      respondida: false,
      etapa,
      usuario,
    });

    const saved = await this.observacionRepo.save(observacion);
    await this.enviarCorreoGerente(etapa);
    return saved;
  }

  findAll(): Promise<Observacion[]> {
    return this.observacionRepo.find({ relations: ['etapa', 'usuario'] });
  }

  async findOne(id: number): Promise<Observacion> {
    const obs = await this.observacionRepo.findOne({ where: { id }, relations: ['etapa', 'usuario'] });
    if (!obs) throw new NotFoundException('Observacion no encontrada');
    return obs;
  }

  async responderObservacion(idExterna: string, dto: UpdateObservacionDto, userOngId: any) {
    const obs = await this.observacionRepo.findOne({
      where: { id_externa: idExterna },
      relations: ['etapa', 'etapa.ong_ejecutora'],
    });

    if (!obs) throw new NotFoundException('Observacion no encontrada');

    if (obs.respondida) {
      throw new BadRequestException('La observacion ya fue respondida');
    }

    if (userOngId !== obs.etapa.ong_ejecutora.id) {
      throw new ForbiddenException('No tiene permiso para responder esta observacion');
    }

    if (dto.respuesta) {
      obs.respuesta = dto.respuesta;
    }

    obs.respondida = true;
    obs.fechaFinObservacion = new Date();
    return await this.observacionRepo.save(obs);
  }

  async notificarGerente(etapaId: number) {
    const etapaIdNumber = Number(etapaId);
    if (Number.isNaN(etapaIdNumber)) {
      throw new BadRequestException('Identificador de etapa invalido');
    }

    const etapa = await this.etapaRepo.findOne({
      where: { id: etapaIdNumber },
      relations: ['ong_ejecutora', 'proyecto'],
    });

    if (!etapa) throw new NotFoundException('Etapa no encontrada');

    const destinatario = await this.enviarCorreoGerente(etapa);

    return {
      message: 'Correo enviado al gerente',
      destinatario,
    };
  }

  private async enviarCorreoGerente(etapa: Etapa): Promise<string> {
    if (!etapa.ong_ejecutora?.id) {
      throw new NotFoundException('No se encontro una ONG ejecutora para la etapa');
    }

    const gerente = await this.usuarioRepo.findOne({
      where: {
        ong: { id: etapa.ong_ejecutora.id },
        es_gerente: true,
      },
      order: { id: 'ASC' },
    });

    if (!gerente) {
      throw new NotFoundException('No se encontro un gerente para la ONG asociada');
    }

    const mensaje = `Recibio una observacion para la etapa ${etapa.nombre} del proyecto ${etapa.proyecto?.nombre || 'sin nombre'}`;

    await this.mailService.send({
      to: gerente.email,
      subject: `Observacion para la etapa ${etapa.nombre}`,
      text: mensaje,
    });

    return gerente.email;
  }
}
