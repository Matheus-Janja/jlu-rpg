/**
 * Personagens Legado (Capítulo 7 — Modo Legado): fichas prontas de Heróis.
 *
 * Os números vêm dos blocos de estatística do livro; os textos (conceito e habilidades especiais)
 * são resumos escritos para este sistema.
 *
 * Formato das listas (separadas por ";"), com nomes iguais aos dos compêndios:
 *   powers:      "Nome Gn (Técnica, Técnica)"  ou  "Nome Gn [nota]"
 *   extra:       Técnicas de Treinamento Adicional (somam +1 Técnica no Treinamento que as contém)
 *   traits / limitations / knowledges / equipment: "Nome (escolha/rótulo)"
 *   Prefixo "*" = item próprio do Legado (não existe no compêndio; é criado sem automação).
 * attrs: [Agilidade, Potência, Mente, Precisão, Resistência, Espírito] (valores finais do livro).
 * book:  linha de referência do livro (Determinação, Defesa, RD, Iniciativa, Ataque, Dano).
 */

const H = (alias, realName, tier, origin, archetype, attrs, book, o = {}) => ({ alias, realName, tier, origin, archetype, attrs, book, ...o });

export default [
  H("Asa Noturna", "Dick Grayson", "A", "humano", "campeao-do-amanha", [15, 9, 12, 12, 9, 12],
    { det: 60, def: 26, rd: "1 (3 contra projéteis)", init: "25", atk: "+16", dmg: "1d8+9" }, {
    concept: "O primeiro Robin, hoje um herói por mérito próprio: acrobata brilhante e o líder em quem toda a comunidade heroica confia.",
    powers: "Artes Marciais G4 (Lutador Acrobata, Golpe Preciso, Chutes Acrobáticos, Fortificação Corporal, Arremesso de Judô); Armas Brancas G3 (Aparar Golpe, Ataque em Arco, Saraivada de Golpes, Mestre do Impacto)",
    equipment: "Traje Reforçado com Kevlar; Arma Marcial (Contundente) (Bastões de Eskrima)",
    traits: "Base de Operações (Torre dos Titãs); Beleza Rara; Fama; Afiliação (Bat-Família); Afiliação (Titãs); Poliglota; Recursos Financeiros",
    knowledges: "Acrobacia; Investigação; Liderança; Pilotagem; Subterfúgio",
    identity: "secreta",
    limitations: "Código de Conduta (Proteção); Pessoa Importante"
  }),

  H("Aquaman", "Arthur Curry", "S", "atlante", "avatar-escolhido", [15, 28, 15, 12, 21, 21],
    { det: 92, def: 35, rd: "5", init: "25 (30 submerso)", atk: "+17", dmg: "Físico 1d12+28; Mágico/Água 1d12+21" }, {
    concept: "Rei de Atlântida e avatar da força que une a vida dos oceanos; divide-se entre a política do trono e a defesa dos mares.",
    powers: "Aquamancia G5 [O Azul]; Resistência Aprimorada G5; Visão Especial G5 [Sentidos Aprimorados]; Voo G4; Regeneração G3; Superforça G5; Velocidade Sobre-Humana G1 [submerso]; Telepatia G5 [vida marinha]",
    traits: "Base de Operações (Atlântida); Fama; Perene",
    knowledges: "Acadêmico (Oceanografia); Liderança; Estratégia",
    identity: "publica",
    limitations: "Fonte de Energia (Água); Vontade Superior; Pessoa Importante (Mera)",
    specials: [
      ["Um com o Azul", "Uma vez por Saga: une a mente às águas do planeta e recebe +5 em Mente e Espírito e +4 na Defesa até o fim da Cena."],
      ["Comando Primitivo", "Convoca criaturas marinhas que agem como um Grupo de Tier B (30 de Determinação) e causam 1d8 de Dano automático aos inimigos Próximos."]
    ]
  }),

  H("Arqueiro Verde (Connor Hawke)", "Connor Hawke", "B", "humano", "herdeiro-do-manto", [6, 6, 6, 14, 6, 6],
    { det: 36, def: 21, rd: "4", init: "16", atk: "+17", dmg: "1d8+6" }, {
    concept: "Filho de Oliver Queen e herdeiro do arco; calmo, reflexivo e de poucas palavras — o oposto do pai.",
    powers: "Artes Marciais G4 (Artista Marcial, Guarda Alta, Fortificação Corporal, Faixa Preta, Pontos de Pressão); Atirador G3 (Munição Especial, Atirador Instintivo, Chuva de Balas)",
    extra: "Mira Mortífera; Tiro Elemental",
    equipment: "Arma à Distância (Arco — arma favorita); Bombas de Fumaça",
    traits: "Afiliação (Família Arqueiro); Atirador Nato; Apetrechos de Bolso",
    knowledges: "Acrobacia; Subterfúgio",
    identity: "secreta",
    limitations: "Peso da Expectativa"
  }),

  H("Arqueiro Verde (Oliver Queen)", "Oliver Queen", "A", "humano", "revolucionario", [6, 6, 6, 20, 6, 15],
    { det: 51, def: 28, rd: "0", init: "16", atk: "+17", dmg: "1d8+6" }, {
    concept: "Playboy que virou justiceiro depois de sobreviver sozinho numa ilha; arqueiro sem igual, esquentado e defensor ferrenho dos mais fracos.",
    powers: "Artes Marciais G3 (Lutador Acrobata, Golpe Preciso, Rasteira Veloz); Atirador G5 (Munição Especial, Tiro com Ricochete, Tiro Elemental, Mestre Atirador, Tiro Perfeito)",
    extra: "Mira Mortífera",
    equipment: "Arma à Distância (Arco — arma favorita)",
    traits: "Bilionário; Dupla Dinâmica (Canário Negro); Apetrechos de Bolso; Arma Icônica (Arco); Atirador Nato",
    knowledges: "Acrobacia; Mundo Corporativo; Subterfúgio; Sobrevivência",
    identity: "secreta",
    limitations: "Manifesto"
  }),

  H("Batgirl", "Cassandra Cain", "B", "humano", "cavaleiro-das-trevas", [15, 9, 6, 12, 9, 6],
    { det: 40, def: 22, rd: "1 (3 contra projéteis)", init: "25", atk: "+15", dmg: "1d8+9" }, {
    concept: "Treinada desde o berço para ser uma arma, lê a linguagem corporal como ninguém; fala pouco e luta como poucos.",
    powers: "Artes Marciais G4 (Jab-Direto, Guarda Alta, Golpe Preciso, Pontos de Pressão, Nocautes em Série); Armas Brancas G4 (Luta com Duas Armas, Investida Súbita, Ataque Violento, Saraivada de Golpes, Mestre do Impacto)",
    equipment: "Traje Reforçado com Kevlar",
    traits: "Afiliação (Bat-Família)",
    knowledges: "Acrobacia; Subterfúgio",
    identity: "secreta",
    limitations: "Pés no Chão; *Fraqueza (Comunicação)"
  }),

  H("Batman", "Bruce Wayne", "S", "humano", "cavaleiro-das-trevas", [12, 9, 21, 15, 12, 15],
    { det: 90, def: 31, rd: "5 (7 contra projéteis)", init: "22", atk: "+20 (+23 com batarangues)", dmg: "1d12+12" }, {
    concept: "O detetive de Gotham: um humano que, com preparo, recursos e vontade de ferro, está à altura de deuses.",
    powers: "Artes Marciais G4 (Jab-Direto, Golpe Preciso, Fortificação Corporal, Pontos de Pressão, Nocautes em Série); Armas Brancas G3 (Ritmo Afiado, Ataque Preciso, Aparar Golpe, Mestre do Impacto); Atirador G3 (Munição Especial, Atirador Instintivo, Tiro às Cegas)",
    equipment: "Traje Reforçado com Kevlar; Arma à Distância (Batarangues — arma favorita); *Cinto de Utilidades",
    traits: "Base de Operações (Batcaverna); Bilionário; Intelecto Brilhante; Fama; Rede Global de Espiões; Força Interior; Veículo Especial (Batmóvel)",
    knowledges: "Estratégia; Investigação; Mundo Corporativo; Mundo do Crime; Pilotagem; Psicologia; Subterfúgio; Tecnologia",
    identity: "secreta",
    limitations: "Código de Conduta (Não Matar); Pés no Chão; Paranoia"
  }),

  H("Batwoman", "Katherine Kane", "B", "humano", "cavaleiro-das-trevas", [6, 6, 12, 9, 6, 9],
    { det: 35, def: 24, rd: "0", init: "16", atk: "+12", dmg: "1d8+6" }, {
    concept: "Ex-militar que leva disciplina e táticas de combate às ruas de Gotham, aliada (nem sempre próxima) da Bat-Família.",
    powers: "Artes Marciais G3 (Lutador Acrobata, Guarda Alta, Chutes Acrobáticos, Redirecionar Ataque); Armas Brancas G1 (Ataque Violento, Postura Defensiva); Atirador G2 (Tiro com Ricochete, Munição Especial, Atirador Instintivo)",
    equipment: "P.E.M.; Arpéu; Arma à Distância (Longo alcance); Bombas de Fumaça",
    traits: "Afiliação (Bat-Família); Recursos Financeiros; Apetrechos de Bolso",
    knowledges: "Acrobacia; Mundo Corporativo; Investigação; Medicina; Subterfúgio; Sobrevivência",
    identity: "secreta",
    limitations: "Pés no Chão"
  }),

  H("Besouro Azul", "Jaime Reyes", "B", "humano", "novato", [3, 0, 6, 3, 3, 3],
    { det: 26, def: 21, rd: "0", init: "13", atk: "+6 (+9 com o Escaravelho ativo)", dmg: "1d8+2 (1d8+8 com o Escaravelho ativo)" }, {
    concept: "Adolescente que se fundiu a um escaravelho alienígena; conversa o tempo todo com a armadura e, mesmo nervoso, nunca foge da luta.",
    powers: "O Escaravelho G4 [concede G2 em Superforça, Resistência Aprimorada, Voo, Velocidade Sobre-Humana e Disparo Energético após 3 Ações de sincronização]",
    traits: "Portador (O Escaravelho)",
    knowledges: "Acadêmico (Estudante); Tecnologia",
    identity: "secreta",
    limitations: "Inexperiência; *Mente Simbiótica"
  }),

  H("Caçador de Marte", "J'onn J'onzz", "B", "marciano", "viajante", [12, 23, 15, 12, 17, 15],
    { det: 65, def: 29, rd: "4", init: "22", atk: "+16", dmg: "Físico 1d8+23; Psíquico 1d8+15" }, {
    concept: "Último filho de Marte, elo telepático da equipe e mestre infiltrador; sereno e melancólico, protege seu lar adotivo com determinação.",
    powers: "Metamorfose Corporal G4; Disparo Energético G3; Resistência Aprimorada G4; Voo G4; Intangibilidade G4; Superforça G4; Telepatia G5; Invisibilidade G4; Visão Especial G4 [Sentidos Aprimorados]",
    knowledges: "Investigação; Psicologia",
    identity: "secreta",
    limitations: "Desconexão; Fobia (Fogo); *Culpa do Sobrevivente"
  }),

  H("Canário Negro", "Dinah Lance", "A", "metahumano", "performista", [6, 6, 9, 12, 6, 17],
    { det: 58, def: 30, rd: "5", init: "16", atk: "+16", dmg: "1d8+6 (+17 com Espírito no Ataque Supersônico)" }, {
    concept: "Lutadora de elite com um grito capaz de derrubar prédios; brilha no mano a mano e pilota motos como ninguém.",
    powers: "Artes Marciais G5 (Lutador Acrobata, Artista Marcial, Golpe Preciso, Rasteira Veloz, Fortificação Corporal, Arremesso de Judô); Ataque Supersônico G4",
    traits: "Dupla Dinâmica (Arqueiro Verde); Metalutador",
    knowledges: "Acrobacia; Artes; Estratégia; Liderança; Pilotagem; Subterfúgio",
    identity: "secreta",
    limitations: "Natureza Performática"
  }),

  H("Capitão Átomo", "Nathaniel Adam", "A", "construto", "soldado-da-causa", [15, 21, 9, 21, 20, 15],
    { det: 65, def: 35, rd: "10", init: "25", atk: "+25", dmg: "Físico 1d8+21; Energia 1d8+15" }, {
    concept: "Militar transformado em energia quântica contida num invólucro; disciplinado e contido, sabe o perigo que representa se perder o controle.",
    powers: "Absorção de Energia G5; Autossustento G4; Disparo Energético G5; Invulnerabilidade G5; Resistência Aprimorada G5; Superforça G4; Voo G5",
    traits: "Afiliação (Militar)",
    knowledges: "Estratégia",
    identity: "secreta",
    limitations: "O Dever Chama; Poder Incontrolável; *O Juramento"
  }),

  H("Capitão Marvel", "Billy Batson", "A", "mitico", "avatar-escolhido", [18, 25, 12, 9, 26, 15],
    { det: 71, def: 34, rd: "9", init: "33", atk: "+13", dmg: "Físico 1d8+25; Relâmpago 1d8+19" }, {
    concept: "Um garoto que, com uma palavra mágica, vira o campeão adulto dos deuses — mas continua pensando como criança.",
    powers: "Eletrocinese G4; Invulnerabilidade G4; Resistência Aprimorada G5; Superforça G5; Velocidade Sobre-Humana G5; Voo G5",
    traits: "Forma Alternativa",
    knowledges: "Ocultismo",
    identity: "secreta",
    limitations: "Vontade Superior; Palavra-Chave (SHAZAM)",
    specials: [["Restauração Divina", "Uma vez por Saga, ao dizer a palavra-chave, remove 2 Condições na hora."]]
  }),

  H("Cyborg", "Victor Stone", "A", "construto", "genio", [9, 22, 15, 12, 12, 6],
    { det: 55, def: 28, rd: "3", init: "19", atk: "+16", dmg: "Físico 1d8+22; Canhão (Energia) 1d8+15" }, {
    concept: "Atleta reconstruído com tecnologia avançada; esconde a luta para manter sua humanidade atrás de muita confiança.",
    powers: "Disparo Energético G5; Resistência Aprimorada G3; Exoesqueleto G5 (Sistemas de Força, Armamento Acoplado, Pacote de Sensores, Sistemas de Suporte à Vida); Ataque Supersônico G4",
    traits: "Apetrechos de Bolso; Frase de Efeito (Booyah!)",
    knowledges: "Engenharia; Tecnologia",
    identity: "publica",
    limitations: "*Anulação (P.E.M.); Fisiologia Exótica; Entrando em Parafuso"
  }),

  H("Capuz Vermelho", "Jason Todd", "B", "humano", "anti-heroi", [6, 8, 6, 9, 9, 9],
    { det: 38, def: 22, rd: "3 (5 contra projéteis)", init: "16", atk: "+12 (+15 com pistolas)", dmg: "1d8+10 desarmado; 1d8+3 pistolas" }, {
    concept: "Ex-Robin que voltou dos mortos com métodos bem mais duros; imprudente, encara brigas que dificilmente pode vencer.",
    powers: "Artes Marciais G2 (Pugilista, Golpe Preciso, Rasteira Veloz); Armas Brancas G1 (Ataque Violento, Postura Defensiva); Atirador G3 (Munição Especial, Disparos Múltiplos, Tiro com Ricochete)",
    extra: "Mira Mortífera",
    equipment: "Arma Marcial (Contundente) (Pé de Cabra); Arma à Distância (Duas pistolas — arma favorita); Traje Reforçado com Kevlar",
    traits: "Afiliação (Bat-Família); Apetrechos de Bolso; Atirador Nato; Casca-Grossa; Motorista Fantástico",
    knowledges: "Acrobacia; Investigação; Mundo do Crime; Pilotagem",
    identity: "secreta",
    limitations: "Má Reputação; *Trauma; *Vulnerabilidade (Pé de Cabra)"
  }),

  H("Flash", "Wally West", "S", "velocista", "herdeiro-do-manto", [36, 13, 15, 12, 12, 12],
    { det: 85, def: 30, rd: "0", init: "46", atk: "+17", dmg: "1d12+13 (+36 usando Agilidade no Dano)" }, {
    concept: "O ex-Kid Flash que assumiu o manto; sua ligação com a Força de Aceleração rende usos de velocidade que nenhum outro velocista imagina.",
    powers: "Eletrocinese G3; Força de Aceleração G5; Regeneração G4; Superforça G2",
    traits: "Contato Confiável (Barry Allen, Asa Noturna); Fama; Intelecto Brilhante; Poliglota",
    knowledges: "Acadêmico (Física); Acrobacia; Investigação",
    identity: "secreta",
    limitations: "Elemento (Gelo); Pessoa Importante (os gêmeos West); Peso da Expectativa"
  }),

  H("Grande Barda", "Barda Free", "A", "novo-deus", "enfurecido", [6, 20, 6, 12, 15, 9],
    { det: 54, def: 29, rd: "4", init: "16", atk: "+16", dmg: "1d8+20 (Mega-Bastão)" }, {
    concept: "Ex-comandante das Fúrias de Apokolips; acha os costumes humanos confusos e prefere resolver tudo na pancada.",
    powers: "*Mega-Bastão G3; Resistência Aprimorada G4; Autossustento G1; Superforça G4",
    traits: "Afiliação (Militar); Portador (Mega-Bastão); Fama; Perene; *Aparência Marcante",
    knowledges: "Estratégia",
    identity: "publica",
    limitations: "*Dano Colateral; *Trauma (Apokolips)"
  }),

  H("John Constantine", "John Constantine", "A", "humano", "anti-heroi", [6, 3, 15, 9, 9, 18],
    { det: 57, def: 25, rd: "0", init: "16", atk: "+13", dmg: "Mágico 1d8+18" }, {
    concept: "Mago de rua cínico e trapaceiro; vence o sobrenatural pela astúcia, por truques sujos e por artefatos emprestados.",
    powers: "Artes Ocultas G5 [todos os Rituais]",
    knowledges: "Investigação; Mundo do Crime; Ocultismo; Subterfúgio",
    identity: "publica",
    limitations: "*Vício; Má Reputação"
  }),

  H("Gladiador Dourado", "Michael Jon Carter", "C", "humano", "viajante", [6, 0, 0, 6, 3, 6],
    { det: 24, def: 18, rd: "0", init: "16", atk: "+8", dmg: "1d6+10 (manopla ou soco com o traje ativo)" }, {
    concept: "Atleta do século XXV que voltou no tempo com tecnologia do futuro para virar celebridade — e acabou virando herói.",
    powers: "Exoesqueleto G1 (Sistemas de Força, Armamento Acoplado) [Potência 10 com o traje, disparo da manopla = Disparo Energético G1]; Campo de Força G3 [Cinturão de Campo de Força — artefato]; Voo G1 [Anel de Voo da Legião — artefato]; Esferas Tecnológicas G1 [Skeets]",
    traits: "Afiliação (Liga da Justiça); Portador (Anel de Voo da Legião); Influencer",
    knowledges: "Acadêmico (História do Futuro — século XXV); Mundo Corporativo; Investigação",
    identity: "publica",
    limitations: "Desconexão; *Dependência do Traje",
    specials: [
      ["O Olhar do Forasteiro", "Vantagem em testes de Mente para procurar e perceber; conta como tendo a Habilidade de Investigação."],
      ["De volta à minha cidade natal", "Uma vez por Edição, ao citar como óbvio um fato do século XXV, ganha 1 Ponto de Roteiro."],
      ["Skeets: Varredura Tática", "1 Ação, 1 de Determinação: Vantagem no próximo Teste de Mente para achar pistas, inimigos ocultos ou anomalias tecnológicas."],
      ["Skeets: Modo Ataque", "1 Ação, 2 de Determinação: concede Disparo Energético G1 até o fim da Cena."],
      ["Skeets: Modo Defesa", "Ação Livre, 2 de Determinação: +1 na Defesa até o fim da Cena. Só uma função do Skeets fica ativa por vez."]
    ]
  }),

  H("Homem-Borracha", "Patrick \"Eel\" O'Brian", "A", "metahumano", "performista", [12, 10, 3, 9, 15, 12],
    { det: 57, def: 33, rd: "8 (18 contra Físico)", init: "22", atk: "+13", dmg: "1d8+12" }, {
    concept: "Ex-vigarista com o corpo elástico; nunca ataca de frente se puder fazer piada, e adora se disfarçar de objetos.",
    powers: "Elasticidade G5; Invulnerabilidade G4; Metamorfose Corporal G4; Resistência Aprimorada G4; Superforça G2",
    traits: "Imortal",
    knowledges: "Subterfúgio",
    identity: "publica",
    limitations: "Natureza Performática; Elemento (Eletricidade)"
  }),

  H("Gavião Negro", "Carter Hall", "A", "thanagariano", "soldado-da-causa", [13, 19, 6, 9, 15, 9],
    { det: 54, def: 32, rd: "3", init: "28", atk: "+13 (+17 com a maça)", dmg: "1d8+19" }, {
    concept: "Guerreiro alado que renasce vida após vida; carrega memórias de muitas eras e a maça de Metal Enésimo.",
    powers: "Resistência Aprimorada G3; Visão Especial G3; Voo G4; Armas Brancas G4 (Ritmo Afiado, Arma Emblemática, Investida Súbita, Aparar Golpe, Mestre do Impacto); Superforça G3; Velocidade Sobre-Humana G2",
    equipment: "Arma Marcial (Contundente) (Maça de Metal Enésimo — Arma Emblemática); *Asas de Metal Enésimo",
    traits: "Imortal; Perene",
    knowledges: "Acadêmico (Arqueologia); Investigação; Estratégia",
    identity: "secreta",
    limitations: "O Dever Chama; *Trauma (Vidas Passadas)"
  }),

  H("Mary Marvel", "Mary Bromfield", "A", "mitico", "avatar-escolhido", [18, 25, 12, 9, 21, 15],
    { det: 66, def: 34, rd: "9", init: "33", atk: "+13", dmg: "Físico 1d8+25; Relâmpago 1d8+19" }, {
    concept: "Irmã de Billy Batson que compartilha o poder de Shazam; gentil e protetora, carrega o mesmo dom divino.",
    powers: "Eletrocinese G4; Resistência Aprimorada G5; Voo G5; Invulnerabilidade G4; Superforça G5; Velocidade Sobre-Humana G5",
    traits: "Beleza Rara; Forma Alternativa",
    knowledges: "Acadêmico (Educação); Ocultismo",
    identity: "secreta",
    limitations: "Vontade Superior; Palavra-Chave (SHAZAM!)",
    specials: [["Restauração Divina", "Uma vez por Saga, ao dizer a palavra-chave, remove 2 Condições na hora."]]
  }),

  H("Metamorfo", "Rex Mason", "B", "metahumano", "anti-heroi", [6, 9, 6, 3, 9, 3],
    { det: 35, def: 21, rd: "0", init: "16", atk: "+6", dmg: "1d8+9" }, {
    concept: "Aventureiro transformado por um artefato antigo; vira qualquer elemento químico do corpo humano — gás, ácido, borracha…",
    powers: "Elasticidade G3; Metamorfose Corporal G4; Toxinas G3",
    knowledges: "Acadêmico (Química)",
    identity: "publica",
    limitations: "Má Reputação; *Instabilidade Molecular"
  }),

  H("Mulher-Maravilha", "Diana Prince", "S", "amazona", "emissario-da-paz", [15, 25, 9, 15, 20, 12],
    { det: 100, def: 44, rd: "9", init: "25", atk: "+20", dmg: "Desarmado 1d12+25; Espada 1d12+26" }, {
    concept: "Princesa amazona e embaixadora da paz; guerreira incomparável que prefere a verdade e a compaixão à força.",
    powers: "Armas Brancas G5 (Ataque Preciso, Arma Emblemática, Aparar Golpe, Mestre do Impacto, Destruir Defesa, Mestre das Armas); Artes Marciais G4 (Lutador Acrobata, Guarda Alta, Punhos de Aço, Arremesso de Judô, Fortificação Corporal); Resistência Aprimorada G5; Superforça G5; Voo G4; Braceletes da Submissão G1; Laço da Verdade G1",
    traits: "Beleza Rara; Portador (Laço da Verdade); Fama; Imortal; Perene",
    knowledges: "Acadêmico (Mitologia); Acadêmico (História Antiga); Ocultismo; Estratégia",
    identity: "publica",
    limitations: "Código do Diplomata; Pessoa Importante (Lizzie)"
  }),

  H("Lanterna Verde (Alan Scott)", "Alan Scott", "A", "humano", "campeao-do-amanha", [6, 6, 6, 9, 9, 18],
    { det: 57, def: 25, rd: "0", init: "16", atk: "+13", dmg: "1d8+18" }, {
    concept: "Veterano da Era de Ouro com um anel místico; curioso e metódico, estuda o inimigo antes de agir e cria construtos precisos.",
    powers: "Anel do Coração Estelar G5",
    traits: "Afiliação (Sociedade da Justiça da América); Bilionário; Perene; Portador (Anel do Coração Estelar)",
    knowledges: "Engenharia",
    identity: "secreta",
    limitations: "Bateria; Código de Conduta; Pessoa Importante (Johnny Ladd); *Vulnerabilidade (Madeira)"
  }),

  H("Lanterna Verde (Guy Gardner)", "Guy Gardner", "A", "humano", "enfurecido", [9, 6, 6, 12, 15, 15],
    { det: 85, def: 25, rd: "0", init: "19", atk: "+16", dmg: "1d8+15 (construtos)" }, {
    concept: "O Lanterna mais esquentado da Tropa: briguento, convencido e sempre pronto para resolver no soco — com ou sem anel.",
    powers: "Anel do Lanterna Verde G5",
    traits: "Fama; Portador (Anel do Lanterna Verde)",
    knowledges: "Investigação; Mundo do Crime",
    identity: "publica",
    limitations: "Bateria; Efeito Colateral; *O Juramento; Cor (Amarelo)"
  }),

  H("Lanterna Verde (Hal Jordan)", "Hal Jordan", "A", "humano", "soldado-da-causa", [9, 9, 6, 12, 9, 30],
    { det: 69, def: 25, rd: "0", init: "19", atk: "+16", dmg: "1d8+30" }, {
    concept: "Piloto de testes que não conhece o medo; a força de vontade dele é lendária até entre os Lanternas.",
    powers: "Anel do Lanterna Verde G5",
    traits: "Afiliação (Tropa dos Lanternas Verdes); Portador (Anel do Lanterna Verde); Mentor (Kilowog); Moral de Aço",
    knowledges: "Engenharia; Estratégia; Liderança; Pilotagem",
    identity: "secreta",
    limitations: "Bateria; O Dever Chama; *O Juramento; Cor (Amarelo)"
  }),

  H("Lanterna Verde (John Stewart)", "John Stewart", "A", "humano", "soldado-da-causa", [9, 9, 12, 15, 12, 15],
    { det: 80, def: 25, rd: "0", init: "19", atk: "+19", dmg: "1d8+15 (construtos)" }, {
    concept: "Ex-fuzileiro e arquiteto; disciplinado e estratégico, cria construtos sólidos como estruturas de engenharia.",
    powers: "Anel do Lanterna Verde G5 [voo, idioma universal, banco de dados, descarga energética, construtos]",
    traits: "Afiliação (Militar); Fama",
    knowledges: "Acadêmico (Arquitetura); Engenharia; Estratégia",
    identity: "publica",
    limitations: "O Dever Chama; Bateria; Cor (Amarelo); *O Juramento"
  }),

  H("Moça-Gavião", "Kendra Saunders", "A", "thanagariano", "avatar-escolhido", [15, 13, 9, 12, 15, 12],
    { det: 57, def: 32, rd: "3", init: "30", atk: "+16 (+20 com a maça)", dmg: "1d8+15" }, {
    concept: "Guerreira reencarnada ligada ao Gavião Negro por muitas vidas; feroz em combate e assombrada pelas memórias passadas.",
    powers: "Resistência Aprimorada G3; Visão Especial G3 [visão noturna]; Voo G4; Armas Brancas G4 (Arma Emblemática, Ataque Preciso, Aparar Golpe, Ataque Violento, Golpe Debilitante); Superforça G2; Velocidade Sobre-Humana G3",
    equipment: "Arma Marcial (Contundente) (Maça de Metal Enésimo — Arma Emblemática); *Asas de Metal Enésimo",
    traits: "Imortal; Perene; Poliglota",
    knowledges: "Acadêmico (Arqueologia); Acrobacia; Estratégia; Investigação; Pilotagem",
    identity: "secreta",
    limitations: "Vontade Superior; *Trauma (Vidas Passadas)"
  }),

  H("Onda Aérea", "Harold Jordan Levey", "C", "humano", "novato", [3, 0, 6, 6, 3, 3],
    { det: 21, def: 18, rd: "0", init: "18", atk: "+8", dmg: "1d6+4" }, {
    concept: "Jovem ingênuo que herdou um capacete capaz de transformá-lo em energia e viajar pelas ondas de rádio.",
    powers: "Intangibilidade G1 [Capacete do Onda Aérea]; Aerocinese G1 [Capacete do Onda Aérea — manipulação elemental]; Velocidade Sobre-Humana G4 [Capacete do Onda Aérea]; Voo G3 [Capacete do Onda Aérea]",
    equipment: "*Capacete do Onda Aérea",
    traits: "Portador (Capacete do Onda Aérea)",
    knowledges: "Tecnologia",
    identity: "secreta",
    limitations: "*Anulação; *Fraqueza (Ingenuidade); Inexperiência"
  }),

  H("Poderosa", "Karen Starr", "A", "kryptoniano", "enfurecido", [12, 20, 9, 9, 23, 9],
    { det: 64, def: 34, rd: "13", init: "27", atk: "+13", dmg: "Físico 1d8+20; Visão de Calor 1d8+14" }, {
    concept: "Kryptoniana de outra Terra e dona de uma empresa de tecnologia; direta, explosiva e cansada de ser subestimada.",
    powers: "Autossustento G2; Disparo Energético G4 [visão de calor]; Invulnerabilidade G4; Resistência Aprimorada G5; Audição Especial G4; Visão Especial G4 [visão de raio X]; Supersopro G3; Superforça G5; Velocidade Sobre-Humana G4; Voo G5",
    traits: "Bilionário",
    knowledges: "Mundo Corporativo; Tecnologia",
    identity: "secreta",
    limitations: "Efeito Colateral; *Vulnerabilidade (Kryptonita da Terra-2)"
  }),

  H("Questão", "Renee Montoya", "C", "humano", "detetive", [9, 6, 9, 6, 6, 6],
    { det: 27, def: 18, rd: "0", init: "19", atk: "+8", dmg: "1d6+6" }, {
    concept: "Ex-policial de Gotham por trás de uma máscara sem rosto; teimosa, desconfiada e incapaz de largar um caso.",
    powers: "Artes Marciais G2 (Jab-Direto, Pugilista, Rasteira Veloz); Atirador G1 (Munição Especial, Tiro com Ricochete)",
    equipment: "Bombas de Fumaça; Arma à Distância (Arma de fogo)",
    knowledges: "Espionagem; Investigação; Mundo do Crime; Subterfúgio",
    identity: "secreta",
    limitations: "Caso Arquivado; Paranoia"
  }),

  H("Raio Negro", "Jefferson Pierce", "A", "metahumano", "revolucionario", [9, 9, 9, 12, 9, 14],
    { det: 55, def: 27, rd: "2", init: "19", atk: "+16", dmg: "Físico 1d8+9; Elétrico 1d8+18" }, {
    concept: "Professor e ex-atleta que controla a eletricidade; age pela razão e pela experiência e costuma ser o mentor do grupo.",
    powers: "Artes Marciais G2 (Artista Marcial, Fortificação Corporal, Golpe Preciso); Campo de Força G3; Eletrocinese G4; Voo G3 [via eletromagnetismo]",
    extra: "Lutador Acrobata",
    traits: "Contato Confiável (Superman); Fama",
    knowledges: "Acadêmico (Educação); Liderança; Psicologia",
    identity: "secreta",
    limitations: "Manifesto; Pessoa Importante (família e alunos)"
  }),

  H("Robin", "Damian Wayne", "C", "humano", "anti-heroi", [9, 6, 6, 9, 6, 3],
    { det: 25, def: 19, rd: "1", init: "19", atk: "+11", dmg: "1d6+7 (katana)" }, {
    concept: "Filho de Batman criado pela Liga dos Assassinos; arrogante e letal, aprende aos poucos a confiar nos companheiros.",
    powers: "Artes Marciais G2 (Artista Marcial, Lutador Acrobata, Rasteira Veloz); Armas Brancas G3 (Ataque Violento, Investida Súbita, Saque Rápido, Ataque em Arco)",
    equipment: "Arma Marcial (Cortante) (Katana); Traje Reforçado com Kevlar",
    traits: "Pet (Titus, o Bat-Cão); Sidekick",
    knowledges: "Estratégia; Mundo do Crime; Tecnologia; Subterfúgio; Sobrevivência",
    identity: "secreta",
    limitations: "Má Reputação; Código de Conduta (Não matar); Paranoia"
  }),

  H("Sonhadora", "Nia Nal", "C", "metahumano", "avatar-escolhido", [6, 0, 6, 6, 3, 9],
    { det: 27, def: 18, rd: "0", init: "16", atk: "+8", dmg: "1d6+9" }, {
    concept: "Jornalista naltoriana que vê o futuro em sonhos; entra nos sonhos alheios para colher pistas, consolar ou enfrentar medos.",
    powers: "Disparo Energético G2; Oniromancia G3",
    traits: "Fama",
    knowledges: "Acadêmico (Jornalismo)",
    identity: "secreta",
    limitations: "Vontade Superior; Poder Incontrolável"
  }),

  H("Tornado Vermelho", "—", "B", "construto", "soldado-da-causa", [12, 9, 12, 9, 12, 9],
    { det: 45, def: 25, rd: "4", init: "22", atk: "+12", dmg: "1d8+14 (vento)" }, {
    concept: "Androide que controla os ventos e busca entender o que é ser humano; analítico, faz perguntas profundas sobre sentimentos e heroísmo.",
    powers: "Aerocinese G4; Resistência Aprimorada G3; Visão Especial G4 [visão térmica]; Audição Especial G4 [percepção de frequência]; Voo G4",
    knowledges: "Acadêmico (Meteorologia); Estratégia; Tecnologia",
    identity: "publica",
    limitations: "*Anulação (Hack); O Dever Chama"
  }),

  H("Monstro do Pântano", "Levi Kamei", "S", "mitico", "avatar-escolhido", [6, 25, 12, 9, 26, 18],
    { det: 120, def: 35, rd: "10", init: "16 (21 perto de vida animal)", atk: "+14", dmg: "1d12+25" }, {
    concept: "Avatar do Verde; não combate o crime, mas zela pelo equilíbrio da vida — e transforma o próprio ambiente em arma.",
    powers: "Empatia Animal G5; Resistência Aprimorada G5; Forma Gigante G4; Regeneração G5; Superforça G5; O Verde G5",
    traits: "Imortal; Perene",
    knowledges: "Acadêmico (Botânica); Sobrevivência",
    identity: "secreta",
    limitations: "Vontade Superior; Elemento (Fogo)"
  }),

  H("Stargirl", "Courtney Whitmore", "C", "humano", "novato", [6, 6, 3, 6, 9, 6],
    { det: 30, def: 22, rd: "0", init: "16", atk: "+8", dmg: "1d6+6 (Espírito, Cajado Cósmico)" }, {
    concept: "Líder de torcida otimista que herdou o Cajado Cósmico; vê o melhor em todos, mas luta como uma leoa.",
    powers: "Cajado Cósmico G3; Artes Marciais G1 (Lutador Acrobata, Golpe Preciso)",
    traits: "Afiliação (JSA); Portador (Cajado Cósmico); Mentor (F.A.I.X.A.)",
    knowledges: "Acrobacia",
    identity: "secreta",
    limitations: "Inexperiência"
  }),

  H("Senhor Incrível", "Michael Holt", "A", "humano", "genio", [9, 3, 18, 12, 6, 9],
    { det: 45, def: 25, rd: "0", init: "19", atk: "+16", dmg: "1d8+21 (Esferas-T)" }, {
    concept: "Um dos homens mais inteligentes do mundo; resolve problemas com ciência, esferas-T e uma boa dose de autoconfiança.",
    powers: "Esferas Tecnológicas G5; Invisibilidade G4 [tecnológica]",
    traits: "Base de Operações (Incrívelcorp); Bilionário; Intelecto Brilhante",
    knowledges: "Acadêmico (Matemática/Física); Engenharia; Estratégia; Medicina; Subterfúgio; Tecnologia",
    identity: "secreta",
    limitations: "Código de Conduta (Jogo Limpo); Entrando em Parafuso; Paranoia",
    specials: [
      ["Invisível às Máquinas", "Não é detectado por sensores eletrônicos nem por sistemas automatizados."],
      ["Jogo Limpo", "Uma vez por Rodada, quando a Habilidade de um Vilão impõe Desvantagem ou penalidade de Atributo a um aliado Próximo, anula esse efeito naquela rolagem."],
      ["Física Perfeita", "Pode usar Mente no lugar de qualquer outro Atributo ao calcular um golpe ou uma esquiva."]
    ]
  }),

  H("Super Choque", "Virgil Hawkins", "B", "metahumano", "novato", [9, 3, 9, 12, 6, 12],
    { det: 38, def: 21, rd: "0", init: "19", atk: "+15", dmg: "1d8+16 (elétrico)" }, {
    concept: "Adolescente nerd que ganhou poderes eletromagnéticos; fala sem parar e transforma a ciência da escola em truques de combate.",
    powers: "Eletrocinese G4; Voo G3; Campo de Força G3; Magnetismo G3",
    traits: "Fama",
    identity: "secreta",
    limitations: "*Entrando em Parafuso; Elemento (Água)"
  }),

  H("Supergirl", "Kara Zor-El", "A", "kryptoniano", "enfurecido", [15, 20, 6, 9, 18, 9],
    { det: 60, def: 34, rd: "13", init: "30", atk: "+13", dmg: "Físico 1d8+20; Energia 1d8+13" }, {
    concept: "Prima de Superman, chegou à Terra já adolescente; temperamento explosivo e a sensação constante de não pertencer.",
    powers: "Disparo Energético G4 [visão de calor]; Resistência Aprimorada G5; Audição Especial G4; Visão Especial G4 [visão de raio X]; Voo G5; Invulnerabilidade G4; Autossustento G2; Superforça G5; Velocidade Sobre-Humana G4",
    traits: "Fama; Pet (Krypto, o Supercão); Poliglota (todos os idiomas humanos e kryptoniano)",
    knowledges: "Acadêmico (Ciência Kryptoniana)",
    identity: "secreta",
    limitations: "Efeito Colateral; *Vulnerabilidade (Kryptonita); Fonte de Energia (Sol amarelo); *Peso da Expectativa"
  }),

  H("Superman", "Clark Kent", "S", "kryptoniano", "campeao-do-amanha", [25, 30, 15, 12, 20, 15],
    { det: 100, def: 40, rd: "15", init: "40", atk: "+17", dmg: "Físico 1d12+30; Visão de Calor 1d12+21" }, {
    concept: "O último filho de Krypton, criado no Kansas; carrega o mundo nos ombros sem perder o otimismo nem a fé nas pessoas.",
    powers: "Disparo Energético G5 [visão de calor]; Resistência Aprimorada G5; Autossustento G2; Audição Especial G5; Visão Especial G5 [visão de raio X]; Voo G5; Invulnerabilidade G5; Superforça G5; Velocidade Sobre-Humana G5",
    traits: "Base de Operações (Fortaleza da Solidão); Fama; Pet (Krypto, o Supercão)",
    knowledges: "Acadêmico (Jornalismo); Acadêmico (Ciência Kryptoniana)",
    identity: "secreta",
    limitations: "Código de Conduta (Dar o Exemplo); Pessoa Importante (Lois Lane); *Culpa do Sobrevivente; *Vulnerabilidade (Kryptonita); Fonte de Energia (Sol amarelo)"
  }),

  H("Vixen", "Mari McCabe", "B", "humano", "avatar-escolhido", [12, 6, 9, 9, 9, 12],
    { det: 45, def: 25, rd: "4", init: "22", atk: "+12", dmg: "1d8 + Potência/Agilidade (varia com o animal)" }, {
    concept: "Modelo e ativista que, pelo Totem Tantu, canaliza as habilidades de qualquer animal — a força de um leão, a velocidade de um guepardo.",
    powers: "Totem Tantu G4 [Empatia Animal, Mimetismo Animal, Resistência Aprimorada e Sentidos Aprimorados G4]",
    traits: "Beleza Rara; Fama; Portador (Totem Tantu)",
    knowledges: "Ciências Biológicas; Artes; Estratégia",
    identity: "publica",
    limitations: "Vontade Superior; Pessoa Importante (família em Zambesi)"
  }),

  H("Zatanna", "Zatanna Zatara", "A", "homo-magi", "performista", [9, 3, 12, 9, 9, 15],
    { det: 60, def: 25, rd: "0", init: "19", atk: "+13", dmg: "1d8+15 (mágico)" }, {
    concept: "Ilusionista de palco e feiticeira de verdade; lança magias falando ao contrário e resolve qualquer situação com criatividade.",
    powers: "Ilusionismo G4; Feitiçaria G5; Teletransporte G4",
    traits: "Base de Operações (Mansão Shadowcrest); Fama; Magia Falada",
    knowledges: "Artes; Ocultismo; Psicologia",
    identity: "publica",
    limitations: "Natureza Performática"
  })
];
