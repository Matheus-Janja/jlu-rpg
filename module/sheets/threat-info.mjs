/** Resumos das habilidades padrão de Arquétipos de Ameaça e das Táticas Vilanescas (Capítulo 10). */
const s = (name, text, extra = {}) => ({ name, text, ...extra });

export const THREAT_ARCHETYPE_INFO = {
  brutamonte: { specials: [s("Força Implacável", "A primeira rolagem de Dano em cada Turno é feita com Vantagem.")] },
  capanga: { specials: [s("Vida Bandida", "Cai ao sofrer qualquer Dano."), s("Direto ao Ponto", "Apenas uma Ação por Turno.")] },
  chefao: { specials: [s("Ação de Chefão", "Realiza 1 Ação ao final do Turno de cada Herói.")] },
  furtivo: { specials: [s("Golpe Furtivo", "+1 Dado de Dano contra alvo desprevenido."), s("Sombra Silenciosa", "Vantagem em Agilidade para se esgueirar.")] },
  general: { specials: [s("Movimento Tático", "No início do Turno, move um aliado 1 de Alcance."), s("Quem Te Deixou Descansar?", "1×/Edição, um aliado (não Capanga) em K.O. desmarca a Condição.")] },
  genio: { specials: [s("Tudo Como Planejado", "1×/Cena, anula um Ataque contra ele."), s("Conhecimento Prático", "No início da Cena ganha uma habilidade de qualquer Conhecimento.")] },
  gigante: { specials: [s("Passos Titânicos", "Move duas Zonas por Ação de Movimento."), s("Pisotear", "1×/Rodada, 2 Ações: Integridade −1."), s("Resistência de Gigante", "Vantagem contra ser derrubado ou movido.")] },
  grupo: { specials: [s("Em Todo Lugar", "Ocupa uma área; Determinação ×3/×4/×5/×10."), s("Saraivada de Golpes", "Ataques atingem todos na área."), s("Dano Grupal", "Acima da metade da Determinação, Dado de Dano um passo acima (automático)."), s("Baixas na Linha de Frente", "A cada metade perdida, a área cai uma categoria.")] },
  "monstro-imortal": { specials: [s("Não Fica no Chão", "Na primeira vez que cai em K.O. no Combate, levanta na próxima Rodada com metade da Determinação.")] },
  predador: { specials: [s("Marcado para Morrer", "No início da Cena marca um alvo: Vantagem nos Ataques contra ele.")] },
  vilao: { specials: [s("Vilão", "1 Ação extra ao final do Turno de cada Herói."), s("Duro na Queda", "Caixas de Condição = 2 + 1 por Herói (máx. 10).")] }
};

export const VILLAIN_TACTICS = [
  s("Capanga Descartável", "Um Capanga Próximo recebe um Ataque no lugar do Vilão."),
  s("Carta na Manga", "Revela que trazia a fraqueza de um Herói."),
  s("Chamar Reforços", "5 de Determinação: chega um Grupo de Capangas (1×/Cena).", { det: -5 }),
  s("Desastre Vilanesco", "Caos no ambiente: o Editor cria um Relógio do Juízo Final."),
  s("Escudo Vivo", "Com civis Próximos, Heróis têm Desvantagem contra o Vilão até resgatá-los."),
  s("Golpe Baixo", "Ao errar, 3 de Determinação: refaz o Ataque.", { det: -3 }),
  s("Jogos Mentais", "3 de Determinação: um Herói faz Teste Oposto de Mente contra o Espírito do Vilão ou fica Assustado.", { det: -3 }),
  s("Monólogo Vilanesco", "Recupera toda a Determinação.", { det: "all" }),
  s("Risada Maligna", "Remove 1 Condição e todos os Status; Heróis Próximos resistem com Espírito ou ficam Assustados."),
  s("Saída Estratégica", "Gasta toda a Determinação restante para fugir.")
];
