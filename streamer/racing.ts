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
  Module,
} from '@nestjs/common';

import { NestFactory } from '@nestjs/core';

// MODELO DE DADOS
interface Piloto {
  id: number;
  piloto: string;
  veiculo: string;
  equipe: string;
  tempoVolta: number;
  velocidadeMaxima: number;
  vitorias: number;
}

// SERVICE
@Injectable()
class PilotosService {
  private pilotos: Piloto[] = [
    {
      id: 1,
      piloto: 'Brian',
      veiculo: 'Nissan Skyline',
      equipe: 'Street Racers',
      tempoVolta: 85.5,
      velocidadeMaxima: 320,
      vitorias: 8,
    },
    {
      id: 2,
      piloto: 'Dominic',
      veiculo: 'Dodge Charger',
      equipe: 'Toretto Team',
      tempoVolta: 82.3,
      velocidadeMaxima: 340,
      vitorias: 10,
    },
    {
      id: 3,
      piloto: 'Roman',
      veiculo: 'Toyota Supra',
      equipe: 'Street Racers',
      tempoVolta: 88.7,
      velocidadeMaxima: 310,
      vitorias: 5,
    },
  ];

  private proximoId = 4;

  // VALIDAR TEMPO E VELOCIDADE
  private validarDados(tempoVolta: number, velocidadeMaxima: number): void {
    if (!Number.isFinite(tempoVolta) || tempoVolta <= 0) {
      throw new BadRequestException(
        'O tempo de volta deve ser positivo.',
      );
    }

    if (
      !Number.isFinite(velocidadeMaxima) ||
      velocidadeMaxima <= 0
    ) {
      throw new BadRequestException(
        'A velocidade máxima deve ser positiva.',
      );
    }
  }

  // CADASTRAR PILOTO
  cadastrar(dados: Omit<Piloto, 'id'>): Piloto {
    this.validarDados(
      dados.tempoVolta,
      dados.velocidadeMaxima,
    );

    const novoPiloto: Piloto = {
      id: this.proximoId++,
      ...dados,
    };

    this.pilotos.push(novoPiloto);

    return novoPiloto;
  }

  // LISTAR PILOTOS
  listar(): Piloto[] {
    return this.pilotos;
  }

  // CONSULTAR POR ID
  consultarPorId(id: number): Piloto {
    const piloto = this.pilotos.find(
      item => item.id === id,
    );

    if (!piloto) {
      throw new NotFoundException(
        'Piloto não encontrado.',
      );
    }

    return piloto;
  }

  // ATUALIZAR PILOTO
  atualizar(
    id: number,
    dados: Partial<Omit<Piloto, 'id'>>,
  ): Piloto {
    const piloto = this.consultarPorId(id);

    const tempoVolta =
      dados.tempoVolta ?? piloto.tempoVolta;

    const velocidadeMaxima =
      dados.velocidadeMaxima ?? piloto.velocidadeMaxima;

    this.validarDados(tempoVolta, velocidadeMaxima);

    Object.assign(piloto, dados);

    return piloto;
  }

  // EXCLUIR PILOTO
  excluir(id: number): void {
    const indice = this.pilotos.findIndex(
      item => item.id === id,
    );

    if (indice === -1) {
      throw new NotFoundException(
        'Piloto não encontrado.',
      );
    }

    this.pilotos.splice(indice, 1);
  }

  // IDENTIFICAR A VOLTA MAIS RÁPIDA
  voltaMaisRapida(): Piloto | null {
    if (this.pilotos.length === 0) {
      return null;
    }

    return [...this.pilotos].sort(
      (a, b) => a.tempoVolta - b.tempoVolta,
    )[0];
  }

  // IDENTIFICAR A MAIOR VELOCIDADE
  maiorVelocidade(): Piloto | null {
    if (this.pilotos.length === 0) {
      return null;
    }

    return [...this.pilotos].sort(
      (a, b) => b.velocidadeMaxima - a.velocidadeMaxima,
    )[0];
  }

  // CALCULAR TEMPO MÉDIO DAS VOLTAS
  tempoMedio(): number {
    if (this.pilotos.length === 0) {
      return 0;
    }

    const soma = this.pilotos.reduce(
      (total, piloto) => total + piloto.tempoVolta,
      0,
    );

    return soma / this.pilotos.length;
  }
}

// CONTROLLER
@Controller('pilotos')
class PilotosController {
  constructor(
    private readonly service: PilotosService,
  ) {}

  // CADASTRAR
  @Post()
  cadastrar(@Body() dados: Omit<Piloto, 'id'>) {
    return this.service.cadastrar(dados);
  }

  // LISTAR TODOS
  @Get()
  listar() {
    return this.service.listar();
  }

  // VOLTA MAIS RÁPIDA
  @Get('volta-mais-rapida')
  voltaMaisRapida() {
    return this.service.voltaMaisRapida();
  }

  // MAIOR VELOCIDADE
  @Get('maior-velocidade')
  maiorVelocidade() {
    return this.service.maiorVelocidade();
  }

  // TEMPO MÉDIO
  @Get('tempo-medio')
  tempoMedio() {
    return {
      tempoMedio: this.service.tempoMedio(),
    };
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
    @Body() dados: Partial<Omit<Piloto, 'id'>>,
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
      mensagem: 'Piloto excluído com sucesso.',
    };
  }
}

// MÓDULO
@Module({
  controllers: [PilotosController],
  providers: [PilotosService],
})
class AppModule {}

// INICIAR API
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  await app.listen(3000);
}

bootstrap();