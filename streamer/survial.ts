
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
  Injectable,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

interface Sobrevivente {
  id: number;
  nome: string;
  idade: number;
  habilidade: string;
  abrigoId: number;
}

interface Abrigo {
  id: number;
  nome: string;
  localizacao: string;
  capacidade: number;
}

interface Recurso {
  id: number;
  nome: string;
  categoria: string;
  quantidade: number;
  abrigoId: number;
}

@Injectable()
class SurvivalService {
  private sobreviventes: Sobrevivente[] = [];
  private abrigos: Abrigo[] = [];
  private recursos: Recurso[] = [];

  private proximoIdSobrevivente = 1;
  private proximoIdAbrigo = 1;
  private proximoIdRecurso = 1;

  private readonly limiteEstoqueCritico = 10;

  // FUNÇÕES AUXILIARES

  private validarNumeroPositivo(valor: number, campo: string) {
    if (!Number.isFinite(valor) || valor <= 0) {
      throw new BadRequestException(
        `${campo} deve ser um número maior que zero.`,
      );
    }
  }

  private validarQuantidade(valor: number) {
    if (!Number.isInteger(valor) || valor < 0) {
      throw new BadRequestException(
        'A quantidade deve ser um número inteiro não negativo.',
      );
    }
  }

  private buscarSobrevivente(id: number): Sobrevivente {
    const sobrevivente = this.sobreviventes.find((s) => s.id === id);

    if (!sobrevivente) {
      throw new NotFoundException('Sobrevivente não encontrado.');
    }

    return sobrevivente;
  }

  private buscarAbrigo(id: number): Abrigo {
    const abrigo = this.abrigos.find((a) => a.id === id);

    if (!abrigo) {
      throw new NotFoundException('Abrigo não encontrado.');
    }

    return abrigo;
  }

  private buscarRecurso(id: number): Recurso {
    const recurso = this.recursos.find((r) => r.id === id);

    if (!recurso) {
      throw new NotFoundException('Recurso não encontrado.');
    }

    return recurso;
  }

  private contarOcupantes(abrigoId: number): number {
    return this.sobreviventes.filter(
      (s) => s.abrigoId === abrigoId,
    ).length;
  }

  // CRUD DE SOBREVIVENTES

  cadastrarSobrevivente(dados: Omit<Sobrevivente, 'id'>) {
    if (!dados.nome || !dados.habilidade) {
      throw new BadRequestException('Preencha nome e habilidade.');
    }

    if (!Number.isInteger(dados.idade) || dados.idade <= 0) {
      throw new BadRequestException('A idade deve ser um número positivo.');
    }

    const abrigo = this.buscarAbrigo(dados.abrigoId);

    if (this.contarOcupantes(abrigo.id) >= abrigo.capacidade) {
      throw new BadRequestException('O abrigo está lotado.');
    }

    const sobrevivente: Sobrevivente = {
      id: this.proximoIdSobrevivente++,
      ...dados,
    };

    this.sobreviventes.push(sobrevivente);

    return sobrevivente;
  }

  listarSobreviventes() {
    return this.sobreviventes;
  }

  consultarSobrevivente(id: number) {
    return this.buscarSobrevivente(id);
  }

  atualizarSobrevivente(
    id: number,
    dados: Partial<Omit<Sobrevivente, 'id'>>,
  ) {
    const sobrevivente = this.buscarSobrevivente(id);

    const atualizado = { ...sobrevivente, ...dados };

    if (!atualizado.nome || !atualizado.habilidade) {
      throw new BadRequestException('Nome e habilidade são obrigatórios.');
    }

    if (!Number.isInteger(atualizado.idade) || atualizado.idade <= 0) {
      throw new BadRequestException('Idade inválida.');
    }

    const novoAbrigo = this.buscarAbrigo(atualizado.abrigoId);

    if (novoAbrigo.id !== sobrevivente.abrigoId) {
      if (this.contarOcupantes(novoAbrigo.id) >= novoAbrigo.capacidade) {
        throw new BadRequestException('O novo abrigo está lotado.');
      }
    }

    Object.assign(sobrevivente, dados);

    return sobrevivente;
  }

  excluirSobrevivente(id: number) {
    const sobrevivente = this.buscarSobrevivente(id);

    this.sobreviventes = this.sobreviventes.filter(
      (s) => s.id !== sobrevivente.id,
    );

    return { mensagem: 'Sobrevivente excluído com sucesso.' };
  }

  // CRUD DE ABRIGOS

  cadastrarAbrigo(dados: Omit<Abrigo, 'id'>) {
    if (!dados.nome || !dados.localizacao) {
      throw new BadRequestException('Preencha nome e localização.');
    }

    this.validarNumeroPositivo(dados.capacidade, 'Capacidade');

    if (!Number.isInteger(dados.capacidade)) {
      throw new BadRequestException('A capacidade deve ser um número inteiro.');
    }

    const abrigo: Abrigo = {
      id: this.proximoIdAbrigo++,
      ...dados,
    };

    this.abrigos.push(abrigo);

    return abrigo;
  }

