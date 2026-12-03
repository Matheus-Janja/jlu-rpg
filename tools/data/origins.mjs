// Origens. kit: lista de chaves de Poder ou grupos ("@martial", "@senses", "@magic", "@tech", "@artifact", "@elemental", "@super").
// Regras gerais: na criação, 1 Grau grátis em um Poder do Kit; Poderes do Kit vão até o limite do Tier, os demais até 1 Grau abaixo
// e custam o dobro de PAX por Grau (Humanos e Velocistas não podem comprar fora do Kit).
// auto: efeitos aplicados automaticamente pela ficha (grants, mods por Tier etc.).
const O = (key, name, desc, kit, features, auto = {}, opts = {}) => ({
  name, type: "origin",
  system: {
    key, description: `<p>${desc}</p>`, kit,
    features: features.map(([n, text]) => ({ name: n, description: text })),
    auto, kitOnly: !!opts.kitOnly, metaLimit: !!opts.metaLimit, mandatoryLimitation: opts.mandatoryLimitation ?? true,
    choices: opts.choices ?? [], source: "Livro Básico"
  }
});

export const GROUPS = {
  "@martial": ["artes-marciais", "armas-brancas", "atirador"],
  "@senses": ["visao-especial", "audicao-especial", "olfato-especial"],
  "@magic": ["feiticaria", "artes-ocultas", "pacto-das-trevas"],
  "@elemental": ["aerocinese", "criocinese", "eletrocinese", "hidrocinese", "pirocinese"]
};

