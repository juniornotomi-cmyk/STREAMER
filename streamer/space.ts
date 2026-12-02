
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  NotFoundException,
  BadRequestException,
  Module,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

interface Astronauta {
  id: number;
  nome: string;
  idade: number;
  especialidade: string;
  experiencia: number;
}

interface Missao {
  id: number;
  nome: string;
  destino: string;
  duracao: number;
  capacidade: number;
  status: string;
  tripulacao: number[];
}

class SpaceService {
  private astronautas: Astronauta[] = [];
  private missoes: Missao[] = [];

  private proximoIdAstronauta = 1;
  private proximoIdMissao = 1;

  // ASTRONAUTAS

  cadastrarAstronauta(dados: Omit<Astronauta, 'id'>) {
    if (!dados.nome || !dados.especialidade) {
      throw new BadRequestException('Preencha nome e especialidade.');
    }

    if (
      !Number.isInteger(dados.idade) ||
      dados.idade <= 0 ||
      !Number.isFinite(dados.experiencia) ||
      dados.experiencia < 0
    ) {
      throw new BadRequestException('Idade inválida ou experiência negativa.');
    }

    const astronauta: Astronauta = {
      id: this.proximoIdAstronauta++,
      ...dados,
    };

    this.astronautas.push(astronauta);

    return astronauta;
  }

  listarAstronautas() {
    return this.astronautas;
  }

  consultarAstronauta(id: number) {
    const astronauta = this.astronautas.find((a) => a.id === id);

    if (!astronauta) {
      throw new NotFoundException('Astronauta não encontrado.');
    }

    return astronauta;
  }

  atualizarAstronauta(id: number, dados: Partial<Astronauta>) {
    const astronauta = this.consultarAstronauta(id);

    const atualizado = { ...astronauta, ...dados };

    if (
      !atualizado.nome ||
      !atualizado.especialidade ||
      !Number.isInteger(atualizado.idade) ||
      atualizado.idade <= 0 ||
      !Number.isFinite(atualizado.experiencia) ||
      atualizado.experiencia < 0
    ) {
      throw new BadRequestException('Dados do astronauta inválidos.');
    }

    Object.assign(astronauta, dados);

    return astronauta;
  }

  excluirAstronauta(id: number) {
    const astronauta = this.consultarAstronauta(id);

    for (const missao of this.missoes) {
      missao.tripulacao = missao.tripulacao.filter(
        (idAstronauta) => idAstronauta !== id,
      );
    }

    this.astronautas = this.astronautas.filter(
      (a) => a.id !== astronauta.id,
    );

    return { mensagem: 'Astronauta excluído com sucesso.' };
  }

  // MISSÕES

  cadastrarMissao(dados: Omit<Missao, 'id' | 'tripulacao'>) {
    if (!dados.nome || !dados.destino) {
      throw new BadRequestException('Preencha nome e destino.');
    }

    if (
      !Number.isFinite(dados.duracao) ||
      dados.duracao <= 0 ||
      !Number.isInteger(dados.capacidade) ||
      dados.capacidade <= 0
    ) {
      throw new BadRequestException('Duração e capacidade devem ser positivas.');
    }

    const status = dados.status || 'ativa';

    if (!['ativa', 'finalizada'].includes(status)) {
      throw new BadRequestException('Status inválido.');
    }

    const missao: Missao = {
      id: this.proximoIdMissao++,
      ...dados,
      status,
      tripulacao: [],
    };

    this.missoes.push(missao);

    return missao;
  }

  listarMissoes(destino?: string, status?: string) {
    return this.missoes.filter((m) => {
      const correspondeDestino =
        !destino ||
        m.destino.toLowerCase() === destino.toLowerCase();

      const correspondeStatus =
        !status ||
        m.status.toLowerCase() === status.toLowerCase();

      return correspondeDestino && correspondeStatus;
    });
  }

  consultarMissao(id: number) {
    const missao = this.missoes.find((m) => m.id === id);

    if (!missao) {
      throw new NotFoundException('Missão não encontrada.');
    }

    return missao;
  }

  atualizarMissao(id: number, dados: Partial<Missao>) {
    const missao = this.consultarMissao(id);

    const atualizado = { ...missao, ...dados };

    if (
      !atualizado.nome ||
      !atualizado.destino ||
      !Number.isFinite(atualizado.duracao) ||
      atualizado.duracao <= 0 ||
      !Number.isInteger(atualizado.capacidade) ||
      atualizado.capacidade <= 0
    ) {
      throw new BadRequestException('Dados da missão inválidos.');
    }

    if (
      atualizado.status !== 'ativa' &&
      atualizado.status !== 'finalizada'
    ) {
      throw new BadRequestException('Status inválido.');
    }

    if (atualizado.capacidade < missao.tripulacao.length) {
      throw new BadRequestException(
        'A capacidade não pode ser menor que a tripulação atual.',
      );
    }

    Object.assign(missao, dados);

    return missao;
  }

