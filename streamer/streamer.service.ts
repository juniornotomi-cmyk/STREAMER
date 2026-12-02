import {
  Injectable,
  BadRequestException,
  NotFoundException
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Streamer } from '../streamer/streamer.entity.js'

type DadosCadastro = Pick<
  Streamer, 'descricao' | 'meta'
>;

type DadosAtualizacao = Partial<DadosCadastro>;

@Injectable()
export class StreamerService {

  constructor(
    @InjectRepository(Streamer)
    private readonly streamerRepository: Repository<Streamer>
  ) {}

  // Validar textos recebidos
  private validarTexto(valor: unknown, campo: string): string {
    if (typeof valor !== 'string' || !valor.trim()) {
      throw new BadRequestException(
        `${campo} deve ser um texto não vazio`
      );
    }

    return valor.trim();
  }
  // Listar todos os streamers
  listar(): Promise<Streamer[]> {
    return this.streamerRepository.find();
  }

  // Buscar streamer pelo ID
  async buscarPorId(id: number): Promise<Streamer> {
    const streamer = await this.streamerRepository.findOneBy({ id });

    if (!streamer) {
      throw new NotFoundException('Streamer não encontrado');
    }

    return streamer;
  }

  // Cadastrar um streamer
  cadastrar(dados: DadosCadastro): Promise<Streamer> {
    const streamer = this.streamerRepository.create({
      descricao: this.validarTexto(
        dados?.descricao, 'descricao'
      ),
      meta: this.validarTexto(
        dados?.meta, 'meta'
      )
    });

    return this.streamerRepository.save(streamer);
  }

  // Atualizar um streamer
  async atualizar(
    id: number,
    dados: DadosAtualizacao
  ): Promise<Streamer> {

    if (!dados ||
      (dados.descricao === undefined &&
        dados.meta === undefined)) {
      throw new BadRequestException(
        'Informe os dados para atualização'
      );
    }

    const streamer = await this.buscarPorId(id);

    if (dados.descricao !== undefined) {
      streamer.descricao = this.validarTexto(
        dados.descricao, 'descricao'
      );
    }

    if (dados.meta !== undefined) {
      streamer.meta = this.validarTexto(
        dados.meta, 'meta'
      );
    }

    return this.streamerRepository.save(streamer);
  }

  // Excluir um streamer
  async remover(id: number) {
    const streamer = await this.buscarPorId(id);

    await this.streamerRepository.remove(streamer);

    return {
      mensagem: 'Streamer excluído com sucesso'
    };
  }

}
