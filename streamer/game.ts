import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';

export interface Jogador {
  id: number;
  nickname: string;
  idade: number;
  jogoFavorito: string;
  vitorias: number;
  derrotas: number;
  equipe: string;
}

@Injectable()
export class AppService {
  private jogadores: Jogador[] = [
    { id: 1, nickname: 'PlayerOne',
        idade: 19,
        jogoFavorito: 'Valorant',
        vitorias: 25,
        derrotas: 8,
        equipe: 'Alpha'
    },
    { id: 2,
         nickname: 'NinjaBR',
         idade: 22,
         jogoFavorito: 'League of Legends',
         vitorias: 18,
         derrotas: 10,
         equipe: 'Dragons'
    },
    { id: 3,
        nickname: 'M4ster',
        idade: 20,
        jogoFavorito: 'Valorant',
        vitorias: 30,
        derrotas: 5,
        equipe: 'Alpha'
    },
    { id: 4,
         nickname: 'Pixel',
         idade: 18,
         jogoFavorito: 'CS2',
         vitorias: 12,
         derrotas: 14,
         equipe: 'Ghost'
    },
    { id: 5,
        nickname: 'Luna',
        idade: 21,
        jogoFavorito: 'Fortnite',
        vitorias: 21,
        derrotas: 9,
        equipe: 'Stars'
    },
  ];

  private proximoId = 6;

  private validarResultados(vitorias: number, derrotas: number) {
    if (vitorias < 0 || derrotas < 0) {
      throw new BadRequestException(
        'Vitórias e derrotas não podem ser negativas.',
      );
    }
  }

  // CADASTRAR
  cadastrar(dados: Omit<Jogador, 'id'>): Jogador {
    this.validarResultados(dados.vitorias, dados.derrotas);

    const novoJogador = {
      id: this.proximoId++,
      ...dados,
    };

    this.jogadores.push(novoJogador);
    return novoJogador;
  }

  // LISTAR E FILTRAR
  listar(jogoFavorito?: string): Jogador[] {
    if (jogoFavorito) {
      return this.jogadores.filter(
        jogador =>
          jogador.jogoFavorito.toLowerCase() ===
          jogoFavorito.toLowerCase(),
      );
    }

    return this.jogadores;
  }

  // CONSULTAR POR ID
  consultarPorId(id: number): Jogador {
    const jogador = this.jogadores.find(item => item.id === id);

    if (!jogador) {
      throw new NotFoundException('Jogador não encontrado.');
    }

    return jogador;
  }

  // ATUALIZAR
  atualizar(id: number, dados: Partial<Omit<Jogador, 'id'>>): Jogador {
    const jogador = this.consultarPorId(id);

    const vitorias = dados.vitorias ?? jogador.vitorias;
    const derrotas = dados.derrotas ?? jogador.derrotas;

    this.validarResultados(vitorias, derrotas);

    Object.assign(jogador, dados);
    return jogador;
  }

  // EXCLUIR
  excluir(id: number) {
    this.consultarPorId(id);

    this.jogadores = this.jogadores.filter(
      item => item.id !== id,
    );

    return { mensagem: 'Jogador excluído com sucesso.' };
  }

  // RANKING
  ranking(): Jogador[] {
    return [...this.jogadores].sort(
      (a, b) => b.vitorias - a.vitorias,
    );
  }

  // TAXA DE VITÓRIAS
  taxaDeVitorias(id: number) {
    const jogador = this.consultarPorId(id);

    const totalPartidas =
      jogador.vitorias + jogador.derrotas;

    const taxa = totalPartidas === 0
      ? 0
      : (jogador.vitorias / totalPartidas) * 100;

    return {
      nickname: jogador.nickname,
      taxaVitorias: Number(taxa.toFixed(2)),
    };
  }
}