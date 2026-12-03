import { power, A } from "./helpers.mjs";

// Tecnologias: equipamentos poderosos comprados com PAX. Muitos funcionam por "Melhorias" escolhidas (options).
const GC = { 1: 1, 2: 2, 3: 4, 4: 6, 5: 8 };

export default [
  power("aliado-robotico", "Aliado Robótico", "tecnologia", 4, {
    desc: "Companheiro robótico ou I.A. (PDE controlado pelo Editor que segue suas ordens): Defesa 12, RD 1, 1 Caixa de Condição, age na sua Iniciativa e usa seus bônus de Ataque, mas você gasta uma Ação para comandá-lo. Escolha duas Melhorias ao adquirir e mais uma por Grau.",
    upgrades: { base: 2, perGrade: 1 },
    companion: { defense: 12, rd: 1, conditionBoxes: 1 },
    grades: {
      1: [
        A("Sensores Avançados", "livre", 1, "Melhoria: o aliado lhe concede Visão Especial Grau 1 por uma Rodada.", { upgrade: true }),
        A("Módulo de Invasão", "livre", 2, "Melhoria: o aliado lhe concede o Conhecimento Tecnologia por uma Rodada.", { upgrade: true }),
        A("Projetor de Campo de Força", 1, 1, "Melhoria: você ou alvo Adjacente recebe Campo de Força com Grau igual ao desta Tecnologia.", { upgrade: true }),
        A("Protocolos Médicos", 1, 6, "Melhoria: uma vez por Cena, remove uma Condição de um alvo.", { upgrade: true }),
        A("Arma Embutida", "passiva", null, "Melhoria: os ataques do aliado causam 1d6 de Dano de um tipo à escolha.", { upgrade: true }),
        A("Armadura Reforçada", "passiva", null, "Melhoria: o aliado recebe +Grau na Defesa e +1 Caixa de Condição.", { upgrade: true })
      ]
    }
  }),

  power("arma-de-energia", "Arma de Energia", "tecnologia", 4, {
    desc: "Rifle de plasma, pistola de raios ou manoplas energizadas.",
    grades: { 1: [A("Disparo Amplificado", "passiva", null, "Acesso a Disparo Energético com Grau igual ao Grau nesta Tecnologia.", { grant: { power: "disparo-energetico", grade: "@g" } })] }
  }),

  power("exoesqueleto", "Exoesqueleto", "tecnologia", 8, {
    desc: "Armadura tecnológica (conta como armadura) que torna uma pessoa comum um exército de um só. Escolha duas Melhorias ao adquirir e mais uma por Grau. Sistemas ativados custam a Determinação do Grau empregado (G1 1, G2 2, G3 4, G4 6, G5 8). Se sua Determinação chegar a 0, a armadura entra em modo de emergência e todas as Melhorias se desligam até recarregar.",
    upgrades: { base: 2, perGrade: 1 },
    armor: true,
    grades: {
      1: [
        A("Sistemas de Força", "passiva", null, "Melhoria: sua Potência passa a ser 10 no Grau 1, +3 por Grau seguinte.", { upgrade: true, setAttr: { potencia: "10+3*(@g-1)" } }),
        A("Armamento Acoplado", 1, "por Grau", "Melhoria: Disparo Energético com Grau igual ao do Exoesqueleto.", { upgrade: true, grant: { power: "disparo-energetico", grade: "@g" } }),
        A("Propulsores de Voo", "passiva", null, "Melhoria: Voo com Grau igual ao do Exoesqueleto.", { upgrade: true, grant: { power: "voo", grade: "@g" } }),
        A("Gerador de Campo de Força", 1, "por Grau", "Melhoria: Campo de Força com Grau igual ao do Exoesqueleto.", { upgrade: true, grant: { power: "campo-de-forca", grade: "@g" } }),
        A("Blindagem Composta", "passiva", null, "Melhoria: +1 na Defesa por Grau e RD 2.", { upgrade: true, mods: { defense: "@g", rd: "2" } }),
        A("Pacote de Sensores", 1, "por Grau", "Melhoria: Sentidos Aprimorados à escolha com Grau igual ao do Exoesqueleto.", { upgrade: true }),
        A("Traje Hermético", "passiva", null, "Melhoria: respira no vácuo e debaixo d'água; imune a frio/calor extremos e a Queimado e Congelado.", { upgrade: true, immune: ["queimado", "congelado"] }),
        A("Protocolos de Autorreparo", 1, null, "Melhoria: uma vez por Cena, limpa uma Caixa de Condição.", { upgrade: true, clearCondition: 1 }),
        A("Sistema de Camuflagem", 1, GC[2], "Melhoria: Invisibilidade Grau 2, só parado ou movendo-se devagar.", { upgrade: true, grant: { power: "invisibilidade", grade: 2 } }),
        A("Sistemas de Suporte à Vida", "passiva", null, "Melhoria: selado, não precisa comer, beber ou dormir; protegido de radiação e toxinas não mágicas.", { upgrade: true })
      ]
    }
  }),

  power("esferas-tecnologicas", "Esferas Tecnológicas", "tecnologia", 4, {
    desc: "Drones esféricos que servem de olhos, escudos e armas. Você pode ter um número de Funções ativas igual ao Grau; Funções iguais não se acumulam. Com 0 de Determinação as Esferas se desligam.",
    grades: {
      1: [
        A("Modo Defesa", "livre", 2, "Até o fim da Cena, +Grau na Defesa.", { mods: { defense: "@g" }, dur: "scene" }),
        A("Modo Ataque", 1, 2, "Até o fim da Cena, Disparo Energético com Grau igual ao desta Tecnologia.", { grant: { power: "disparo-energetico", grade: "@g" }, dur: "scene" }),
        A("Modo Propulsão", 1, 2, "Voo Grau 1 até o fim da Cena.", { grant: { power: "voo", grade: 1 }, dur: "scene" }),
        A("Pulso Eletromagnético", 1, 3, "Inimigos robóticos ou com armaduras tecnológicas fazem Teste Desafiador de Resistência ou perdem Habilidades tecnológicas por 1 Rodada.", { test: { tension: "desafiador", vs: "resistencia", area: true } }),
        A("Varredura Tática", 1, 1, "Vantagem no próximo Teste de Mente para procurar pistas, inimigos ocultos ou anomalias no Local.")
      ]
    }
  }),

  power("mochila-a-jato", "Mochila a Jato", "tecnologia", 4, {
    desc: "A clássica mochila a jato.",
    grades: { 1: [A("Propulsão a Jato", 1, null, "Enquanto ativa, Voo com Grau igual ao Grau nesta Tecnologia.", { grant: { power: "voo", grade: "@g" } })] }
  }),

  power("mecha-gigante", "Mecha Gigante", "tecnologia", 10, {
    desc: "Máquina de guerra colossal pilotada.\n\nEstrutura: Forma Gigante G1 permanente; seus ataques corpo a corpo alcançam Próximo; imune a fogo e frio extremos, vácuo e toxinas aéreas na cabine.\n\nAtributos pilotando: compartilha sua Determinação; Defesa própria 14 + 2×Grau; 2 Caixas de Condição; Potência = sua Mente (máx. 3×Grau); Precisão e Dado de Dano compartilhados; Agilidade 6; Resistência 6 + metade da sua Mente. Você usa suas Ações e Reações para controlá-lo.\n\nAprimoramentos: 2 no Grau 1 e +1 por Grau seguinte.",
    upgrades: { base: 2, perGrade: 1 },
    mecha: { defense: "14+2*@g", conditionBoxes: 2, potencia: "min(@attr.mente,3*@g)", agilidade: 6, resistencia: "6+floor(@attr.mente/2)" },
    grades: {
      1: [
        A("Implantação Orbital", 1, 1, "Monta o Mecha ao seu redor com sequência cinematográfica."),
        A("Arma Ridiculamente Gigante", "passiva", null, "Aprimoramento: no Mecha, Dado de Dano um passo acima.", { upgrade: true }),
        A("Sistema de Voo", "passiva", null, "Aprimoramento: Mecha com Voo G1 (pode repetir para subir o Grau).", { upgrade: true }),
        A("Sistema de Resgate Heroico", "livre", 4, "Aprimoramento: até o fim da Cena, Vantagem em Ações Heroicas de proteger, transportar ou resgatar civis.", { upgrade: true }),
        A("Blindagem Reforçada", "passiva", null, "Aprimoramento: Mecha com +Grau+1 na Defesa.", { upgrade: true }),
        A("Escudo Especial", "passiva", null, "Aprimoramento: ao Bloquear com o Mecha, use Mente no lugar de Resistência.", { upgrade: true })
      ],
      2: [
        A("Núcleo de Energia Auxiliar", "passiva", null, "Aprimoramento: Determinação máxima + metade da Mente.", { upgrade: true, mods: { determination: "floor(@attr.mente/2)" } }),
        A("Núcleo de Energia Natural", "passiva", null, "Aprimoramento: ataques do Mecha causam Dano Elemental (escolha um elemento).", { upgrade: true }),
        A("Punho Foguete!", 1, 4, "Aprimoramento: Ataque à Distância contra alvo Afastado.", { upgrade: true, attack: { range: "afastado", type: "fisico", attr: "potencia" } }),
        A("Sensores Térmicos", "passiva", 4, "Aprimoramento: Vantagem para rastrear civis em Resgate; ou 4 de Determinação para localizar invisíveis Próximos.", { upgrade: true })
      ],
      3: [
        A("Aperte Para Ejetar", "reacao", 4, "Quando o Mecha esgota as Caixas de Condição ou você seria nocauteado: ejeta até Afastado, anulando Dano e Condições do ataque."),
        A("Limitador de Poder", "passiva", null, "Aprimoramento: na última Caixa de Condição, Mecha ganha +Grau em Potência, Resistência e Agilidade.", { upgrade: true }),
        A("Protocolo de Contenção de Catástrofes", "passiva", null, "Aprimoramento: reduz Impacto e Número-Alvo de Catástrofes em 2.", { upgrade: true }),
        A("Unidade Médica de Emergência", 2, null, "Aprimoramento: uma vez por Cena, remove uma Condição de um alvo até Afastado.", { upgrade: true }),
        A("Mecha Gigante Mesmo", "passiva", null, "Aprimoramento: +1 Grau em Forma Gigante (repetível).", { upgrade: true })
      ],
      4: [
        A("Revoada de Mísseis", 2, 6, "Ponto até Afastado, raio Próximo: Teste Oposto de Agilidade contra sua Potência; falha sofre Dado de Dano um passo acima e fica Abalado.", { test: { attr: "potencia", vs: "agilidade", status: ["abalado"], damage: "1d@dd+", area: true } }),
        A("Propulsores de Alta Potência", "livre", 5, "Aprimoramento: Ação de Movimento percorre uma distância extra.", { upgrade: true }),
        A("Nave Interestelar", "passiva", null, "Aprimoramento: o Mecha vira nave espacial habitável para longas viagens.", { upgrade: true })
      ],
      5: [
        A("Defensor da Terra", 3, 8, "Uma vez por Edição, contra invasão planetária: Vantagem contra Grupos e dois Aprimoramentos extras até o fim da Cena."),
        A("Protocolo de Ancoragem", 3, 8, "Uma vez por Edição, ancora o Mecha (sem se mover) e projeta cúpula Próxima impenetrável de fora, opaca para inimigos e com proteção ambiental total; 5 de Determinação por Rodada extra.")
      ]
    }
  })
];
