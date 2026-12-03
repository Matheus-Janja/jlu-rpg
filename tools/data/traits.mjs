// Traços: Simples 4 PAX, Intermediários 6 PAX, Avançados 12 PAX. Limitações: custo 0. Identidades: Pública/Secreta.
const COST = { simples: 4, intermediario: 6, avancado: 12, limitacao: 0 };
const T = (key, name, tier, desc, opts = {}) => ({
  name, type: "trait",
  system: { key, tier, cost: COST[tier], description: `<p>${desc.replace(/\n\n/g, "</p><p>")}</p>`, prereq: opts.prereq ?? null, repeatable: !!opts.repeatable, auto: opts.auto ?? null, options: opts.options ?? null, limitationType: opts.limitationType ?? null, source: "Livro Básico" }
});

export const TRAITS = [
  // ---------- SIMPLES ----------
  T("atirador-nato", "Atirador Nato", "simples", "Com armas à distância, 1 de Determinação: +3 no Dano do próximo Ataque à distância (bônus total limitado à sua Precisão).", { prereq: { power: "atirador" }, auto: { nextAttack: { dmg: 3, ranged: true }, cost: 1 } }),
  T("beleza-rara", "Beleza Rara", "simples", "Uma vez por Cena, num Teste social de persuasão ou sedução, 2 de Determinação: sucesso padrão sem rolar."),
  T("casca-grossa", "Casca-Grossa", "simples", "RD 2. Ao marcar K.O., ainda age por mais um Turno antes de cair.", { auto: { mods: { rd: "2" } } }),
  T("contato-confiavel", "Contato Confiável", "simples", "Uma vez por Edição, uma pergunta ao Editor: recebe uma pista útil que dá Vantagem em Testes relacionados."),
  T("dupla-dinamica", "Dupla Dinâmica", "simples", "Ambos os Heróis precisam do Traço. Na mesma Cena que o parceiro: +1d6 de Determinação, +1 em Precisão e +1 na Defesa; sempre que ele sofrer Dano, você sofre 1.\n\nAtaque Sincronizado: uma vez por Edição, ambos rolam Ataque e fica o melhor; cada um rola um Dado de Dano e o bônus é a média (para baixo) dos Atributos de Dano dos dois.", { auto: { partner: true, mods: { "attr.precisao": "1", defense: "1" } } }),
  T("afiliacao", "Afiliação", "simples", "Membro de uma organização conhecida. Em Testes sociais usando a fama dela, 2 de Determinação: Vantagem.\n\nAuxílio da Tropa: uma vez por Edição, solicita auxílio da organização (equipamento, acesso)."),
  T("frase-de-efeito", "Frase de Efeito", "simples", "Uma vez por Cena, ao bradar sua Frase de Efeito, Vantagem em todos os Testes até o seu próximo Turno."),
  T("apetrechos-de-bolso", "Apetrechos de Bolso", "simples", "Uma vez por Cena, 1 de Determinação: obtém um item da lista de Apetrechos."),
  T("influencer", "Influencer", "simples", "Uma vez por Edição recebe um Mimo (item pequeno); na primeira vez que o usar num Teste, Vantagem."),
  T("magia-falada", "Magia Falada", "simples", "Conjura falando o nome do feitiço de trás para frente (gasta uma Ação) e reduz o custo em 1 de Determinação.", { prereq: { category: "magia" } }),
  T("motorista-fantastico", "Motorista Fantástico", "simples", "2 de Determinação: Vantagem no próximo Teste de pilotagem.", { prereq: { knowledge: "pilotagem" } }),
  T("poliglota", "Poliglota", "simples", "Fala, lê e escreve todos os idiomas humanos comuns; aprende novos idiomas em uma Cena de exposição."),
  T("voz-da-multidao", "Voz da Multidão", "simples", "Vantagem para dar instruções, controlar e acalmar multidões em Cenas de Resgate."),

  // ---------- INTERMEDIÁRIOS ----------
  T("arma-iconica", "Arma Icônica", "intermediario", "Arma especial que é sua marca registrada: +2 no Ataque e no Dano ao usá-la.", { auto: { weaponBonus: { atk: 2, dmg: 2 } } }),
  T("base-de-operacoes", "Base de Operações", "intermediario", "QG com recursos e ponto de fuga: +3 em Testes de Mente para pesquisa nele; recupera todas as Condições ao repousar lá."),
  T("fama", "Fama", "intermediario", "Vantagem em Testes sociais com cidadãos, policiais e funcionários que conhecem sua reputação. Identidade Pública por padrão. Uma vez por Cena, em local público, 3 de Determinação: a multidão cria distração, rota de fuga ou impõe Desvantagem na próxima ação de um Vilão.", { prereq: { tier: "C" } }),
  T("forma-alternativa", "Forma Alternativa", "intermediario", "Dois corpos: crie uma segunda ficha com 10 PAX (mesmo Tier, sem benefícios de Origem e sem Poderes). Escolha um gatilho; trocar de forma custa 3 Ações.", { auto: { altForm: { pax: 10 } } }),
  T("iniciacao-magica", "Iniciação Mágica", "intermediario", "Escolha um efeito de Grau 1 de Feitiçaria: você pode conjurá-lo normalmente.", { options: { pick: "feiticaria", grade: 1 } }),
  T("mentor", "Mentor", "intermediario", "Uma vez por Edição, ao lembrar uma lição do mentor, recupera 2×Tier de Determinação e tem Vantagem no próximo Teste.", { auto: { heal: "2*@t" } }),
  T("metalutador", "Metalutador", "intermediario", "Escolha Artes Marciais, Armas Brancas ou Atirador: recebe Grau 1 nele e pode subir Graus pelo custo normal.", { prereq: { origin: "metahumano" }, options: { pick: ["artes-marciais", "armas-brancas", "atirador"], grant: 1 } }),
  T("moral-de-aco", "Moral de Aço", "intermediario", "Vantagem para resistir a controle mental e emocional; imune a Assustado.", { auto: { immune: ["assustado"] } }),
  T("portador", "Portador", "intermediario", "Dá acesso a um Artefato da lista (seu custo em PAX ainda é pago). Só pode ser escolhido uma vez.", { options: { unlock: "artefato" } }),
  T("pet", "Pet", "intermediario", "Companheiro PDE sob seu comando que usa a sua Determinação. Atributos 0 com dois +3 à escolha; Defesa 12, Ataque +3, Dano igual ao seu Dado de Dano, 2 Caixas de Condição. Comandá-lo custa duas Ações. Escolha duas Características (cada compra adicional: +1).\n\nCaracterísticas: Treinado (+2 num Atributo, repetível), Grande (montaria; Vantagem para intimidar), Voador, Super! (Grau 1 num Superpoder; repetível), Elemental (Dano elemental e RD = Tier contra o elemento), Marinho, Parrudo (+1 Condição, +1 Defesa, +1 RD; repetível), Astuto (2 de Determinação: Teste de Mente com Vantagem ao explorar ou rastrear).", { repeatable: true, auto: { companion: { defense: 12, atk: 3, conditionBoxes: 2 } } }),
  T("recursos-financeiros", "Recursos Financeiros", "intermediario", "2 de Determinação: acesso a qualquer item mundano (roupas, acessórios, veículos) até o fim da Edição."),
  T("sidekick", "Sidekick", "intermediario", "Pera, você é aquele…: Vantagem em testes sociais usando sua fama de Sidekick.\n\nNão Me Chame de Superboy!: uma vez por Edição, limpa uma Condição ao renegar o nome de Sidekick."),
  T("perene", "Perene", "intermediario", "Não envelhece nem morre de velhice. Eu Me Lembro Disso!: uma vez por Edição, o Editor diz um fato importante sobre figura, evento ou cultura histórica. O Saber das Eras: recebe Psicologia, Ocultismo, Acadêmico ou Sobrevivência.", { options: { grantKnowledge: ["psicologia", "ocultismo", "academico", "sobrevivencia"] } }),
  T("veiculo-especial", "Veículo Especial", "intermediario", "Veículo terrestre para você e um aliado: Defesa 15, 2 Caixas de Condição. Escolha duas Melhorias (cada compra extra: +1). Se destruído, você marca uma Condição; é reparado na próxima Edição.\n\nMelhorias: Capacidade de Carga, Propulsão Aérea (Voo G2), Sistemas Submersíveis, Armamento Tático (Ataque à distância +6, 1d8 + Dado de Dano; cada compra +2 e um passo), Blindagem Reforçada (RD 2), Motor Superpotente (Vantagem em perseguições), Modo Furtivo, Assento Ejetor.", { repeatable: true, auto: { vehicle: { defense: 15, conditionBoxes: 2, upgrades: 2 } } }),

  // ---------- AVANÇADOS ----------
  T("bilionario", "Bilionário", "avancado", "Recebe Recursos Financeiros. Compra bens mundanos a qualquer momento e, uma vez por Edição, um item de elite (fábrica, jato, prédio, satélite).\n\nDesconto: Base de Operações, Fortaleza Oculta, Veículo Especial e Veículo Lendário custam 3 PAX a menos (mín. 1).\n\nCírculo de Influência: Vantagem em Testes sociais onde dinheiro ou nome corporativo influenciem.", { auto: { grantTrait: "recursos-financeiros", discount: { traits: ["base-de-operacoes", "fortaleza-oculta", "veiculo-especial", "veiculo-lendario"], amount: 3 } } }),
  T("destino-profetizado", "Destino Profetizado", "avancado", "Mão do Destino: no início de cada Edição recebe 1 Ponto de Roteiro Individual (fora do limite do grupo).\n\nAinda Não é a Minha Hora: a primeira vez na campanha que seria K.O., sobrevive com 1 de Determinação e Ferido.", { auto: { personalPR: 1 } }),
  T("intelecto-brilhante", "Intelecto Brilhante", "avancado", "+3 em Mente. Conhecimentos custam metade (mín. 1). 3 de Determinação: Vantagem na próxima rolagem de Mente. Tudo de Acordo com o Plano: uma vez por Edição, anula completamente um Ataque contra você.", { prereq: { attr: { mente: 9 } }, auto: { mods: { "attr.mente": "3" }, knowledgeCostMult: 0.5 } }),
  T("forca-interior", "Força Interior", "avancado", "+2 em Espírito e Mente. Uma vez por Edição, recupera Determinação igual ao valor máximo do Dado de Dano do Tier.", { prereq: { origin: "humano" }, auto: { mods: { "attr.espirito": "2", "attr.mente": "2" }, heal: "@ddmax" } }),
  T("imortal", "Imortal", "avancado", "A primeira vez em cada Edição que seria K.O., no início da próxima Rodada se reergue com 1 de Determinação e Ferido. Não pode usar Morte Heroica."),
  T("fortaleza-oculta", "Fortaleza Oculta", "avancado", "Santuário: Interlúdios lá são seguros; Vantagem em Testes de Mente de pesquisa e investigação.\n\nPlano de Contingência: uma vez por Edição, o Editor revela o Plano de Contingência de uma Ameaça, sua Limitação e habilidades especiais.\n\nEquipamento Perfeito: uma vez por Edição, revela um dispositivo de uso único que neutraliza um poder, tecnologia ou fraqueza do oponente."),
  T("rede-global-de-espioes", "Rede Global de Espiões", "avancado", "Uma vez por Edição: Vigilância (localização precisa de qualquer pessoa, objeto ou organização) ou Dossiê Completo (uma Limitação, segredo ou ponto fraco do alvo)."),
  T("mordomo", "Mordomo", "avancado", "Pois Não!: uma vez por Cena, o mordomo fornece uma informação útil, uma desculpa providencial ou um chá que recupera 10 de Determinação.", { auto: { heal: "10" } }),
  T("veiculo-lendario", "Veículo Lendário", "avancado", "Plataforma móvel de poder: Defesa 20, 4 Caixas de Condição, RD 4. Escolha três Sistemas: Propulsão Aeroespacial (Voo G5), Canhão Principal (6 de Determinação e uma Ação: Ataque +12, 1d12+10), Camuflagem Óptica (Invisível), Centro de Comando Móvel (mini-Fortaleza Oculta), Transporte em Massa, Drones de Suporte (Aliado Robótico G3).", { auto: { vehicle: { defense: 20, conditionBoxes: 4, rd: 4, upgrades: 3 } } })
];