  excluirMissao(id: number) {
    const missao = this.consultarMissao(id);

    this.missoes = this.missoes.filter(
      (m) => m.id !== missao.id,
    );

    return { mensagem: 'Missão excluída com sucesso.' };
  }

  // VINCULAR ASTRONAUTAS

  vincularAstronauta(idMissao: number, idAstronauta: number) {
    const missao = this.consultarMissao(idMissao);
    this.consultarAstronauta(idAstronauta);

    if (missao.status !== 'ativa') {
      throw new BadRequestException(
        'Não é possível adicionar astronautas a uma missão finalizada.',
      );
    }

    if (missao.tripulacao.includes(idAstronauta)) {
      throw new BadRequestException(
        'Astronauta já está nesta missão.',
      );
    }

    if (missao.tripulacao.length >= missao.capacidade) {
      throw new BadRequestException(
        'A capacidade máxima da missão foi atingida.',
      );
    }

    const participaDeOutraMissao = this.missoes.some(
      (m) =>
        m.id !== idMissao &&
        m.status === 'ativa' &&
        m.tripulacao.includes(idAstronauta),
    );

    if (participaDeOutraMissao) {
      throw new BadRequestException(
        'Astronauta já participa de outra missão ativa.',
      );
    }

    missao.tripulacao.push(idAstronauta);

    return {
      mensagem: 'Astronauta vinculado com sucesso.',
      missao,
    };
  }

  listarTripulacao(idMissao: number) {
    const missao = this.consultarMissao(idMissao);

    return missao.tripulacao.map((id) =>
      this.consultarAstronauta(id),
    );
  }

  // FINALIZAR MISSÃO

  finalizarMissao(id: number) {
    const missao = this.consultarMissao(id);

    if (missao.status === 'finalizada') {
      throw new BadRequestException('Esta missão já foi finalizada.');
    }

    missao.status = 'finalizada';

    return {
      mensagem: 'Missão finalizada com sucesso.',
      missao,
    };
  }
}

@Controller('astronautas')
class AstronautasController {
  constructor(private readonly service: SpaceService) {}

  @Post()
  cadastrar(@Body() dados: Omit<Astronauta, 'id'>) {
    return this.service.cadastrarAstronauta(dados);
  }

  @Get()
  listar() {
    return this.service.listarAstronautas();
  }

  @Get(':id')
  consultar(@Param('id') id: string) {
    return this.service.consultarAstronauta(Number(id));
  }

  @Patch(':id')
  atualizar(
    @Param('id') id: string,
    @Body() dados: Partial<Astronauta>,
  ) {
    return this.service.atualizarAstronauta(Number(id), dados);
  }

  @Delete(':id')
  excluir(@Param('id') id: string) {
    return this.service.excluirAstronauta(Number(id));
  }
}

@Controller('missoes')
class MissoesController {
  constructor(private readonly service: SpaceService) {}

  @Post()
  cadastrar(@Body() dados: Omit<Missao, 'id' | 'tripulacao'>) {
    return this.service.cadastrarMissao(dados);
  }

  @Get()
  listar(
    @Query('destino') destino?: string,
    @Query('status') status?: string,
  ) {
    return this.service.listarMissoes(destino, status);
  }

  @Get(':id')
  consultar(@Param('id') id: string) {
    return this.service.consultarMissao(Number(id));
  }

  @Patch(':id')
  atualizar(
    @Param('id') id: string,
    @Body() dados: Partial<Missao>,
  ) {
    return this.service.atualizarMissao(Number(id), dados);
  }

  @Delete(':id')
  excluir(@Param('id') id: string) {
    return this.service.excluirMissao(Number(id));
  }

  @Post(':id/astronautas/:idAstronauta')
  vincular(
    @Param('id') id: string,
    @Param('idAstronauta') idAstronauta: string,
  ) {
    return this.service.vincularAstronauta(
      Number(id),
      Number(idAstronauta),
    );
  }

  @Get(':id/tripulacao')
  tripulacao(@Param('id') id: string) {
    return this.service.listarTripulacao(Number(id));
  }

  @Patch(':id/finalizar')
  finalizar(@Param('id') id: string) {
    return this.service.finalizarMissao(Number(id));
  }
}

@Module({
  controllers: [AstronautasController, MissoesController],
  providers: [SpaceService],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  await app.listen(3000);
}

bootstrap();