export default [
  O("amazona", "Amazona", "Guerreiras de Themyscira, criadas pelos deuses olimpianos e treinadas desde cedo nas artes da guerra.",
    ["resistencia-aprimorada", "superforca", "@martial", "velocidade-sobre-humana"],
    [["Irmandade", "No mesmo Local que outra Amazona, bônus de Determinação igual ao maior Tier entre elas."],
     ["Herança Amazona", "Recebe os Braceletes da Submissão em Grau 1, sem precisar do Traço Portador."],
     ["Longevidade Divina", "Recebe o Traço Perene."],
     ["Treinamento de Amazona", "Grau 1 em Armas Brancas ou Atirador, à escolha."]],
    { grants: [{ power: "braceletes-da-submissao", grade: 1 }], grantTraits: ["perene"], choiceGrant: { key: "treino", options: ["armas-brancas", "atirador"], grade: 1 } },
    { choices: [{ key: "treino", label: "Treinamento de Amazona", options: ["armas-brancas", "atirador"] }] }),

  O("atlante", "Atlante", "Habitantes da Atlântida submersa, adaptados ao mar e ligados à magia da água.",
    ["aquamancia", "resistencia-aprimorada", "superforca", "armas-brancas", "velocidade-sobre-humana"],
    [["Corpo Anfíbio", "Respira debaixo d'água; submerso, tem Velocidade Sobre-Humana G1 (ou +1 Grau se já tiver)."],
     ["Treinamento Atlante", "Com tridente ou armas atlantes, +Tier no Ataque."]],
    { weaponBonus: { tag: "atlante", atk: "@t" } }),

  O("clone", "Clone", "Cópia (ou fusão) genética de outro ser, criada em laboratório.",
    ["@template"],
    [["Matriz Imperfeita", "Escolha um Herói Legado ou Vilão como matriz: os Poderes dele formam seu Kit (limitados ao Grau 4). Recebe um Conhecimento da matriz."],
     ["Algo Mais", "Escolha um Superpoder: entra no Kit sem o limite da Matriz Imperfeita."],
     ["Limitação Inerente", "Ao tirar 1 natural (Corte Editorial), Teste de Resistência contra a Tensão; falha: sofre seu Dado de Dano. Pode marcar uma Condição para anular esse Dano e ganhar um Superpoder escolhido pelo Editor até o fim da Cena."]],
    { kitMaxGrade: 4, extraKitPower: true, grantKnowledgeChoice: 1 },
    { choices: [{ key: "matriz", label: "Matriz (Legado/Vilão)", type: "text" }, { key: "algoMais", label: "Algo Mais (Superpoder)", type: "power" }] }),

  O("construto", "Construto", "Seres total ou parcialmente artificiais, como robôs e ciborgues.",
    ["autossustento", "disparo-energetico", "exoesqueleto", "@elemental", "superforca", "resistencia-aprimorada", "tecnopatia", "voo"],
    [["Melhorias", "Escolha uma: Computador Embutido (Conhecimento Tecnologia), Arma Acoplada (+Tier em Precisão e Dano) ou IA Tática (gasta Determinação para +1 por ponto no próximo Teste de Mente, até 2×Tier)."]],
    { choiceEffects: { melhoria: { "computador-embutido": { grantKnowledge: "tecnologia" }, "arma-acoplada": { mods: { "attr.precisao": "@t", damage: "@t" } }, "ia-tatica": { mindBoost: "2*@t" } } } },
    { choices: [{ key: "melhoria", label: "Melhoria", options: ["computador-embutido", "arma-acoplada", "ia-tatica"] }] }),

  O("homo-magi", "Homo Magi", "Quase humanos, mas com acesso inato a poderes mágicos.",
    ["campo-de-forca", "ilusionismo", "@magic", "portais", "voo"],
    [["Aptidão Mágica", "Recebe o Conhecimento Ocultismo."],
     ["Afinidade Mágica", "Uma tradição mágica escolhida na criação custa 1 PAX a menos por Grau."]],
    { grantKnowledge: "ocultismo", magicDiscount: 1 },
    { choices: [{ key: "tradicao", label: "Tradição com desconto", options: ["feiticaria", "artes-ocultas", "pacto-das-trevas"] }] }),

  O("humano", "Humano", "A espécie mais diversa do universo.",
    ["@artifact", "@tech", "artes-ocultas", "pacto-das-trevas", "@martial"],
    [["Apenas Humano", "Não pode comprar Poderes fora do Kit."],
     ["Versatilidade", "Recebe um Conhecimento e um Traço Simples."]],
    { freeKnowledge: 1, freeSimpleTrait: 1 }, { kitOnly: true }),

  O("kryptoniano", "Kryptoniano", "Sobreviventes de Krypton que, sob sol amarelo, ganham habilidades fantásticas.",
    ["autossustento", "disparo-energetico", "invulnerabilidade", "resistencia-aprimorada", "@senses", "superforca", "supersopro", "velocidade-sobre-humana", "voo"],
    [["Sangue de Krypton", "+Tier em Potência e RD (sobe com o Tier)."],
     ["Limitação Inerente", "Kryptonita verde: perde todos os Superpoderes e fica Vulnerável. Sol vermelho esgota os Superpoderes. Cada Cena longe de sol amarelo reduz os Superpoderes em um Grau."]],
    { mods: { "attr.potencia": "@t", rd: "@t" } }),

  O("marciano", "Marciano", "Poucos sobreviventes de Marte, de vasta gama de poderes e pavor de fogo.",
    ["disparo-energetico", "invisibilidade", "intangibilidade", "metamorfose-corporal", "regeneracao", "resistencia-aprimorada", "@senses", "superforca", "telecinese", "telepatia", "velocidade-sobre-humana", "voo"],
    [["Pirofobia", "Com fogo em alcance Próximo, fica Assustado; ao sofrer Dano de fogo, fica Vulnerável."]],
    { fearOf: "fogo" }),

  O("meta-animal", "Meta-Animal", "Pontes vivas entre o reino selvagem e o heroísmo: manipulação genética, Gorila City ou metagene.",
    ["empatia-animal", "presas-garras", "mimetismo-animal", "@martial", "resistencia-aprimorada", "@senses", "hiperosmia", "superforca", "velocidade-sobre-humana"],
    [["Adaptação Superior", "Grau 1 grátis em Presas/Garras ou Sentidos Aprimorados; armas naturais têm +1 no Dano."],
     ["Sobrevivência Selvagem", "Vantagem em Mente ou Agilidade para se orientar, rastrear ou detectar emboscadas."],
     ["Limitação Inerente", "Contra pulsos sônicos, granadas de luz e som ou gases agressivos, fica Vulnerável ao ataque e tem Desvantagem na próxima rolagem."]],
    { choiceGrant: { key: "adaptacao", options: ["presas-garras", "visao-especial", "audicao-especial", "olfato-especial"], grade: 1 }, mods: { "damage.natural": "1" } },
    { choices: [{ key: "adaptacao", label: "Adaptação Superior", options: ["presas-garras", "visao-especial", "audicao-especial", "olfato-especial"] }] }),

  O("metahumano", "Metahumano", "Portadores do metagene, de habilidades virtualmente infinitas. Devem adotar uma Limitação.",
    ["@super"],
    [["Kit Aberto", "Acesso a qualquer Superpoder (exceto Força de Aceleração) pelo custo normal; só um Poder pode chegar ao Grau máximo do Tier, os demais ficam um Grau abaixo."]],
    {}, { metaLimit: true }),

  O("mitico", "Mítico", "Alma ligada a um plano superior: semideus, receptáculo de anjo ou pactuante infernal.",
    ["autossustento", "disparo-energetico", "empatia-sombria", "invulnerabilidade", "@magic", "manipulacao-de-sombras", "o-verde", "regeneracao", "resistencia-aprimorada", "@senses", "superforca", "teletransporte", "velocidade-sobre-humana"],
    [["Fonte de Poder", "Defina a fonte dos seus poderes; sem acesso a ela, perde todos os Poderes até restaurá-la."],
     ["Herança Sobrenatural", "Recebe o Conhecimento Ocultismo."],
     ["Fraqueza de Outro Mundo", "Escolha uma Vulnerabilidade (elemento, cor, palavra...)."]],
    { grantKnowledge: "ocultismo" }),

  O("novo-deus", "Novo Deus", "Nascidos em Nova Gênese ou Apokolips, aperfeiçoados pela Fonte.",
    ["autossustento", "invulnerabilidade", "resistencia-aprimorada", "@senses", "superforca", "@martial", "velocidade-sobre-humana", "voo"],
    [["Ascensão Divina", "No Tier A, um Poder fora do Kit pode ser comprado pelo custo normal."],
     ["Perfeição da Fonte", "Recebe Perene; imune a doenças não mágicas, toxinas e perigos ambientais."],
     ["Fisiologia Sublimada", "Grau 1 grátis em Autossustento."],
     ["Limitação Inerente", "Rádion: fica Vulnerável, perde toda a RD contra a fonte e sofre Dano dobrado."]],
    { grants: [{ power: "autossustento", grade: 1 }], grantTraits: ["perene"], ascension: "A" }),

  O("velocista", "Velocista", "Metahumanos que dobram a Força de Aceleração.",
    ["forca-de-aceleracao", "intangibilidade", "manipulacao-cronal", "eletrocinese", "resistencia-aprimorada", "regeneracao"],
    [["Tocado pela Força de Aceleração", "Recebe Força de Aceleração Grau 1."],
     ["Vulnerabilidade a Frio", "Fica Vulnerável a Dano Elemental de frio."]],
    { grants: [{ power: "forca-de-aceleracao", grade: 1 }] }, { kitOnly: true }),

  O("tamaraneano", "Tamaraneano", "Guerreiros passionais de Tamaran que convertem radiação UV em poder.",
    ["disparo-energetico", "resistencia-aprimorada", "superforca", "@martial", "voo"],
    [["Assimilação Tátil", "Uma Ação de contato pele a pele aprende o idioma da criatura até o fim da Edição."],
     ["Empatia Volátil", "Uma vez por Cena, agindo por emoção desenfreada, Vantagem num Ataque ou Teste."],
     ["Sustento Ultravioleta", "Não precisa respirar; existe no vácuo sem Dano."],
     ["Privação Ultravioleta", "Após 3 Rodadas em escuridão total, submerso ou atingido por gelo absoluto, perde Voo e Disparo Energético até descansar sob luz solar."]]),

  O("thanagariano", "Thanagariano", "Guerreiros aviários de Thanagar, mestres do Metal Enésimo.",
    ["superforca", "resistencia-aprimorada", "@senses", "@martial", "voo"],
    [["Asas de Metal Enésimo", "Grau 1 em Voo (além do Grau grátis do Kit); se as asas forem destruídas, perde o Voo."],
     ["Treinamento Thanagariano", "Grau 1 em Armas Brancas."]],
    { grants: [{ power: "voo", grade: 1 }, { power: "armas-brancas", grade: 1 }] })
];
