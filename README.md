# Justice League Unlimited RPG — sistema para Foundry VTT

Sistema **não oficial** para o *Justice League Unlimited RPG*, para Foundry VTT **v13 e v14** (verificado na 14.371).

## Instalação

No Foundry, vá em **Configuração → Sistemas de Jogo → Instalar Sistema** e cole o manifesto:

```
https://github.com/Matheus-Janja/jlu-rpg/releases/latest/download/system.json
```

## O que vem no sistema

### Ficha de Herói automatizada
- **Tier** (D, C, B, A, S) define PAX, Determinação base, Defesa, bônus de Ataque, Dado de Dano e os limites de Atributo e de Poder.
- **PAX** é calculado em tempo real: Atributos (5 por +3), Poderes (custo por Grau; fora do Kit custa o dobro), Conhecimentos, Traços, Determinação comprada e Equipamento.
- **Pendências de criação** aparecem no cabeçalho: limites de Grau, Kit, Metahumano, número de habilidades do Arquétipo, PAX excedido e pré-requisitos.
- **Valores derivados** são calculados sozinhos:
  - Determinação = base + Espírito + Resistência.
  - Defesa, RD, Iniciativa (inclusive a do Gênio), bônus de Ataque e Dado de Dano.
  - Entram na conta os bônus passivos de Origem (ex.: Kryptoniano), Técnicas, Melhorias, Traços e armaduras.
- **Trilha de Condições** (Cansado → Ferido → K.O.):
  - Ferido dá Desvantagem automática.
  - Ao zerar a Determinação, o Herói marca uma Condição e fica Vulnerável.
  - O botão Absorver marca uma Condição para ignorar o Dano de um ataque.
- **Status:** os 19 do livro funcionam como efeitos de token. Os que causam Dano por Turno, além de Atordoado e Confuso, são resolvidos sozinhos no início do Turno.
- **Pontos de Roteiro e Reviravoltas.** O Aumento de Poder sobe o Grau até o fim da Cena e, no fim dela, marca uma Condição.

### Criação Guiada (Capítulo 4)
São sete passos, com a conta de PAX e a validação sempre visíveis:
1. Conceito e Tier.
2. Origem, com Kit, escolhas e concessões automáticas: Poderes, Traços e Conhecimentos grátis.
3. Arquétipo: as habilidades por Tier e a Limitação.
4. Atributos.
5. Poderes: filtro por Kit, Grau grátis do Kit, Técnicas e Melhorias.
6. Conhecimentos, Traços, Limitações, Equipamento e Determinação extra.
7. Revisão.

### Rolagens e automação
- **Testes contra a Tensão do Tier:**
  - Vantagem e Desvantagem (extras valem ±2).
  - Página Dupla e Corte Editorial.
  - Botão **Quase!** no chat, que gasta Determinação para alcançar a Tensão.
- **Ataques:**
  - Modos Padrão, Concentrado e Total.
  - Penalidade de Ataques Múltiplos contada sozinha.
  - Dano Letal.
  - Comparação com a Defesa de cada alvo.
  - Botões no cartão para o alvo **Esquivar** ou **Bloquear**, e depois aplicar Dano (com RD), Metade, Absorver ou Status.
- **Poderes:** cada habilidade tem um botão **Usar**.
  - O custo de Determinação já inclui o acréscimo do Arquétipo e o de Confuso.
  - O botão executa a automação da habilidade: ataque, Teste Oposto, efeito temporário, bônus no próximo ataque, cura, desmarcar Condição, Ponto de Roteiro e assim por diante.
- **Barra de macros:** arraste uma habilidade da ficha para criar um atalho.
- **Ações comuns:** Recuperar-se, Inspirar, Táticas e Interlúdio.

### Painel do Editor
O Painel abre pelo botão de jornal nos controles de token. Nele ficam:
- Edição, tipo de Cena e Tensão padrão.
- Pontos de Roteiro usados e Pontos de Edição, com os gastos do Editor.
- **Dado de Crise:** 1d6 contra os PR usados e depois a tabela de d20, que bloqueia os PR até a próxima Edição.
- Relógios do Juízo Final.
- Medidor de Integridade.
- Botões Encerrar Cena e Nova Edição.

### Compêndios
- **Poderes (95):** Treinamentos Marciais, Superpoderes, Magia, Tecnologia e Artefatos.
- **15 Origens** e **15 Arquétipos**.
- **19 Conhecimentos**, **36 Traços** e **22 Limitações**.
- **Equipamentos:** armas, materiais especiais, armaduras e apetrechos.
- **Personagens Legado** (Capítulo 7): 43 Heróis prontos — Superman, Batman, Mulher-Maravilha, Lanternas Verdes e outros — com Poderes, Técnicas, Traços, Conhecimentos e Limitações já vinculados aos compêndios.
- **Ameaças, Vilões e Catástrofes**, todos com ataques prontos.
- A tabela do **Dado de Crise**, Regras Rápidas e as Macros.

As descrições são **resumos mecânicos** escritos para o sistema. Para o texto completo, consulte o livro.

## Desenvolvimento

```
npm install
npm test             # testes das regras (Node)
npm run build:packs  # gera os compêndios em packs/
```

Uma release sai ao enviar uma tag `vX.Y.Z`, e a GitHub Action monta o pacote.

## Aviso legal

Projeto de fã, sem fins lucrativos e sem afiliação com os detentores dos direitos de *Justice League*, da DC ou da editora do jogo. Todos os nomes e marcas pertencem aos seus donos. O código está sob a licença MIT.
