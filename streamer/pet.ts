
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  NotFoundException,
  BadRequestException,
  Module,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

interface Reserva {
  id: number;
  nomeAnimal: string;
  raca: string;
  tutor: string;
  peso: number;
  entrada: string;
  saida: string;
  valorDiaria: number;
  status: string;
}

@Controller('reservas')
class ReservasController {
  private reservas: Reserva[] = [
    {
      id: 1,
      nomeAnimal: 'Jovi',
      raca: 'Boiadeiro de Berna',
      tutor: 'Tutor do Jovi',
      peso: 40,
      entrada: '2026-12-02',
      saida: '2026-12-10',
      valorDiaria: 100,
      status: 'hospedado',
    },
  ];

  private proximoId = 2;

  private buscarPorId(id: number): Reserva {
    const reserva = this.reservas.find((r) => r.id === id);

    if (!reserva) {
      throw new NotFoundException('Reserva não encontrada.');
    }

    return reserva;
  }

  private validarDados(dados: Partial<Reserva>) {
    if (dados.peso !== undefined && dados.peso <= 0) {
      throw new BadRequestException('O peso deve ser maior que zero.');
    }

    if (dados.valorDiaria !== undefined && dados.valorDiaria <= 0) {
      throw new BadRequestException('O valor da diária deve ser maior que zero.');
    }

    if (
      dados.entrada !== undefined &&
      dados.saida !== undefined &&
      new Date(dados.saida) <= new Date(dados.entrada)
    ) {
      throw new BadRequestException('A saída deve ser posterior à entrada.');
    }

    if (dados.status !== undefined &&
      !['reservado', 'hospedado', 'finalizado', 'cancelado'].includes(dados.status)
    ) {
      throw new BadRequestException('Status inválido.');
    }
  }

  private calcularDiarias(entrada: string, saida: string): number {
    const dataEntrada = new Date(`${entrada}T00:00:00`);
    const dataSaida = new Date(`${saida}T00:00:00`);

    const diferenca = dataSaida.getTime() - dataEntrada.getTime();

    return Math.ceil(diferenca / (1000 * 60 * 60 * 24));
  }

  @Post()
  cadastrar(@Body() dados: Omit<Reserva, 'id'>) {
    this.validarDados(dados);

    if (!dados.nomeAnimal || !dados.raca || !dados.tutor ||
        !dados.entrada || !dados.saida) {
      throw new BadRequestException('Preencha todos os campos obrigatórios.');
    }

    const reserva: Reserva = {
      id: this.proximoId++,
      ...dados,
      status: dados.status || 'reservado',
    };

    this.reservas.push(reserva);

    return reserva;
  }

  @Get()
  listar() {
    return this.reservas;
  }

  @Get('hospedados')
  listarHospedados() {
    return this.reservas.filter(
      (r) => r.status === 'hospedado',
    );
  }

  @Get(':id')
  consultar(@Param('id') id: string) {
    return this.buscarPorId(Number(id));
  }

  @Get(':id/total')
  calcularTotal(@Param('id') id: string) {
    const reserva = this.buscarPorId(Number(id));

    if (reserva.status === 'cancelado') {
      throw new BadRequestException('Não é possível calcular uma reserva cancelada.');
    }

    const diarias = this.calcularDiarias(
      reserva.entrada,
      reserva.saida,
    );

    let total = diarias * reserva.valorDiaria;

    let desconto = 0;

    if (diarias > 7) {
      desconto = total * 0.10;
      total -= desconto;
    }

    return {
      nomeAnimal: reserva.nomeAnimal,
      quantidadeDiarias: diarias,
      valorDiaria: reserva.valorDiaria,
      desconto: desconto,
      total: Number(total.toFixed(2)),
    };
  }

  @Patch(':id')
  atualizar(
    @Param('id') id: string,
    @Body() dados: Partial<Omit<Reserva, 'id'>>,
  ) {
    const reserva = this.buscarPorId(Number(id));

    const dadosAtualizados = {
      ...reserva,
      ...dados,
    };

    this.validarDados(dadosAtualizados);

    Object.assign(reserva, dados);

    return reserva;
  }

  @Patch(':id/cancelar')
  cancelar(@Param('id') id: string) {
    const reserva = this.buscarPorId(Number(id));

    if (reserva.status === 'cancelado') {
      throw new BadRequestException('Esta reserva já está cancelada.');
    }

    reserva.status = 'cancelado';

    return {
      mensagem: 'Reserva cancelada com sucesso.',
      reserva,
    };
  }

  @Delete(':id')
  excluir(@Param('id') id: string) {
    const reserva = this.buscarPorId(Number(id));

    this.reservas = this.reservas.filter(
      (r) => r.id !== reserva.id,
    );

    return {
      mensagem: 'Reserva excluída com sucesso.',
    };
  }
}

@Module({
  controllers: [ReservasController],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  await app.listen(3000);
}

bootstrap();