  listarAbrigos() {
    return this.abrigos;
  }

  consultarAbrigo(id: number) {
    return this.buscarAbrigo(id);
  }

  atualizarAbrigo(id: number, dados: Partial<Omit<Abrigo, 'id'>>) {
    const abrigo = this.buscarAbrigo(id);
    const atualizado = { ...abrigo, ...dados };

    if (!atualizado.nome || !atualizado.localizacao) {
      throw new BadRequestException('Nome e localização são obrigatórios.');
    }

    this.validarNumeroPositivo(atualizado.capacidade, 'Capacidade');

    if (!Number.isInteger(atualizado.capacidade)) {
      throw new BadRequestException('A capacidade deve ser um número inteiro.');
    }

    if (atualizado.capacidade < this.contarOcupantes(id)) {
      throw new BadRequestException(
        'A capacidade não pode ser menor que a ocupação atual.',
      );
    }

    Object.assign(abrigo, dados);

    return abrigo;
  }

  excluirAbrigo(id: number) {
    const abrigo = this.buscarAbrigo(id);

    const possuiSobreviventes = this.sobreviventes.some(
      (s) => s.abrigoId === id,
    );

    const possuiRecursos = this.recursos.some(
      (r) => r.abrigoId === id,
    );

    if (possuiSobreviventes || possuiRecursos) {
      throw new BadRequestException(
        'Não é possível excluir um abrigo com sobreviventes ou recursos vinculados.',
      );
    }

    this.abrigos = this.abrigos.filter(
      (a) => a.id !== abrigo.id,
    );

    return { mensagem: 'Abrigo excluído com sucesso.' };
  }

  // OCUPAÇÃO E VAGAS

  consultarOcupacao(id: number) {
    const abrigo = this.buscarAbrigo(id);
    const ocupacao = this.contarOcupantes(id);

    return {
      abrigo: abrigo.nome,
      capacidade: abrigo.capacidade,
      ocupacao,
      vagasDisponiveis: abrigo.capacidade - ocupacao,
    };
  }

  // CRUD DE RECURSOS

  cadastrarRecurso(dados: Omit<Recurso, 'id'>) {
    if (!dados.nome || !dados.categoria) {
      throw new BadRequestException('Preencha nome e categoria.');
    }

    this.validarQuantidade(dados.quantidade);
    this.buscarAbrigo(dados.abrigoId);

    const recurso: Recurso = {
      id: this.proximoIdRecurso++,
      ...dados,
    };

    this.recursos.push(recurso);

    return recurso;
  }

  listarRecursos() {
    return this.recursos;
  }

  consultarRecurso(id: number) {
    return this.buscarRecurso(id);
  }

  atualizarRecurso(id: number, dados: Partial<Omit<Recurso, 'id'>>) {
    const recurso = this.buscarRecurso(id);
    const atualizado = { ...recurso, ...dados };

    if (!atualizado.nome || !atualizado.categoria) {
      throw new BadRequestException('Nome e categoria são obrigatórios.');
    }

    this.validarQuantidade(atualizado.quantidade);
    this.buscarAbrigo(atualizado.abrigoId);

    Object.assign(recurso, dados);

    return recurso;
  }

  excluirRecurso(id: number) {
    const recurso = this.buscarRecurso(id);

    this.recursos = this.recursos.filter(
      (r) => r.id !== recurso.id,
    );

    return { mensagem: 'Recurso excluído com sucesso.' };
  }

  // ENTRADA E SAÍDA DE ESTOQUE

  registrarEntrada(id: number, quantidade: number) {
    const recurso = this.buscarRecurso(id);

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new BadRequestException(
        'A entrada deve ser uma quantidade inteira positiva.',
      );
    }

    recurso.quantidade += quantidade;

