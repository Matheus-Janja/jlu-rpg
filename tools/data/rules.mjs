// Regras Rápidas (resumos próprios para consulta na mesa; não reproduzem o texto do livro).
const ul = items => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;

export default [
  {
    name: "Regras Rápidas", pages: [
      ["Testes e Tensão", `<p>Role <b>d20 + Atributo</b> contra a <b>Tensão</b>. Vantagem: role 2d20 e fique com o maior; Desvantagem: com o menor. Elas se anulam 1 a 1; cada Vantagem extra vale +2 e cada Desvantagem extra −2.</p>
        ${ul(["<b>Página Dupla</b>: 20 natural (alcançando a Tensão) ou superar a Tensão em 10+. Em Ataques, dobra os dados de Dano.",
          "<b>Corte Editorial</b>: 1 natural ou ficar 10+ abaixo da Tensão. O Editor impõe um Status ou complicação.",
          "<b>Quase!</b>: depois de rolar, gaste Determinação 1 a 1 para alcançar a Tensão. Num Corte Editorial, só dá para subir até Fracasso simples (o botão no chat faz a conta).",
          "<b>Teste Oposto</b>: os dois rolam; maior vence; empate rola de novo."])}
        <table><tr><th>Tier</th><th>Rotineiro</th><th>Desafiador</th><th>Difícil</th><th>Heroico</th><th>Impossível</th></tr>
        <tr><td>D</td><td>12</td><td>15</td><td>18</td><td>21</td><td>26</td></tr><tr><td>C</td><td>15</td><td>18</td><td>21</td><td>24</td><td>28</td></tr>
        <tr><td>B</td><td>18</td><td>21</td><td>24</td><td>27</td><td>31</td></tr><tr><td>A</td><td>21</td><td>25</td><td>29</td><td>33</td><td>36</td></tr>
        <tr><td>S</td><td>atrib.+5</td><td>+8</td><td>+10</td><td>+15</td><td>+20</td></tr></table>`],
      ["Tiers e Criação", `<table><tr><th>Tier</th><th>PAX</th><th>Determinação</th><th>Defesa</th><th>Ataque</th><th>Dado</th><th>Atributo</th><th>Poder</th></tr>
        <tr><td>D — Ano Um</td><td>40</td><td>12</td><td>15</td><td>+1</td><td>d6</td><td>+6</td><td>G2</td></tr>
        <tr><td>C — Herói Local</td><td>60</td><td>15</td><td>18</td><td>+2</td><td>d6</td><td>+9</td><td>G3</td></tr>
        <tr><td>B — Titãs</td><td>100</td><td>20</td><td>21</td><td>+3</td><td>d8</td><td>+12</td><td>G4</td></tr>
        <tr><td>A — Melhores do Mundo</td><td>150</td><td>30</td><td>25</td><td>+4</td><td>d8</td><td>+18</td><td>G5</td></tr>
        <tr><td>S — Lendas</td><td>250+</td><td>50</td><td>30</td><td>+5</td><td>d12</td><td>+21</td><td>—</td></tr></table>
        ${ul(["Atributos começam em 0 e sobem de 3 em 3 (5 PAX por +3).",
          "Poderes custam PAX por Grau. Os do Kit da Origem chegam ao limite do Tier e um deles ganha 1 Grau grátis; os de fora custam o dobro e ficam 1 Grau abaixo.",
          "Conhecimento 4 PAX; Traços 4/6/12 PAX; +1 Determinação a cada 2 PAX; Limitações não custam PAX.",
          "Arquétipo: 2 habilidades no Tier D, +1 no B e +1 no S.",
          "Determinação = base do Tier + Espírito + Resistência. Iniciativa = 10 + Agilidade. Ataque = d20 + Precisão + bônus do Tier. Dano = Dado do Tier + Atributo do tipo de Dano."])}`],
      ["Combate", `${ul(["Três Ações por Turno; pode guardar uma para uma Reação (uma por Rodada).",
        "<b>Ataque</b>: Padrão (1 Ação), Concentrado (2 Ações, Vantagem) ou Total (3 Ações, d20 vale 20).",
        "<b>Ataques Múltiplos</b>: −5 cumulativo a cada ataque depois do primeiro, até o seu próximo Turno (a ficha conta sozinha).",
        "À distância contra alvo Adjacente ou além do alcance: Desvantagem.",
        "<b>Esquivar</b> (Reação): soma Agilidade à Defesa. <b>Bloquear</b> (Reação): soma Resistência. Use os botões do cartão de ataque.",
        "Dano: Físico/Elemental corpo a corpo somam Potência; Mágico, Espírito; Psíquico, Mente; Energético, Potência ou Espírito. À distância, Físico/Elemental não somam atributo. RD reduz o Dano.",
        "<b>Dano Letal</b>: declare antes de rolar; dobra os dados; K.O. vira morte.",
        "Inspirar (Espírito) e Táticas (Mente): 1 Ação, uma vez por Rodada, contra a Tensão.",
        "Recuperar-se: 1 a 3 Ações, uma vez por Cena; recupera um Dado de Dano por Ação; conta como ataque.",
        "Movimento: Próximo 1 Ação, Afastado 2, Distante 3."])}`],
      ["Determinação, Condições e Status", `${ul(["Dano tira Determinação. Ao zerar: marque uma Condição e fique Vulnerável; a partir daí, qualquer Dano marca outra Condição, e uma Página Dupla derruba (K.O.).",
        "Você pode marcar uma Condição para ignorar todo o Dano de um ataque (botão Absorver).",
        "Trilha: Cansado → Ferido (Desvantagem em todas as rolagens) → K.O.",
        "Fim de cada Cena: desmarque uma Condição. Interlúdio: recupera toda a Determinação (metade se interrompido).",
        "Status: Abalado, Adormecido, Assustado, Atordoado, Caído, Cego, Confuso, Congelado, Controlado, Enfraquecido, Envenenado, Envolto, Exausto, Imobilizado, Invisível, Lento, Queimado, Sangrando e Vulnerável. Os efeitos de dano por Turno são aplicados automaticamente no início do Turno."])}`],
      ["Pontos de Roteiro e Dado de Crise", `${ul(["Cada Herói começa a Edição com 0 Pontos de Roteiro.",
        "Reviravoltas: Queridinho do Roteiro, Armadura de Roteiro, Reescrever o Roteiro, Aumento de Poder (+1 Grau até o fim da Cena, depois marca uma Condição) e Introduzir um Fato.",
        "Cada Ponto gasto dá 1 Ponto de Edição ao Editor (máx. = nº de jogadores; 1 por Cena).",
        "<b>Dado de Crise</b>: no fim de uma Cena em que Pontos foram gastos, role 1d6; se for menor ou igual ao total gasto na Edição, role na tabela do Dado de Crise. Depois disso, ninguém usa Pontos até a próxima Edição.",
        "O Editor gasta Pontos de Edição em Pitaco do Editor, Contramedida, Revelação Chocante, Monólogo Vilanesco e Táticas Vilanescas."])}`],
      ["Resgate, Catástrofes e Interlúdio", `${ul(["<b>Ação Heroica</b>: 1 Ação; 2 Ações com Vantagem; 3 Ações com d20 = 20.",
        "<b>Relógio do Juízo Final</b> (2/4/6/8 segmentos): Fracasso avança 1, Corte Editorial 2. Ao completar, a Integridade do Local cai 1 (2/4 seg.), 2 (6) ou 3 (8).",
        "<b>Integridade</b> 10 a 1: Intacto, O Primeiro Grito, Início do Caos, Estruturas Danificadas, Interdição, Alerta Vermelho, Crise Urbana, Terra de Ninguém, Cidade Fantasma, Colapso.",
        "<b>Catástrofe</b>: Número-Alvo (Tensão), Valor de Desastre (−1 por sucesso, −3 por Página Dupla; contida em 0), Impacto e Relógio.",
        "Interlúdio: uma ação por Herói (Aprendizado, Coletar Informações, Fabricar, Patrulha, Pesquisa, Reconstrução, Revisar Gravações, Socializar, Trate suas Feridas e as ações de Identidade Pública ou Secreta)."])}`],
      ["Usando o sistema", `${ul(["Crie um Ator do tipo Herói e clique em <b>Criação Guiada</b> no cabeçalho da ficha.",
        "Na aba Poderes, cada habilidade ativa tem um botão <b>Usar</b>: paga a Determinação (com acréscimos do Arquétipo e de Confuso) e executa o ataque, Teste ou efeito.",
        "Marque alvos (T) antes de atacar: o cartão no chat compara com a Defesa de cada um e oferece Esquivar, Bloquear, Aplicar Dano, Metade, Absorver e Status.",
        "Arraste uma habilidade para a barra de macros para criar um atalho.",
        "O Editor abre o <b>Painel do Editor</b> pelo botão de jornal nos controles de token: tipo de Cena, Tensão padrão, Pontos de Edição, Dado de Crise, Relógios e Integridade."])}`]
    ]
  }
];
