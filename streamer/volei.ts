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
interface Equipe {
  id: number;
  equipe: string;
  treinador: string;
  partidas: number;
  vitorias: number;
  derrotas: number;
  setsGanhos: number;
  setsPerdidos: number;
}

// SERVICE
@Injectable()
class EquipesService {
  private equipes: Equipe[] = [
    {
      id: 1,
      equipe: 'Tigres',
      treinador: 'Carlos',
      partidas: 10,
      vitorias: 8,
      derrotas: 2,
      setsGanhos: 25,
      setsPerdidos: 10,
    },
    {
      id: 2,
      equipe: 'Águias',
      treinador: 'Roberto',
      partidas: 10,
      vitorias: 7,
      derrotas: 3,
      setsGanhos: 24,
      setsPerdidos: 12,
    },
    {
      id: 3,
      equipe: 'Falcões',
      treinador: 'Marcos',
      partidas: 10,
      vitorias: 7,
      derrotas: 3,
      setsGanhos: 22,
      setsPerdidos: 11,
    },
  ];

  private proximoId = 4;

  // VALIDAR RESULTADOS
  private validarResultados(dados: Partial<Equipe>) {
    const campos = [
      'partidas',
      'vitorias',
      'derrotas',
      'setsGanhos',
      'setsPerdidos',
    ] as const;

    for (const campo of campos) {
      const valor = dados[campo];

      if (
        valor !== undefined &&
        (!Number.isInteger(valor) || valor < 0)
      ) {
        throw new BadRequestException(
          `${campo} deve ser um número inteiro não negativo.`,
        );
      }
    }
  }

  // CADASTRAR EQUIPE
  cadastrar(dados: Omit<Equipe, 'id'>): Equipe {
    this.validarResultados(dados);

    const novaEquipe: Equipe = {
      id: this.proximoId++,
      ...dados,
    };

    this.equipes.push(novaEquipe);

    return novaEquipe;
  }

  // LISTAR EQUIPES
  listar(): Equipe[] {
    return this.equipes;
  }

  // CONSULTAR POR ID
  consultarPorId(id: number): Equipe {
    const equipe = this.equipes.find(
      item => item.id === id,
    );

    if (!equipe) {
      throw new NotFoundException(
        'Equipe não encontrada.',
      );
    }

    return equipe;
  }

  // ATUALIZAR EQUIPE
  atualizar(
    id: number,
    dados: Partial<Omit<Equipe, 'id'>>,
  ): Equipe {
    const equipe = this.consultarPorId(id);

    this.validarResultados(dados);

    Object.assign(equipe, dados);

    return equipe;
  }

  // EXCLUIR EQUIPE
  excluir(id: number): void {
    const indice = this.equipes.findIndex(
      item => item.id === id,
    );

    if (indice === -1) {
      throw new NotFoundException(
        'Equipe não encontrada.',
      );
    }

    this.equipes.splice(indice, 1);
  }

  // CLASSIFICAÇÃO POR VITÓRIAS E SALDO DE SETS
  classificacao(): Equipe[] {
    return [...this.equipes].sort((a, b) => {
      if (b.vitorias !== a.vitorias) {
        return b.vitorias - a.vitorias;
      }

      const saldoA = a.setsGanhos - a.setsPerdidos;
      const saldoB = b.setsGanhos - b.setsPerdidos;

      return saldoB - saldoA;
    });
  }

  // EQUIPE COM MAIS SETS GANHOS
  equipeComMaisSetsGanhos(): Equipe | null {
    if (this.equipes.length === 0) {
      return null;
    }

    return [...this.equipes].sort(
      (a, b) => b.setsGanhos - a.setsGanhos,
    )[0];
  }
}

// CONTROLLER
@Controller('equipes')
class EquipesController {
  constructor(
    private readonly service: EquipesService,
  ) {}

  // CADASTRAR
  @Post()
  cadastrar(@Body() dados: Omit<Equipe, 'id'>) {
    return this.service.cadastrar(dados);
  }

  // LISTAR TODAS
  @Get()
  listar() {
    return this.service.listar();
  }

  // CLASSIFICAÇÃO
  @Get('classificacao')
  classificacao() {
    return this.service.classificacao();
  }

  // EQUIPE COM MAIS SETS GANHOS
  @Get('mais-sets-ganhos')
  equipeComMaisSetsGanhos() {
    return this.service.equipeComMaisSetsGanhos();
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
    @Body() dados: Partial<Omit<Equipe, 'id'>>,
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
      mensagem: 'Equipe excluída com sucesso.',
    };
  }
}

// MÓDULO
@Module({
  controllers: [EquipesController],
  providers: [EquipesService],
})
class AppModule {}

// INICIAR API
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  await app.listen(3000);
}

bootstrap();