import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe
} from '@nestjs/common';

import { StreamerService } from './streamer.service.js';

@Controller('streamer')
export class StreamerController {

  constructor(
    private readonly streamerService: StreamerService
  ) {}

  // GET - Consultar todos
  @Get()
  listar() {
    return this.streamerService.listar();
  }

  // GET - Consultar pelo ID
  @Get(':id')
  buscarPorId(
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.streamerService.buscarPorId(id);
  }

  // POST - Cadastrar
  @Post()
  cadastrar(
    @Body() dados: {
      descricao: string;
      meta: string;
    }
  ) {
    return this.streamerService.cadastrar(dados);
  }

  // PUT - Atualizar
  @Put(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: {
      descricao?: string;
      meta?: string;
    }
  ) {
    return this.streamerService.atualizar(id, dados);
  }

  // DELETE - Excluir
  @Delete(':id')
  remover(
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.streamerService.remover(id);
  }

}