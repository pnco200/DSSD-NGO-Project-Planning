import { Controller, Get, Post, Body, Patch, Param, UseGuards, Request } from '@nestjs/common';
import { CreateObservacionDto } from './dto/create-observacion.dto';
import { UpdateObservacionDto } from './dto/update-observacion.dto';
import { ObservacionService } from './observacion.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Observacion } from './observacion.entity';

@ApiTags('Observaciones')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('observaciones')
export class ObservacionController {
  constructor(private readonly observacionService: ObservacionService) {}

  @Post(':etapaId')
  @ApiOperation({ summary: 'Crear una nueva observacion' })
  @ApiResponse({ status: 201, description: 'Observacion creada', type: Observacion })
  @ApiResponse({ status: 404, description: 'Etapa no encontrada' })
  create(
    @Param('etapaId') etapaIdExterna: string, // ID externa de la etapa
    @Body() dto: CreateObservacionDto, // Datos de la observacion
    @Request() req,
  ) {
    return this.observacionService.create(etapaIdExterna, dto, req.user);
  }

  @Post(':etapaId/notificar-gerente')
  @ApiOperation({ summary: 'Notificar por email al primer gerente de la ONG de la etapa' })
  @ApiResponse({ status: 201, description: 'Correo enviado al gerente' })
  @ApiResponse({ status: 404, description: 'Etapa o gerente no encontrado' })
  notificarGerente(@Param('etapaId') etapaId: number) {
    return this.observacionService.notificarGerente(etapaId);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las observaciones' })
  @ApiResponse({ status: 200, description: 'Lista de observaciones', type: [Observacion] })
  findAll() {
    return this.observacionService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una observacion por ID' })
  @ApiResponse({ status: 200, description: 'Observacion encontrada', type: Observacion })
  findOne(@Param('id') id: number) {
    return this.observacionService.findOne(+id);
  }

  @Patch(':id/responder')
  @ApiOperation({ summary: 'Responder una observacion' })
  @ApiResponse({ status: 200, description: 'Observacion respondida correctamente', type: Observacion })
  @ApiResponse({ status: 400, description: 'La observacion ya fue respondida' })
  @ApiResponse({ status: 403, description: 'No tiene permiso para responder esta observacion' })
  responderObservacion(
    @Param('id') idExterna: string,
    @Body() dto: UpdateObservacionDto,
    @Request() req,
  ) {
    const userOngId = req.user.ong_id;
    return this.observacionService.responderObservacion(idExterna, dto, userOngId);
  }
}
