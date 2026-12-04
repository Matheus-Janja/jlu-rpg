import { power, A } from "./helpers.mjs";

// Magia: tradições. Todas as Habilidades de um Grau custam o mesmo (G1 1, G2 2, G3 4, G4 6, G5 8 de Determinação).
// O Preço da Magia: o Editor ganha +1 Ponto de Edição por herói com tradição mágica no início da Edição.
// Homo Magi: uma tradição escolhida custa 1 PAX a menos por Grau.
const C = { 1: 1, 2: 2, 3: 4, 4: 6, 5: 8 };
const MAGIC_NOTE = "Tradição mágica: no início de cada Edição o Editor recebe +1 Ponto de Edição por herói com ao menos uma tradição mágica (o Preço da Magia). Homo Magi paga 1 PAX a menos por Grau em uma tradição escolhida na criação.";

export default [
  power("feiticaria", "Feitiçaria", "magia", 6, {
    desc: "Tradição direta: a mana bruta é canalizada pelo Espírito para efeitos imediatos. Espírito é o Atributo de todos os ataques, testes e barreiras. Você tem acesso a todos os efeitos do seu Grau e dos inferiores; todos os efeitos de um Grau custam o mesmo (G1: 1, G2: 2, G3: 4, G4: 6, G5: 8 de Determinação).\n\n" + MAGIC_NOTE,
    magic: true,
    grades: {
      1: [
        A("Truques Baratos", "livre", C[1], "Pequenos efeitos mágicos reais: fazer surgir objetos, mudar cores, pequena chama, sons sem fonte."),
        A("Foco de Luz/Sombra", 1, C[1], "Esfera de luz ou escuridão (raio Próximo) em ponto visível até a Cena acabar; só Sentidos Aprimorados atravessam a escuridão."),
        A("Barreira Mística", "1 ou reação", C[1], "Você, aliado ou grupo de civis Próximos: +Grau+3 na Defesa e na RD até o início do seu próximo Turno ou até absorver Espírito×3 de Dano.", { dodgeBonus: "@g+3", rdVs: "@g+3" }),
        A("Raio Místico", 1, C[1], "Ataque à Distância (Próximo) com Espírito, Dano Mágico.", { attack: { range: "proximo", type: "magico", attr: "espirito", atkAttr: "espirito" } }),
        A("Tranca Mística", 1, C[1], "Tranca ou destranca magicamente portas e mecanismos; quem não tem magia não abre por meios comuns.")
      ],
      2: [
        A("Manto do Desaparecimento", 1, C[2], "Você ou alvo tocado fica Invisível até o fim da Cena, até atacar ou sofrer Dano."),
        A("Luz Restauradora", 1, C[2], "Aliado Próximo recupera Dado de Dano + Espírito de Determinação; pode remover um Status negativo.", { heal: "1d@dd+@attr.espirito", target: "ally" }),
        A("Marionetismo Místico", 1, C[2], "Anima um objeto Próximo pela Cena: ataques à distância com Espírito (Dano Físico) ou uma tarefa contínua (prender como Amarras, bloquear, carregar).", { attack: { range: "proximo", type: "fisico", attr: "espirito", atkAttr: "espirito" } }),
        A("Amarras Místicas", 1, C[2], "Teste Oposto de Espírito contra Agilidade de alvo Próximo: Imobilizado (Libertar-se: 2 Ações, Teste de Espírito contra a Tensão).", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"] } }),
        A("Terceiro Olho", 1, C[2], "Pela Cena, vê o invisível, intangível, astral e extradimensional.")
      ],
      3: [
        A("Anular Magia", "reacao", C[3], "Quando alguém Próximo usa efeito mágico: Teste Oposto de Espírito; se vencer, o efeito é anulado e a Determinação gasta é perdida.", { test: { attr: "espirito", vs: "espirito" } }),
        A("Explosão Elemental", 1, C[3], "Fogo, gelo ou eletricidade em raio Próximo de um ponto até Distante: Teste Oposto de Resistência contra seu Espírito; falha sofre Dado de Dano + Grau, sucesso metade.", { test: { attr: "espirito", vs: "resistencia", damage: "1d@dd+@g", half: true, area: true } }),
        A("Glamour", 1, C[3], "Teste Oposto de Espírito: alvo Próximo sente uma emoção escolhida pela Cena (confiança, desconfiança, tranquilidade, anseio ou inquietação).", { test: { attr: "espirito", vs: "espirito" } }),
        A("Levitação Mística", 1, C[3], "Você ou alvo voluntário recebe Voo Grau 3 pela Cena.", { grant: { power: "voo", grade: 3 }, dur: "scene" }),
        A("Comunhão Espiritual", 3, C[3], "Uma vez por Cena, faz uma pergunta ao espírito de um falecido (ele não mente, mas pode ser enigmático).")
      ],
      4: [
        A("Compulsão", 1, C[4], "Teste Oposto de Espírito: alvo Próximo obedece ordens verbais pela Cena (Libertar-se a cada Turno). Violação grave do Código do Mago se injustificado.", { test: { attr: "espirito", vs: "espirito" } }),
        A("Medo Manifesto", 1, C[4], "Até Espírito alvos Próximos fazem Teste Oposto de Espírito ou ficam Assustados pela Cena.", { test: { attr: "espirito", vs: "espirito", status: ["assustado"], area: true } }),
        A("Invocar Construto Mágico", 2, C[4], "Construto mágico (Ameaça Tier C) luta ao seu lado pela Cena, na sua Iniciativa."),
        A("Transfiguração", 1, C[4], "Teste Oposto de Espírito: alvo vira um animal inofensivo pela Cena, sem Poderes, Técnicas ou equipamentos (Libertar-se possível).", { test: { attr: "espirito", vs: "espirito" } }),
        A("Portal de Viagem", 2, C[4], "Portal para qualquer Local do planeta já visitado, aberto 1 Rodada por Grau (ou mais, com concentração de 1 Ação por Rodada).")
      ],
      5: [
        A("Círculo de Aprisionamento", 2, C[5], "Teste Oposto de Espírito: alvo Próximo selado em dimensão de bolso indefinidamente, até você desfazer, alguém romper por fora ou você ficar inconsciente.", { test: { attr: "espirito", vs: "espirito" } }),
        A("Magia do Caos", "reacao", C[5], "Quando o Dado de Crise é rolado, o Editor rola de novo e você escolhe qual resultado vale.", { crisisReroll: true }),
        A("Véu da Memória", 3, C[5], "Apaga, modifica ou implanta até uma Cena de memórias em alvo Imobilizado, inconsciente ou voluntário."),
        A("Desintegração Molecular", 3, C[5], "Desintegra um objeto inanimado até o tamanho de um veículo, ignorando RD; não afeta seres vivos."),
        A("Suspensão Temporal", 1, C[5], "Uma vez por Edição, congela o tempo do Local por uma Rodada; você se move e observa, mas não causa Dano."),
        A("Visão da Verdade", 1, C[5], "Pela Cena enxerga através de ilusões, transformações, invisibilidade e disfarces; uma pergunta de sim/não que o Editor responde com sinceridade.")
      ]
    }
  }),

  power("artes-ocultas", "Artes Ocultas", "magia", 6, {
    desc: "Tradição preparatória: conhecimento aplicado por Rituais. Pré-requisito: Conhecimento Ocultismo.\n\nRituais exigem pré-requisito de conhecimento (Análise Arcana bem-sucedida na Cena ou conhecimento prévio) e componentes (consumidos mesmo em falha). O Ritual faz efeito no fim da Cena e o praticante deve ficar fora do combate direto. Ao concluir um Ritual o Editor pode gastar um Ponto de Edição para uma complicação ligada a ele.\n\nA cada Grau adquirido você aprende dois Rituais daquele Grau ou inferior (outros podem ser aprendidos em jogo) e recebe o Efeito Instantâneo do Grau.\n\n" + MAGIC_NOTE,
    magic: true,
    prereq: { knowledge: "ocultismo" },
    rituals: true,
    grades: {
      1: [
        A("Análise Arcana", 1, 1, "Efeito Instantâneo. Teste de Mente contra a Tensão (Rotineira a Difícil): descobre tradição, Grau e finalidade de um efeito mágico, ou natureza, tipo e uma vulnerabilidade de uma entidade. Vale até o fim da Edição e cumpre o pré-requisito de Rituais.", { test: { attr: "mente" }, instant: true }),
        A("Proteção da Passagem", "ritual", null, "Ritual G1 (sal, giz ou pregos de ferro). Uma passagem barra uma categoria de entidade conhecida: ela só atravessa com Teste Oposto de Espírito contra sua Mente. Dura até o nascer do sol.", { ritual: true, ward: { attr: "espirito", vs: "mente", ask: "Categoria de entidade barrada", action: "Atravessar a passagem", win: "A entidade atravessa a proteção.", lose: "A entidade não consegue atravessar.", text: "Passagem protegida até o nascer do sol ou até ser danificada fisicamente." } }),
        A("Círculo de Vidência", "ritual", null, "Ritual G1 (água parada ou espelho, giz, vela). Teste Rotineiro de Mente: observa um Local já visitado como com Terceiro Olho, por 1 minuto +1 a cada 3 pontos acima da Tensão.", { ritual: true, test: { attr: "mente", tension: "rotineira" } }),
        A("Contrato de Vínculo", "ritual", null, "Ritual G1 (gota de sangue de cada um, promessa). Quem romper o acordo conscientemente marca 2 Condições e perde o Poder de maior Grau até a próxima Edição.", { ritual: true })
      ],
      2: [
        A("Explorar Fraqueza", 1, 2, "Efeito Instantâneo. Após Análise Arcana do alvo nesta Cena, ataque usando Mente no lugar de qualquer Atributo de combate, ignorando RD.", { attack: { range: "proximo", type: "magico", attr: "mente", atkAttr: "mente", ignoreRD: "all" }, instant: true }),
        A("Círculo de Proteção", "ritual", null, "Ritual G2 (giz, sal, símbolos). Área Próxima: entidades compelidas sobrenaturalmente que entrem sofrem 2 de Dano Mágico por Rodada.", { ritual: true }),
        A("Afinidade Mística", 1, 2, "Entidade identificada o trata como praticante reconhecido pela Cena e não ataca primeiro sem provocação.", { ritual: true }),
        A("Purificação Ritualística", "ritual", null, "Ritual G2 (água corrente, incenso, ervas). Teste Oposto de Mente contra o Espírito do conjurador original: remove Maldição, Encantamento ou compulsão de alvo voluntário.", { ritual: true, test: { attr: "mente", vs: "espirito" } }),
        A("Ritual do Nome Verdadeiro", "ritual", null, "Ritual G2 (documentos e evidências). Teste de Mente: descobre o nome verdadeiro de uma entidade, dando Vantagem em todos os Testes contra ela e permitindo invocá-la ou bani-la.", { ritual: true, test: { attr: "mente" } })
      ],
      3: [
        A("Ler o Padrão", 1, 4, "Efeito Instantâneo. Teste de Mente sobre praticante já observado: revela tradição, Grau aproximado e uma vulnerabilidade.", { test: { attr: "mente" }, instant: true }),
        A("Invocação Maior", "ritual", null, "Ritual G3. Invoca uma entidade nomeada de Tier C ou menor para responder até três perguntas (não mente, mas pode omitir).", { ritual: true }),
        A("Profecia", "ritual", null, "Ritual G3 (um sacrifício real). Uma pergunta sobre o futuro próximo, respondida com sinceridade, talvez de forma simbólica.", { ritual: true }),
        A("Rogar Praga", "ritual", null, "Ritual G3 (objeto, nome, sangue ou cabelo do alvo). Teste Oposto de Mente contra Espírito: o alvo ganha uma Limitação até ser purificado por praticante G3+.", { ritual: true, test: { attr: "mente", vs: "espirito" } })
      ],
      4: [
        A("Conhecimento Oculto", "livre", 6, "Efeito Instantâneo. Uma vez por Cena, declara já conhecer uma entidade ou Ritual: obtém o resultado de uma Análise Arcana sem teste.", { instant: true }),
        A("Banimento", "ritual", null, "Ritual G4 (nome verdadeiro, círculo de aprisionamento, local significativo). Teste Oposto de Mente contra Espírito: bane a entidade por anos iguais à Mente dela; falha a liberta.", { ritual: true, test: { attr: "mente", vs: "espirito" } }),
        A("Contra-Ritual", "ritual", null, "Ritual G4. Após Análise Arcana, Teste Oposto de Mente contra Espírito do conjurador: desfaz o Ritual e o conjurador marca 3 Condições (na falha, você sofre o contragolpe).", { ritual: true, test: { attr: "mente", vs: "espirito" } }),
        A("Âncora Espiritual", "ritual", null, "Ritual G4. Vincula um espírito cooperativo a um Local ou objeto para comunicação contínua.", { ritual: true })
      ],
      5: [
        A("Desatar o Nó", 2, 8, "Efeito Instantâneo. Teste Oposto de Mente contra Espírito do conjurador (ou Tensão): encerra permanentemente um efeito mágico observado, inclusive Artefatos e feitiços sustentados (não poderes intrínsecos).", { test: { attr: "mente", vs: "espirito" }, instant: true }),
        A("Portal Dimensional", "ritual", null, "Ritual G5 (várias Cenas). Passagem estável para outra dimensão, aberta até ser destruída ou fechada por Ritual.", { ritual: true }),
        A("Inscrição da Realidade", "ritual", null, "Ritual G5 (várias Cenas). Inscreve permanentemente um efeito mágico de até Grau 4, já usado em jogo, em Local ou objeto.", { ritual: true }),
        A("O Grande Rito", "ritual", null, "Ritual G5 sem forma fixa: efeito, Tensão e componentes combinados com o Editor; leva várias Edições.", { ritual: true })
      ]
    }
  }),

  power("pacto-das-trevas", "Pacto das Trevas", "magia", 6, {
    desc: "Tradição de troca: poder emprestado de entidades antigas. Todos os efeitos de um Grau custam o mesmo (G1: 1, G2: 2, G3: 4, G4: 6, G5: 8 de Determinação) e você acessa todos os efeitos do seu Grau e inferiores.\n\nExigências do Patrono: no início de cada Edição o Editor passa em particular uma Exigência; se não for cumprida até o fim da Edição, você perde todas as Habilidades do Pacto durante a Edição seguinte.\n\n" + MAGIC_NOTE,
    magic: true,
    patron: true,
    grades: {
      1: [
        A("Raio Trevoso", 1, C[1], "Ataque à Distância (Próximo) com Espírito, Dano Mágico; ignora bônus de Defesa e RD de barreiras mágicas.", { attack: { range: "proximo", type: "magico", attr: "espirito", atkAttr: "espirito", ignoreRD: "magicBarrier" } }),
        A("Proteção Infernal", "1 ou reação", C[1], "Contra ataques místicos ou sagrados: +Grau+4 na Defesa e RD; contra mundanos: +Grau na Defesa. Até o início do seu próximo Turno ou absorver Espírito×3.", { dodgeBonus: "@g" }),
        A("Língua do Abismo", "livre", C[1], "Pela Cena, fala e lê a língua de demônios e seres de pacto (e eles sabem disso).")
      ],
      2: [
        A("Sussurros Sombrios", 1, C[2], "Teste Oposto de Espírito: alvo não sobrenatural Próximo obedece um comando não letal por 1 Rodada por Grau.", { test: { attr: "espirito", vs: "espirito" } }),
        A("Correntes Infernais", 1, C[2], "Teste Oposto de Espírito contra Agilidade: Imobilizado e sofre 2 de Dano Mágico no início de cada Turno dele (Libertar-se possível).", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"] } }),
        A("Passo das Trevas", 1, C[2], "Desaparece numa sombra e surge em outra em alcance Próximo.")
      ],
      3: [
        A("Marca Infernal", 1, C[3], "Até o fim da Edição, demônios rastreiam o alvo a qualquer distância e ele tem Desvantagem para se ocultar de detecção sobrenatural."),
        A("Dreno de Alma", 1, C[3], "Teste Oposto de Espírito contra Resistência: o alvo perde Grau×2 de Determinação e você ganha o mesmo.", { test: { attr: "espirito", vs: "resistencia", damage: "2*@g", drain: true } }),
        A("Invocar Diabrete", 2, C[3], "Diabrete (Ameaça Tier C) serve pela Cena, seguindo ordens ao pé da letra.")
      ],
      4: [
        A("Invocação Superior", 2, C[4], "Entidade infernal Tier B serve pela Cena, com ressentimento e obediência literal."),
        A("Fogo Infernal", 1, C[4], "Coluna em ponto até Distante, raio Próximo: Teste Oposto de Resistência contra Espírito; falha sofre Dado de Dano + Grau (Mágico), sucesso metade. Remove barreiras mágicas dos alvos.", { test: { attr: "espirito", vs: "resistencia", damage: "1d@dd+@g", half: true, area: true } }),
        A("Dádiva Infernal", 2, C[4], "Um mortal recebe qualquer Poder de Grau 3 pela Cena; depois ganha uma Limitação.")
      ],
      5: [
        A("Avatar do Pacto", 2, C[5], "Uma vez por Edição, pela Cena: efeitos do Pacto contam como um Grau acima, +5 em Espírito nos testes do Pacto e RD 3 contra Dano não mágico. Depois, uma segunda Exigência nesta Edição.", { mods: { "rd.nonmagic": "3" }, dur: "scene" }),
        A("Corrupção", 3, C[5], "Uma vez por Edição, Teste Oposto de Espírito: o alvo mortal ganha Pacto das Trevas G1 com o seu patrono.", { test: { attr: "espirito", vs: "espirito" } }),
        A("Domínio das Trevas", 2, C[5], "Entidades infernais abaixo de Tier A no Local fazem Teste Oposto de Espírito ou obedecem pela Cena.", { test: { attr: "espirito", vs: "espirito", area: true } })
      ]
    }
  })
];
