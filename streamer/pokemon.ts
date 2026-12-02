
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

interface Pokemon {
  id: number;
  nome: string;
  tipo: string;
  nivel: number;
  ataque: number;
  defesa: number;
  pontosDeVida: number;
}

@Controller('pokemons')
class PokemonsService {
  private pokemons: Pokemon[] = [
    {
      id: 1,
      nome: 'Bulbasaur',
      tipo: 'planta',
      nivel: 10,
      ataque: 40,
      defesa: 30,
      pontosDeVida: 100,
    },
    {
      id: 2,
      nome: 'Charmander',
      tipo: 'fogo',
      nivel: 12,
      ataque: 50,
      defesa: 25,
      pontosDeVida: 90,
    },
    {
      id: 3,
      nome: 'Squirtle',
      tipo: 'agua',
      nivel: 11,
      ataque: 45,
      defesa: 40,
      pontosDeVida: 110,
    },
  ];

  private proximoId = 4;

  private validarPokemon(dados: Partial<Pokemon>) {
    if (
      dados.nivel !== undefined &&
      (!Number.isInteger(dados.nivel) || dados.nivel <= 0)
    ) {
      throw new BadRequestException('O nível deve ser um número inteiro positivo.');
    }

    for (const campo of ['ataque', 'defesa', 'pontosDeVida'] as const) {
      const valor = dados[campo];

      if (
        valor !== undefined &&
        (!Number.isFinite(valor) || valor < 0)
      ) {
        throw new BadRequestException(`${campo} deve ser um número válido e não negativo.`);
      }
    }

    if (dados.pontosDeVida !== undefined && dados.pontosDeVida <= 0) {
      throw new BadRequestException('Os pontos de vida devem ser maiores que zero.');
    }
  }

  private buscarPorId(id: number): Pokemon {
    const pokemon = this.pokemons.find((p) => p.id === id);

    if (!pokemon) {
      throw new NotFoundException('Pokémon não encontrado.');
    }

    return pokemon;
  }

  @Post()
  cadastrar(@Body() dados: Omit<Pokemon, 'id'>) {
    this.validarPokemon(dados);

    const pokemon: Pokemon = {
      id: this.proximoId++,
      ...dados,
    };

    this.pokemons.push(pokemon);
    return pokemon;
  }

  @Get()
  listar(@Query('tipo') tipo?: string) {
    if (tipo) {
      return this.pokemons.filter(
        (p) => p.tipo.toLowerCase() === tipo.toLowerCase(),
      );
    }

    return this.pokemons;
  }

  @Get('maior-ataque')
  maiorAtaque() {
    if (this.pokemons.length === 0) {
      return null;
    }

    return [...this.pokemons].sort(
      (a, b) => b.ataque - a.ataque,
    )[0];
  }

  @Get(':id')
  consultar(@Param('id') id: string) {
    return this.buscarPorId(Number(id));
  }

  @Patch(':id')
  atualizar(
    @Param('id') id: string,
    @Body() dados: Partial<Omit<Pokemon, 'id'>>,
  ) {
    const pokemon = this.buscarPorId(Number(id));

    this.validarPokemon(dados);

    Object.assign(pokemon, dados);

    return pokemon;
  }

  @Delete(':id')
  excluir(@Param('id') id: string) {
    const pokemon = this.buscarPorId(Number(id));

    this.pokemons = this.pokemons.filter((p) => p.id !== pokemon.id);

    return {
      mensagem: 'Pokémon excluído com sucesso.',
    };
  }

  @Post('batalha/:id1/:id2')
  batalhar(
    @Param('id1') id1: string,
    @Param('id2') id2: string,
  ) {
    const pokemon1 = this.buscarPorId(Number(id1));
    const pokemon2 = this.buscarPorId(Number(id2));

    if (pokemon1.id === pokemon2.id) {
      throw new BadRequestException('Escolha dois Pokémon diferentes.');
    }

    // Regra de dano: ataque menos defesa do adversário.
    // O dano mínimo sempre será 1.
    const vantagem: Record<string, string> = {
      agua: 'fogo',
      fogo: 'planta',
      planta: 'agua',
    };

    const calcularDano = (atacante: Pokemon, defensor: Pokemon) => {
      let dano = Math.max(1, atacante.ataque - defensor.defesa);

      // Vantagem de tipo dobra o dano.
      if (vantagem[atacante.tipo.toLowerCase()] === defensor.tipo.toLowerCase()) {
        dano *= 2;
      }

      return dano;
    };

    const dano1 = calcularDano(pokemon1, pokemon2);
    const dano2 = calcularDano(pokemon2, pokemon1);

    const vida1 = Math.max(0, pokemon1.pontosDeVida - dano2);
    const vida2 = Math.max(0, pokemon2.pontosDeVida - dano1);

    let resultado: string;

    if (vida1 > vida2) {
      resultado = `${pokemon1.nome} venceu!`;
    } else if (vida2 > vida1) {
      resultado = `${pokemon2.nome} venceu!`;
    } else {
      resultado = 'A batalha terminou empatada!';
    }

    return {
      batalha: `${pokemon1.nome} VS ${pokemon2.nome}`,
      danoCausadoPorPokemon1: dano1,
      danoCausadoPorPokemon2: dano2,
      vidaRestantePokemon1: vida1,
      vidaRestantePokemon2: vida2,
      resultado,
    };
  }
}

@Module({
  providers: [PokemonsService],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  await app.listen(3000);
}

bootstrap();
