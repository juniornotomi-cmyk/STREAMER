import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Query,
  Module,
} from '@nestjs/common';

import { NestFactory } from '@nestjs/core';

// MODELO DE DADOS
interface Heroi {
  id: number;
  nome: string;
  identidadeSecreta: string;
  poder: string;
  nivel: number;
  cidade: string;
  status: string;
}

// SERVICE
@Injectable()
class HeroisService {
  private herois: Heroi[] = [
    {
      id: 1,
      nome: 'Superman',
      identidadeSecreta: 'Clark Kent',
      poder: 'Super força',
      nivel: 100,
      cidade: 'Metrópolis',
      status: 'disponível',
    },
    {
      id: 2,
      nome: 'Batman',
      identidadeSecreta: 'Bruce Wayne',
      poder: 'Inteligência',
      nivel: 85,
      cidade: 'Gotham',
      status: 'disponível',
    },
    {
      id: 3,
      nome: 'Flash',
      identidadeSecreta: 'Barry Allen',
      poder: 'Super velocidade',
      nivel: 90,
      cidade: 'Central City',
      status: 'indisponível',
    },
  ];

  private proximoId = 4;

  // VALIDAR NÍVEL
  private validarNivel(nivel: number): void {
    if (
      !Number.isInteger(nivel) ||
      nivel < 0 ||
      nivel > 100
    ) {
      throw new BadRequestException(
        'O nível deve estar entre 0 e 100.',
      );
    }
  }

  // VALIDAR STATUS
  private validarStatus(status: string): void {
    const statusValidos = [
      'disponível',
      'indisponível',
    ];

    if (!statusValidos.includes(status)) {
      throw new BadRequestException(
        'Status inválido. Use disponível ou indisponível.',
      );
    }
  }

  // CADASTRAR HERÓI
  cadastrar(dados: Omit<Heroi, 'id'>): Heroi {
    this.validarNivel(dados.nivel);
    this.validarStatus(dados.status);

    const novoHeroi: Heroi = {
      id: this.proximoId++,
      ...dados,
    };

    this.herois.push(novoHeroi);

    return novoHeroi;
  }

  // LISTAR E FILTRAR POR NÍVEL MÍNIMO
  listar(nivelMinimo?: number): Heroi[] {
    if (nivelMinimo === undefined) {
      return this.herois;
    }

    this.validarNivel(nivelMinimo);

    return this.herois.filter(
      heroi => heroi.nivel >= nivelMinimo,
    );
  }

  // CONSULTAR POR ID
  consultarPorId(id: number): Heroi {
    const heroi = this.herois.find(
      item => item.id === id,
    );

    if (!heroi) {
      throw new NotFoundException(
        'Herói não encontrado.',
      );
    }

    return heroi;
  }

  // ATUALIZAR HERÓI
  atualizar(
    id: number,
    dados: Partial<Omit<Heroi, 'id'>>,
  ): Heroi {
    const heroi = this.consultarPorId(id);

    if (dados.nivel !== undefined) {
      this.validarNivel(dados.nivel);
    }

    if (dados.status !== undefined) {
      this.validarStatus(dados.status);
    }

    Object.assign(heroi, dados);

    return heroi;
  }

  // EXCLUIR HERÓI
  excluir(id: number): void {
    const indice = this.herois.findIndex(
      item => item.id === id,
    );

    if (indice === -1) {
      throw new NotFoundException(
        'Herói não encontrado.',
      );
    }

    this.herois.splice(indice, 1);
  }

  // LISTAR HERÓIS DISPONÍVEIS
  listarDisponiveis(): Heroi[] {
    return this.herois.filter(
      heroi => heroi.status === 'disponível',
    );
  }

  // CONVOCAR HERÓI
  convocar(id: number): Heroi {
    const heroi = this.consultarPorId(id);

    if (heroi.status !== 'disponível') {
      throw new BadRequestException(
        'Não é possível convocar um herói indisponível.',
      );
    }

    heroi.status = 'indisponível';

    return heroi;
  }
}

// CONTROLLER
@Controller('herois')
class HeroisController {
  constructor(
    private readonly service: HeroisService,
  ) {}

  // CADASTRAR
  @Post()
  cadastrar(@Body() dados: Omit<Heroi, 'id'>) {
    return this.service.cadastrar(dados);
  }

  // LISTAR HERÓIS
  @Get()
  listar(@Query('nivelMinimo') nivelMinimo?: string) {
    if (nivelMinimo === undefined) {
      return this.service.listar();
    }

    const nivel = Number(nivelMinimo);

    if (!Number.isInteger(nivel)) {
      throw new BadRequestException(
        'O nível mínimo deve ser um número inteiro.',
      );
    }

    return this.service.listar(nivel);
  }

  // LISTAR DISPONÍVEIS
  @Get('disponiveis')
  listarDisponiveis() {
    return this.service.listarDisponiveis();
  }

  // CONVOCAR HERÓI
  @Post(':id/convocar')
  convocar(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.convocar(id);
  }

  // CONSULTAR POR ID
  @Get(':id')
  consultarPorId(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.consultarPorId(id);
  }

  // ATUALIZAR
  @Patch(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: Partial<Omit<Heroi, 'id'>>,
  ) {
    return this.service.atualizar(id, dados);
  }

  // EXCLUIR
  @Delete(':id')
  excluir(
    @Param('id', ParseIntPipe) id: number,
  ) {
    this.service.excluir(id);

    return {
      mensagem: 'Herói excluído com sucesso.',
    };
  }
}

// MÓDULO
@Module({
  controllers: [HeroisController],
  providers: [HeroisService],
})
class AppModule {}

// INICIAR API
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  await app.listen(3000);
}

bootstrap();