    return {
      mensagem: 'Entrada registrada com sucesso.',
      recurso,
    };
  }

  registrarSaida(id: number, quantidade: number) {
    const recurso = this.buscarRecurso(id);

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new BadRequestException(
        'A saída deve ser uma quantidade inteira positiva.',
      );
    }

    if (recurso.quantidade < quantidade) {
      throw new BadRequestException('Estoque insuficiente.');
    }

    recurso.quantidade -= quantidade;

    return {
      mensagem: 'Saída registrada com sucesso.',
      recurso,
    };
  }

  // ESTOQUE CRÍTICO

  listarEstoqueCritico() {
    return this.recursos.filter(
      (r) => r.quantidade <= this.limiteEstoqueCritico,
    );
  }

  // DIAS DE SOBREVIVÊNCIA

  calcularDiasSobrevivencia(
    abrigoId: number,
    consumoDiarioPorPessoa: number,
  ) {
    const abrigo = this.buscarAbrigo(abrigoId);

    this.validarNumeroPositivo(
      consumoDiarioPorPessoa,
      'Consumo diário por pessoa',
    );

    const ocupacao = this.contarOcupantes(abrigoId);

    if (ocupacao === 0) {
      throw new BadRequestException(
        'Não há sobreviventes cadastrados neste abrigo.',
      );
    }

    const estoqueAlimentos = this.recursos
      .filter(
        (r) =>
          r.abrigoId === abrigoId &&
          r.categoria.toLowerCase() === 'alimento',
      )
      .reduce((total, recurso) => total + recurso.quantidade, 0);

    const consumoTotalDiario = ocupacao * consumoDiarioPorPessoa;

    const dias = estoqueAlimentos / consumoTotalDiario;

    return {
      abrigo: abrigo.nome,
      sobreviventes: ocupacao,
      estoqueDeAlimentos: estoqueAlimentos,
      consumoDiarioPorPessoa,
      consumoTotalDiario,
      diasDeSobrevivencia: Number(dias.toFixed(2)),
    };
  }
}

// CONTROLLER DE SOBREVIVENTES

@Controller('sobreviventes')
class SobreviventesController {
  constructor(private readonly service: SurvivalService) {}

  @Post()
  cadastrar(@Body() dados: Omit<Sobrevivente, 'id'>) {
    return this.service.cadastrarSobrevivente(dados);
  }

  @Get()
  listar() {
    return this.service.listarSobreviventes();
  }

  @Get(':id')
  consultar(@Param('id') id: string) {
    return this.service.consultarSobrevivente(Number(id));
  }

  @Patch(':id')
  atualizar(
    @Param('id') id: string,
    @Body() dados: Partial<Omit<Sobrevivente, 'id'>>,
  ) {
    return this.service.atualizarSobrevivente(Number(id), dados);
  }

  @Delete(':id')
  excluir(@Param('id') id: string) {
    return this.service.excluirSobrevivente(Number(id));
  }
}

// CONTROLLER DE ABRIGOS

@Controller('abrigos')
class AbrigosController {
  constructor(private readonly service: SurvivalService) {}

  @Post()
  cadastrar(@Body() dados: Omit<Abrigo, 'id'>) {
    return this.service.cadastrarAbrigo(dados);
  }

  @Get()
  listar() {
    return this.service.listarAbrigos();
  }

  @Get(':id/ocupacao')
  ocupacao(@Param('id') id: string) {
    return this.service.consultarOcupacao(Number(id));
  }

  @Get(':id/dias-sobrevivencia')
  diasSobrevivencia(
    @Param('id') id: string,
    @Query('consumoDiarioPorPessoa') consumo?: string,
  ) {
    return this.service.calcularDiasSobrevivencia(
      Number(id),
      consumo === undefined ? 1 : Number(consumo),
    );
  }

  @Get(':id')
  consultar(@Param('id') id: string) {
    return this.service.consultarAbrigo(Number(id));
  }

  @Patch(':id')
  atualizar(
    @Param('id') id: string,
    @Body() dados: Partial<Omit<Abrigo, 'id'>>,
  ) {
    return this.service.atualizarAbrigo(Number(id), dados);
  }

  @Delete(':id')
  excluir(@Param('id') id: string) {
    return this.service.excluirAbrigo(Number(id));
  }
}

// CONTROLLER DE RECURSOS

@Controller('recursos')
class RecursosController {
  constructor(private readonly service: SurvivalService) {}

  @Post()
  cadastrar(@Body() dados: Omit<Recurso, 'id'>) {
    return this.service.cadastrarRecurso(dados);
  }

  @Get()
  listar() {
    return this.service.listarRecursos();
  }

  @Get('estoque-critico')
  estoqueCritico() {
    return this.service.listarEstoqueCritico();
  }

  @Get(':id')
  consultar(@Param('id') id: string) {
    return this.service.consultarRecurso(Number(id));
  }

  @Patch(':id')
  atualizar(
    @Param('id') id: string,
    @Body() dados: Partial<Omit<Recurso, 'id'>>,
  ) {
    return this.service.atualizarRecurso(Number(id), dados);
  }

  @Delete(':id')
  excluir(@Param('id') id: string) {
    return this.service.excluirRecurso(Number(id));
  }

  @Post(':id/entrada')
  entrada(
    @Param('id') id: string,
    @Body('quantidade') quantidade: number,
  ) {
    return this.service.registrarEntrada(Number(id), quantidade);
  }

  @Post(':id/saida')
  saida(
    @Param('id') id: string,
    @Body('quantidade') quantidade: number,
  ) {
    return this.service.registrarSaida(Number(id), quantidade);
  }
}

// MÓDULO PRINCIPAL

@Module({
  controllers: [
    SobreviventesController,
    AbrigosController,
    RecursosController,
  ],
  providers: [SurvivalService],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  await app.listen(3000);
}

bootstrap();
