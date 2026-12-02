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
interface Pedido {
  id: number;
  cliente: string;
  produto: string;
  quantidade: number;
  valorUnitario: number;
  status: string;
}

// SERVICE
@Injectable()
class PedidosService {
  private pedidos: Pedido[] = [
    {
      id: 1,
      cliente: 'João',
      produto: 'Bug Burger Clássico',
      quantidade: 2,
      valorUnitario: 25,
      status: 'recebido',
    },
    {
      id: 2,
      cliente: 'Maria',
      produto: 'Burger Gamer',
      quantidade: 1,
      valorUnitario: 35,
      status: 'preparando',
    },
    {
      id: 3,
      cliente: 'Pedro',
      produto: 'Combo Geek',
      quantidade: 3,
      valorUnitario: 40,
      status: 'entregue',
    },
  ];

  private proximoId = 4;

  private validarPedido(quantidade: number, valorUnitario: number) {
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new BadRequestException(
        'A quantidade deve ser maior que zero.',
      );
    }

    if (
      !Number.isFinite(valorUnitario) ||
      valorUnitario <= 0
    ) {
      throw new BadRequestException(
        'O preço deve ser maior que zero.',
      );
    }
  }

  private validarStatus(status: string) {
    const statusValidos = [
      'recebido',
      'preparando',
      'entregue',
      'cancelado',
    ];

    if (!statusValidos.includes(status)) {
      throw new BadRequestException(
        'Status inválido.',
      );
    }
  }

  // CADASTRAR PEDIDO
  cadastrar(dados: Omit<Pedido, 'id'>): Pedido {
    this.validarPedido(
      dados.quantidade,
      dados.valorUnitario,
    );

    this.validarStatus(dados.status);

    const novoPedido: Pedido = {
      id: this.proximoId++,
      ...dados,
    };

    this.pedidos.push(novoPedido);

    return novoPedido;
  }

  // LISTAR PEDIDOS
  listar(): Pedido[] {
    return this.pedidos;
  }

  // CONSULTAR POR ID
  consultarPorId(id: number): Pedido {
    const pedido = this.pedidos.find(
      item => item.id === id,
    );

    if (!pedido) {
      throw new NotFoundException(
        'Pedido não encontrado.',
      );
    }

    return pedido;
  }

  // ATUALIZAR PEDIDO
  atualizar(
    id: number,
    dados: Partial<Omit<Pedido, 'id'>>,
  ): Pedido {
    const pedido = this.consultarPorId(id);

    const quantidade =
      dados.quantidade ?? pedido.quantidade;

    const valorUnitario =
      dados.valorUnitario ?? pedido.valorUnitario;

    this.validarPedido(quantidade, valorUnitario);

    if (dados.status !== undefined) {
      this.validarStatus(dados.status);
    }

    Object.assign(pedido, dados);

    return pedido;
  }

  // EXCLUIR PEDIDO
  excluir(id: number): void {
    const indice = this.pedidos.findIndex(
      item => item.id === id,
    );

    if (indice === -1) {
      throw new NotFoundException(
        'Pedido não encontrado.',
      );
    }

    this.pedidos.splice(indice, 1);
  }

  // CALCULAR TOTAL DO PEDIDO
  calcularTotal(id: number) {
    const pedido = this.consultarPorId(id);

    return {
      pedido: pedido.id,
      cliente: pedido.cliente,
      total: pedido.quantidade * pedido.valorUnitario,
    };
  }

  // ALTERAR STATUS
  alterarStatus(id: number, status: string): Pedido {
    const pedido = this.consultarPorId(id);

    this.validarStatus(status);

    pedido.status = status;

    return pedido;
  }

  // LISTAR PEDIDOS PENDENTES
  listarPendentes(): Pedido[] {
    return this.pedidos.filter(
      pedido =>
        pedido.status === 'recebido' ||
        pedido.status === 'preparando',
    );
  }

  // CALCULAR FATURAMENTO DOS PEDIDOS ENTREGUES
  calcularFaturamento(): number {
    return this.pedidos
      .filter(pedido => pedido.status === 'entregue')
      .reduce(
        (total, pedido) =>
          total +
          pedido.quantidade * pedido.valorUnitario,
        0,
      );
  }
}

// CONTROLLER
@Controller('pedidos')
class PedidosController {
  constructor(
    private readonly service: PedidosService,
  ) {}

  // CADASTRAR
  @Post()
  cadastrar(@Body() dados: Omit<Pedido, 'id'>) {
    return this.service.cadastrar(dados);
  }

  // LISTAR TODOS
  @Get()
  listar() {
    return this.service.listar();
  }

  // LISTAR PENDENTES
  @Get('pendentes')
  listarPendentes() {
    return this.service.listarPendentes();
  }

  // CALCULAR FATURAMENTO
  @Get('faturamento')
  calcularFaturamento() {
    return {
      faturamento: this.service.calcularFaturamento(),
    };
  }

  // CONSULTAR POR ID
  @Get(':id')
  consultarPorId(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.consultarPorId(id);
  }

  // CALCULAR TOTAL
  @Get(':id/total')
  calcularTotal(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.calcularTotal(id);
  }

  // ATUALIZAR
  @Patch(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: Partial<Omit<Pedido, 'id'>>,
  ) {
    return this.service.atualizar(id, dados);
  }

  // ALTERAR STATUS
  @Patch(':id/status')
  alterarStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: string,
  ) {
    return this.service.alterarStatus(id, status);
  }

  // EXCLUIR
  @Delete(':id')
  excluir(
    @Param('id', ParseIntPipe) id: number,
  ) {
    this.service.excluir(id);

    return {
      mensagem: 'Pedido excluído com sucesso.',
    };
  }
}

// MÓDULO
@Module({
  controllers: [PedidosController],
  providers: [PedidosService],
})
class AppModule {}

// INICIAR API
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  await app.listen(3000);
}

bootstrap();