// Limitações: cada herói escolhe uma (além da do Arquétipo). Tipos: Vulnerabilidade, Fraqueza, Anulação, Debilitação, Impossibilidade.
const L = (key, name, type, desc) => T(key, name, "limitacao", desc, { limitationType: type });
export const LIMITATIONS = [
  L("elemento", "Elemento", "vulnerabilidade/anulação", "Afetado por um elemento específico (fogo, gelo, terra, água, eletricidade, vento, veneno): fica Vulnerável ou tem os poderes Anulados."),
  L("som", "Som", "vulnerabilidade/fraqueza", "Sensível a certas frequências: sofre Dano dobrado ou fica Enfraquecido."),
  L("cor", "Cor", "vulnerabilidade", "Quando um oponente, arma ou efeito usa a cor contra você, fica Vulnerável."),
  L("codigo-de-conduta", "Código de Conduta", "fraqueza", "Segue uma diretriz heroica; se falhar em segui-la, fica Abalado até a próxima Edição."),
  L("conectividade", "Conectividade", "anulação", "Precisa de uma conexão (rede, natureza...) para usar os Poderes."),
  L("magia", "Magia", "vulnerabilidade", "Fica Vulnerável quando alvo de efeitos mágicos."),
  L("dia-noite", "Dia/Noite", "debilitação", "Exposto à luz do sol ou à escuridão, fica Cansado e não se recupera disso."),
  L("anacronismo", "Anacronismo", "impossibilidade", "Não pode ter Traços nem Conhecimentos de tecnologia; falha automaticamente com aparatos tecnológicos e sofre +1 Dado de Dano de ataques tecnológicos."),
  L("plantas", "Plantas", "vulnerabilidade", "Fica Vulnerável a ataques ou efeitos que usem plantas diretamente."),
  L("palavra-chave", "Palavra-Chave", "anulação", "Gasta 2 Ações proferindo a Palavra-Chave para ativar ou desativar os Poderes."),
  L("ilusoes", "Ilusões", "fraqueza", "Fica Abalado quando exposto a ilusões."),
  L("simbolo", "Símbolo", "fraqueza", "Fica Abalado quando exposto a um símbolo específico."),
  L("fonte-de-energia", "Fonte de Energia", "anulação", "Sem contato com a fonte (Sol Amarelo, bateria do anel), fica sem Poderes até o fim da Cena."),
  L("pessoa-importante", "Pessoa Importante", "fraqueza", "Se um Vilão ameaçar essa pessoa, você fica Abalado."),
  L("bateria", "Bateria", "anulação", "Quando a Determinação chega a zero, precisa de uma Cena de Interlúdio para recarregar os Poderes."),
  L("excesso-de-confianca", "Excesso de Confiança", "fraqueza", "Uma vez por Cena, o Editor pode impor Desvantagem a uma rolagem de ataque ou defesa."),
  L("poder-incontrolavel", "Poder Incontrolável", "anulação", "Em grande estresse o Editor pode exigir Teste de Espírito; na falha, Poderes Anulados por uma Rodada."),
  L("fisiologia-exotica", "Fisiologia Exótica", "debilitação", "Privado de uma necessidade rara por mais de uma Edição, fica Exausto."),
  L("paranoia", "Paranoia", "fraqueza", "Diante de situação que exige confiança cega, Teste Desafiador de Mente ou fica Abalado."),
  L("fobia", "Fobia", "fraqueza", "Diante da fonte da fobia, Teste Desafiador de Mente com Desvantagem ou fica Assustado até o fim da Cena."),
  // Limitações citadas por Artefatos/Arquétipos
  L("forca-letal", "Força Letal", "anulação", "Perde os Poderes concedidos pelo Anel se causar Dano Letal."),
  L("volatilidade-emocional", "Volatilidade Emocional", "fraqueza", "Suscetível a manipulação emocional, ciúme e obsessão.")
];

export const LIMITATION_RULES = "Regra opcional — Limitação de Poder: com aprovação do Editor, aplicar uma Limitação significativa a um único Poder reduz em 1 o custo em PAX por Grau dele (não vale para Artefatos e não reduz abaixo de 2).";

export const IDENTITIES = [
  { key: "publica", name: "Identidade Pública", description: "Vida civil e heroica são a mesma. Ação de Interlúdio Coletiva de Imprensa: Teste de Espírito ou Mente contra a Tensão; em sucesso escolha Herói do Povo (abrigo e itens mundanos), Celebridade (entrada sem teste em eventos públicos), Pressão Popular (Vantagem contra autoridade em público) ou Engajamento Comunitário (teste contra Tensão; sucesso dá +1 Ação na próxima vez que lidar com multidões em Resgate)." },
  { key: "secreta", name: "Identidade Secreta", description: "Vidas separadas. Ações de Interlúdio: Trabalhar Disfarçado (investiga pela identidade civil), Passar Despercebido (indetectável por meios convencionais no Interlúdio) e Reconectar-se (bônus de Determinação = Tier + 1 até gastar ou fim da Edição)." }
];
