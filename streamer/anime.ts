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
  Query,
  ParseIntPipe,
  Module,
} from '@nestjs/common';

import { NestFactory } from '@nestjs/core';

// MODELO DE DADOS
interface Anime {
  id: number;
  titulo: string;
  genero: string;
  episodios: number;
  ano: number;
  nota: number;
  status: string;
}

// SERVICE
@Injectable()
class AnimesService {
  private animes: Anime[] = [
    {
      id: 1,
      titulo: 'Naruto',
      genero: 'Ação',
      episodios: 220,
      ano: 2002,
      nota: 8.4,
      status: 'Concluído',
    },
    {
      id: 2,
      titulo: 'One Piece',
      genero: 'Aventura',
      episodios: 1100,
      ano: 1999,
      nota: 9.2,
      status: 'Em lançamento',
    },
    {
      id: 3,
      titulo: 'Demon Slayer',
      genero: 'Ação',
      episodios: 63,
      ano: 2019,
      nota: 8.7,
      status: 'Em lançamento',
    },
    {
      id: 4,
      titulo: 'Death Note',
      genero: 'Suspense',
      episodios: 37,
      ano: 2006,
      nota: 9.0,
      status: 'Concluído',
    },
    {
      id: 5,
      titulo: 'Spy x Family',
      genero: 'Comédia',
      episodios: 37,
      ano: 2022,
      nota: 8.3,
      status: 'Em lançamento',
    },
  ];

  private proximoId = 6;

  // CADASTRAR
  cadastrar(dados: Omit<Anime, 'id'>): Anime {
    this.validarNota(dados.nota);

    const novoAnime: Anime = {
      id: this.proximoId++,
      ...dados,
    };

    this.animes.push(novoAnime);
    return novoAnime;
  }

  // LISTAR E BUSCAR POR GÊNERO
  listar(genero?: string): Anime[] {
    if (!genero) {
      return this.animes;
    }

    return this.animes.filter(
      anime => anime.genero.toLowerCase() === genero.toLowerCase(),
    );
  }

  // CONSULTAR POR ID
  consultarPorId(id: number): Anime {
    const anime = this.animes.find(item => item.id === id);

    if (!anime) {
      throw new NotFoundException('Anime não encontrado.');
    }

    return anime;
  }

  // ATUALIZAR
  atualizar(id: number, dados: Partial<Omit<Anime, 'id'>>): Anime {
    const anime = this.consultarPorId(id);

    if (dados.nota !== undefined) {
      this.validarNota(dados.nota);
    }

    Object.assign(anime, dados);
    return anime;
  }

  // EXCLUIR
  excluir(id: number): void {
    const indice = this.animes.findIndex(item => item.id === id);

    if (indice === -1) {
      throw new NotFoundException('Anime não encontrado.');
    }

    this.animes.splice(indice, 1);
  }

  // LISTAR ANIMES EM LANÇAMENTO
  listarEmLancamento(): Anime[] {
    return this.animes.filter(
      anime => anime.status.toLowerCase() === 'em lançamento',
    );
  }

  // LISTAR NOTAS MAIORES QUE 8
  listarNotaMaiorQueOito(): Anime[] {
    return this.animes.filter(anime => anime.nota > 8);
  }

  // CINCO ANIMES MAIS BEM AVALIADOS
  cincoMaisBemAvaliados(): Anime[] {
    return [...this.animes]
      .sort((a, b) => b.nota - a.nota)
      .slice(0, 5);
  }

  // VALIDAR NOTA
  private validarNota(nota: number): void {
    if (!Number.isFinite(nota) || nota < 0 || nota > 10) {
      throw new BadRequestException(
        'A nota deve estar entre 0 e 10.',
      );
    }
  }
}

// CONTROLLER
@Controller('animes')
class AnimesController {
  constructor(private readonly service: AnimesService) {}

  @Post()
  cadastrar(@Body() dados: Omit<Anime, 'id'>) {
    return this.service.cadastrar(dados);
  }

  @Get()
  listar(@Query('genero') genero?: string) {
    return this.service.listar(genero);
  }

  @Get('lancamentos')
  listarEmLancamento() {
    return this.service.listarEmLancamento();
  }

  @Get('nota-maior-que-8')
  listarNotaMaiorQueOito() {
    return this.service.listarNotaMaiorQueOito();
  }

  @Get('mais-bem-avaliados')
  cincoMaisBemAvaliados() {
    return this.service.cincoMaisBemAvaliados();
  }

  @Get(':id')
  consultarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.service.consultarPorId(id);
  }

  @Patch(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: Partial<Omit<Anime, 'id'>>,
  ) {
    return this.service.atualizar(id, dados);
  }

  @Delete(':id')
  excluir(@Param('id', ParseIntPipe) id: number) {
    this.service.excluir(id);
    return { mensagem: 'Anime excluído com sucesso.' };
  }
}

// MÓDULO
@Module({
  controllers: [AnimesController],
  providers: [AnimesService],
})
class AppModule {}

// INICIAR API
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  await app.listen(3000);

}

bootstrap();