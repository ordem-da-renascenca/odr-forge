// ==========================================================================
// ODR FORGE — INVENTÁRIO DO PERSONAGEM (inventario.js)
// Catálogo Oficial do Livro Ordem da Renascença RPG, Modificações, Carga e CRUD
// ==========================================================================

(function initInventarioODR() {
    'use strict';

    // ======================================================================
    // 1. MODIFICAÇÕES OFICIAIS DO LIVRO DE REGRAS ODR (PÁGS. 66–68)
    // ======================================================================
    const ODR_WEAPON_MODS = [
        { nome: 'Obra-prima', preco: 200, efeito: 'Aumenta em 1 passo os dados de dano da arma.' },
        { nome: 'de guerra', preco: 110, efeito: 'Ganha +1D adicional do mesmo tipo de dano.' },
        { nome: 'Certeira', preco: 50, efeito: 'Fornece +2 nos testes de ataque.' },
        { nome: 'Cruel', preco: 60, efeito: 'Fornece +2 nas rolagens de dano.' },
        { nome: 'Maníaca', preco: 90, efeito: 'Dados explosivos não têm o passo diminuído no dano.' },
        { nome: 'Explosiva', preco: 70, efeito: 'Um número abaixo do máximo do dado também explode.' },
        { nome: 'Equilibrada', preco: 70, efeito: '+2 em testes de manobras (desarmar, quebrar etc.).' },
        { nome: 'Maleável', preco: 50, efeito: 'O saque da arma passa a ser ação livre.' },
        { nome: 'Harmonizada', preco: 100, efeito: 'Reduz em -10 Mana o custo de 1 habilidade/magia de ataque.' },
        { nome: 'Abençoada', preco: 150, efeito: '+2d6 de Dano Mágico ao acertar um ataque.' },
        { nome: 'Amaldiçoada', preco: 150, efeito: '+2d6 de Dano Mágico ao acertar um ataque.' },
        { nome: 'Mira implantada', preco: 80, efeito: '+2 na rolagem de ataques à distância.' },
        { nome: 'Tiro ao alvo', preco: 80, efeito: '+3 de dano em armas à distância.' },
        { nome: 'Robusta', preco: 50, efeito: '+5 em testes contra ações de desarmar.' },
        { nome: 'Consertada', preco: 30, efeito: 'Remove 1 condição negativa (não ocupa espaço de modificação).' }
    ];

    const ODR_ARMOR_MODS = [
        { nome: 'Reforçada', preco: 100, efeito: 'Aumenta o bônus de Defesa da armadura em +2.' },
        { nome: 'de guerra', preco: 150, efeito: 'Fornece +3 RD física.' },
        { nome: 'Encantada', preco: 150, efeito: 'Fornece +3 RD mágica contra forças arcanas.' },
        { nome: 'Nobre', preco: 80, efeito: 'Fornece +1 DEF e +1 RD para cada item nobre possuído.' },
        { nome: 'Macabro', preco: 50, efeito: '+2 em testes de intimidação e -2 em diplomacia.' },
        { nome: 'Selada', preco: 50, efeito: '+1 em testes de resistência (apenas armaduras pesadas).' },
        { nome: 'Re-equilibrada', preco: 100, efeito: 'Remove desvantagens impostas por armadura pesada.' },
        { nome: 'Consertada', preco: 70, efeito: 'Remove 1 condição negativa (não ocupa espaço de modificação).' }
    ];

    // ======================================================================
    // 2. CATÁLOGO OFICIAL DO LIVRO DE REGRAS ODR (PÁGS. 48–69)
    // ======================================================================
    const ODR_CATALOG = {
        'Arma': [
            // Armas Simples / Leves Corpo a Corpo (Pág. 48)
            { id: 'w_adaga', grupo: 'Armas Simples Corpo a Corpo', nome: 'Adaga', subtipo: 'Arma simples', dano: '1d6', peso: 1, preco: 30, tipoDano: 'Corte', propriedades: 'Alcance: Corpo/Curto · Arremesso', descricao: 'Lâmina curta, leve e fácil de ocultar. Ideal para combates ravinosos a curta distância ou para ser arremessada rapidamente contra alvos próximos.' },
            { id: 'w_facas_duplas', grupo: 'Armas Simples Corpo a Corpo', nome: 'Facas Duplas', subtipo: 'Arma simples', dano: '1d6+1d4', peso: 1, preco: 55, tipoDano: 'Corte', propriedades: 'Alcance: Corpo · Duas Mãos', descricao: 'Par de lâminas gêmeas balanceadas para golpes rápidos e contínuos utilizando ambas as mãos em combate aproximado.' },
            { id: 'w_martelo_leve', grupo: 'Armas Simples Corpo a Corpo', nome: 'Martelo Leve', subtipo: 'Arma simples', dano: '2d4', peso: 1, preco: 50, tipoDano: 'Impacto', propriedades: 'Alcance: Corpo', descricao: 'Martelo compacto de cabeça metálica maciça, capaz de desferir golpes contundentes firmes sem exigir grande esforço.' },
            { id: 'w_picareta', grupo: 'Armas Simples Corpo a Corpo', nome: 'Picareta', subtipo: 'Arma simples', dano: '1d8+2', peso: 1.5, preco: 70, tipoDano: 'Perfurante', propriedades: 'Alcance: Corpo', descricao: 'Ferramenta de mineração adaptada para a batalha; sua ponta de ferro concentrada atravessa defesas rígidas com brutalidade.' },
            { id: 'w_foice_curta', grupo: 'Armas Simples Corpo a Corpo', nome: 'Foice Curta', subtipo: 'Arma simples', dano: '2d6+2', peso: 1, preco: 80, tipoDano: 'Corte', propriedades: 'Alcance: Corpo', descricao: 'Lâmina curva em formato de crescente que engancha e dilacera o oponente em cortes diagonais velozes.' },
            { id: 'w_bastao', grupo: 'Armas Simples Corpo a Corpo', nome: 'Bastão', subtipo: 'Arma simples', dano: '1d6+2', peso: 1, preco: 60, tipoDano: 'Impacto', propriedades: 'Alcance: Corpo', descricao: 'Cajado reforçado de madeira resistente para combate marcial, versátil para bloqueios e golpes de contusão.' },
            { id: 'w_lanca_simples', grupo: 'Armas Simples Corpo a Corpo', nome: 'Lança', subtipo: 'Arma simples', dano: '2d8', peso: 1, preco: 90, tipoDano: 'Perfurante', propriedades: 'Alcance: Corpo/Curto · Arremesso (2d10+3)', descricao: 'Haste equilibrada com ponta de aço afiada. Pode ser estocada em combate corpo a corpo ou arremessada causando 2d10+3 de dano perfurante.' },
            { id: 'w_clava', grupo: 'Armas Simples Corpo a Corpo', nome: 'Clava', subtipo: 'Arma simples', dano: '2d10', peso: 1.5, preco: 95, tipoDano: 'Impacto / Perfurante', propriedades: 'Alcance: Corpo', descricao: 'Porrete robusto reforçado com cravos de ferro, combinando força esmagadora com perfurações brutais.' },
            { id: 'w_mangual', grupo: 'Armas Simples Corpo a Corpo', nome: 'Mangual', subtipo: 'Arma simples', dano: '2d12', peso: 1.5, preco: 105, tipoDano: 'Impacto / Perfurante', propriedades: 'Alcance: Corpo', descricao: 'Esfera cravada de espinhos presa por corrente a uma empunhadura firme, ganhando impulso devastador para contornar escudos.' },
            { id: 'w_machadinha', grupo: 'Armas Simples Corpo a Corpo', nome: 'Machadinha', subtipo: 'Arma simples', dano: '1d10+2', peso: 1, preco: 80, tipoDano: 'Corte', propriedades: 'Alcance: Corpo', descricao: 'Machado leve de uma mão, ágil e confiável para aventureiros, batedores e guerreiros das montanhas.' },
            { id: 'w_manopla', grupo: 'Armas Simples Corpo a Corpo', nome: 'Manopla', subtipo: 'Arma simples', dano: '+5', peso: 0, preco: 70, tipoDano: 'Impacto', propriedades: 'Alcance: Corpo · Mãos livres (0 Carga)', descricao: 'Proteção articulada de metal pesado sobre os punhos que acrescenta +5 de impacto aos golpes mantendo as mãos livres.' },
            { id: 'w_gladio', grupo: 'Armas Simples Corpo a Corpo', nome: 'Gládio', subtipo: 'Arma simples', dano: '3d4', peso: 0.5, preco: 65, tipoDano: 'Corte', propriedades: 'Alcance: Corpo', descricao: 'Espada curta das arenas imperiais, extremamente leve (0.5 de carga) e letal em estocadas e cortes curtos.' },
            { id: 'w_espada_curta', grupo: 'Armas Simples Corpo a Corpo', nome: 'Espada Curta', subtipo: 'Arma simples', dano: '2d6', peso: 1, preco: 60, tipoDano: 'Corte', propriedades: 'Alcance: Corpo', descricao: 'Arma secundária clássica de aventureiros e ladinos, equilibrada, discreta e fácil de manejar.' },

            // Armas Simples à Distância (Pág. 49)
            { id: 'w_arco_simples', grupo: 'Armas Simples à Distância', nome: 'Arco Simples', subtipo: 'Arma simples à distância', dano: '+1 (soma à flecha)', peso: 1, preco: 50, tipoDano: 'Perfurante', propriedades: 'Alcance: Curto · Duas mãos', descricao: 'Arco leve de madeira flexível para caça e escaramuças em alcance curto. Soma +1 ao dano da flecha utilizada.' },
            { id: 'w_zarabatana', grupo: 'Armas Simples à Distância', nome: 'Zarabatana', subtipo: 'Arma simples à distância', dano: 'Dardo / Veneno', peso: 1, preco: 50, tipoDano: 'Perfurante', propriedades: 'Alcance: Curto · Silenciosa', descricao: 'Tubo silencioso usado para disparar agulhas e dardos embebidos em toxinas ou preparados alquímicos em alcance curto.' },
            { id: 'w_besta_leve', grupo: 'Armas Simples à Distância', nome: 'Besta Leve', subtipo: 'Arma simples à distância', dano: '+2 (soma à munição)', peso: 1, preco: 60, tipoDano: 'Perfurante', propriedades: 'Alcance: Curto', descricao: 'Besta compacta com gatilho mecânico confiável. Acrescenta +2 ao dano do virote/flecha disparado.' },
            { id: 'w_funda', grupo: 'Armas Simples à Distância', nome: 'Funda', subtipo: 'Arma simples à distância', dano: '+1d4', peso: 1, preco: 50, tipoDano: 'Perfurante', propriedades: 'Alcance: Curto · Duas mãos', descricao: 'Tira de couro trançado usada para girar e arremessar projéteis em alta velocidade contra oponentes próximos.' },

            // Armas Marciais Corpo a Corpo (Pág. 49)
            { id: 'w_rapieira', grupo: 'Armas Marciais Corpo a Corpo', nome: 'Rapieira', subtipo: 'Arma marcial', dano: '2d8+2', peso: 1, preco: 90, tipoDano: 'Perfurante', propriedades: 'Alcance: Corpo', descricao: 'A rapieira é uma espada longa, fina e leve, criada para duelos e defesa pessoal. Ela se destaca por focar em golpes de ponta (estocadas) e por ter uma guarda de proteção muito enfeitada para a mão. É uma arma de um golpe e uma derrota, usuários de rapieiras tendem a ser extremamente ágeis e traiçoeiros, uma arma que perfura pode ser menos convencional que uma que corta para todos os lados, mas se estiver nas mãos certas, você nem saberá de onde foi atingido.' },
            { id: 'w_espada_longa', grupo: 'Armas Marciais Corpo a Corpo', nome: 'Espada Longa', subtipo: 'Arma marcial', dano: '2d8+4', peso: 1.5, preco: 100, tipoDano: 'Corte', propriedades: 'Alcance: Corpo', descricao: 'A espada tradicional dos cavaleiros e guerreiros da Trindade Reinal, com lâmina reta de dois gumes e ótimo poder de corte.' },
            { id: 'w_katana', grupo: 'Armas Marciais Corpo a Corpo', nome: 'Katana', subtipo: 'Arma marcial', dano: '2d10', peso: 1, preco: 80, tipoDano: 'Corte', propriedades: 'Alcance: Corpo', descricao: 'Espada oriental levemente curvada de fio único impecável, favorita dos praticantes da postura Kyokui pela precisão mortal.' },
            { id: 'w_kunai', grupo: 'Armas Marciais Corpo a Corpo', nome: 'Kunai', subtipo: 'Arma marcial', dano: '1d6', peso: 0.5, preco: 40, tipoDano: 'Perfurante', propriedades: 'Alcance: Corpo/Curto', descricao: 'Lâmina tática pontiaguda com anel no pomo, pesando apenas 0.5 de carga e perfeita para assassinatos furtivos ou arremessos.' },
            { id: 'w_glaive', grupo: 'Armas Marciais Corpo a Corpo', nome: 'Glaive', subtipo: 'Arma marcial', dano: '1d12', peso: 1, preco: 65, tipoDano: 'Impacto / Perfurante', propriedades: 'Alcance: Corpo · Versátil (1d12+1d8)', descricao: 'Arma de haste coroada por uma lâmina larga; permite ataques amplos e pode ser empunhada de modo versátil para causar 1d12+1d8.' },
            { id: 'w_alabarda', grupo: 'Armas Marciais Corpo a Corpo', nome: 'Alabarda', subtipo: 'Arma marcial', dano: '1d10+2', peso: 1, preco: 85, tipoDano: 'Corte / Perfurante', propriedades: 'Alcance: Corpo · Pesado, Versátil (2d10+2)', descricao: 'Combina lâmina de machado e ponta de lança numa longa haste militar. Empunhada com duas mãos (Versátil), atinge 2d10+2 de dano.' },
            { id: 'w_machado_batalha', grupo: 'Armas Marciais Corpo a Corpo', nome: 'Machado de Batalha', subtipo: 'Arma marcial', dano: '2d12', peso: 1, preco: 140, tipoDano: 'Corte', propriedades: 'Alcance: Corpo · Versátil (2d12+2d8)', descricao: 'Machado de guerra balanceado para decepar escudos e armaduras; no modo Versátil alcança 2d12+2d8 de dano cortante.' },
            { id: 'w_lanca_marcial', grupo: 'Armas Marciais Corpo a Corpo', nome: 'Lança de Guerra', subtipo: 'Arma marcial', dano: '2d10+1d6', peso: 1, preco: 150, tipoDano: 'Perfurante', propriedades: 'Alcance: Corpo/Curto · Versátil (2d10+1d6+10)', descricao: 'Lança militar reforçada de elite, devastadora em investidas e letal quando empunhada em postura Versátil (2d10+1d6+10).' },

            // Armas Marciais à Distância (Pág. 50)
            { id: 'w_arco_longo', grupo: 'Armas Marciais à Distância', nome: 'Arco Longo', subtipo: 'Arma marcial à distância', dano: '+1d6 (soma à flecha)', peso: 1, preco: 90, tipoDano: 'Perfurante', propriedades: 'Alcance: Médio · Duas mãos', descricao: 'Arco alto de alta tensão capaz de perfurar couraças a média distância, somando +1d6 ao dano da flecha.' },
            { id: 'w_besta_mao', grupo: 'Armas Marciais à Distância', nome: 'Besta de Mão', subtipo: 'Arma marcial à distância', dano: '+1d6 (soma à munição)', peso: 1, preco: 80, tipoDano: 'Perfurante', propriedades: 'Alcance: Médio · Duas mãos', descricao: 'Besta tática preferida por caçadores de recompensa e assassinos urbanos, acrescentando +1d6 ao dano do disparo.' },
            { id: 'w_besta_pesada', grupo: 'Armas Marciais à Distância', nome: 'Besta Pesada', subtipo: 'Arma marcial à distância', dano: '+1d8 (soma à munição)', peso: 2, preco: 100, tipoDano: 'Perfurante', propriedades: 'Alcance: Médio · Pesado', descricao: 'Besta robusta com arco de aço temperado e manivela de recarga, somando +1d8 de dano perfurante à munição.' },
            { id: 'w_arco_elfico', grupo: 'Armas Marciais à Distância', nome: 'Arco Élfico', subtipo: 'Arma marcial à distância', dano: '+1d8 (soma à flecha)', peso: 1, preco: 150, tipoDano: 'Perfurante', propriedades: 'Alcance: Longo · Duas mãos', descricao: 'Obra-prima esculpida nas florestas ancestrais élficas; atinge alcance Longo com leveza ímpar e adiciona +1d8 ao dano.' },

            // Armas Especiais (Pág. 50 & Pág. 19)
            { id: 'w_machado_pesado', grupo: 'Armas Especiais', nome: 'Machado Pesado', subtipo: 'Arma especial', dano: '2d12+4', peso: 2, preco: 140, tipoDano: 'Corte', propriedades: 'Alcance: Corpo · Pesado, Crítica', descricao: 'Imenso machado de duas lâminas forjado para partir linhas de frente ao meio, dotado da propriedade Crítica.' },
            { id: 'w_espada_lamina_dupla', grupo: 'Armas Especiais', nome: 'Espada de Lâmina Dupla', subtipo: 'Arma especial', dano: '2d12+2', peso: 1, preco: 100, tipoDano: 'Corte', propriedades: 'Alcance: Corpo · Causa Sangramento Leve', descricao: 'Arma exótica com lâminas gêmeas nas extremidades da empunhadura; seus cortes profundos impõem Sangramento Leve.' },
            { id: 'w_estrela_amanha', grupo: 'Armas Especiais', nome: 'Estrela do Amanhã', subtipo: 'Arma especial', dano: '3d8', peso: 2, preco: 150, tipoDano: 'Impacto / Perfurante', propriedades: 'Alcance: Corpo · Atordoado', descricao: 'Maça pesada cravejada de longas pontas estelares capaz de deixar inimigos atordoados com a violência do impacto.' },
            { id: 'w_espadao', grupo: 'Armas Especiais', nome: 'Espadão', subtipo: 'Arma especial', dano: '2d8', peso: 2, preco: 90, tipoDano: 'Corte', propriedades: 'Alcance: Corpo · Pesado, Versátil (2d10+4)', descricao: 'Montante colossal de aço temperado; quando manejado com potência total (Versátil), desfere golpes de 2d10+4.' },
            { id: 'w_machado_barbaro', grupo: 'Armas Especiais', nome: 'Machado de Guerra Exclusivo (Bárbaro)', subtipo: 'Arma especial', dano: '3d12', peso: 2, preco: 0, tipoDano: 'Corte', propriedades: 'Alcance: Corpo · Herança de Família', descricao: 'Machado de guerra ancestral passado por gerações na linhagem de um Bárbaro. Muito sangue já foi derramado por esta lâmina.' },

            // Armas de Fogo (Pág. 51)
            { id: 'w_pistola_b4', grupo: 'Armas de Fogo', nome: 'Pistola de Barril 4', subtipo: 'Arma de fogo', dano: '3d6', peso: 1, preco: 100, tipoDano: 'Perfurante', propriedades: 'Alcance: Curto · Lenta', descricao: 'Arma de engrenagens e pólvora com tambor de 4 câmaras reforçadas, confiável para gunslingers e rangers.' },
            { id: 'w_pistola_b6', grupo: 'Armas de Fogo', nome: 'Pistola de Barril 6', subtipo: 'Arma de fogo', dano: '4d6', peso: 2, preco: 250, tipoDano: 'Perfurante', propriedades: 'Alcance: Curto · Lenta', descricao: 'Revólver mecânico pesado de 6 câmaras com maior carga de pólvora e poder de parada elevado.' },
            { id: 'w_pistola_b8', grupo: 'Armas de Fogo', nome: 'Pistola de Barril 8', subtipo: 'Arma de fogo', dano: '4d6', peso: 1, preco: 350, tipoDano: 'Perfurante', propriedades: 'Alcance: Curto · Lenta', descricao: 'Engenharia refinada de tambor expandido com liga leve (apenas 1.0 de carga) mantendo 4d6 de dano perfurante.' },
            { id: 'w_canhao_mao', grupo: 'Armas de Fogo', nome: 'Canhão de Mão', subtipo: 'Arma de fogo', dano: '4d12', peso: 2, preco: 300, tipoDano: 'Perfurante', propriedades: 'Alcance: Curto · Lenta', descricao: 'Bacamarte portátil de calibre devastador capaz de estraçalhar armaduras a curta distância com um estrondo ensurdecedor.' },
            { id: 'w_rifle_barril', grupo: 'Armas de Fogo', nome: 'Rifle Barril', subtipo: 'Arma de fogo', dano: '4d8+3', peso: 2, preco: 1000, tipoDano: 'Perfurante', propriedades: 'Alcance: Médio · Lenta', descricao: 'Arma longa raiada de alta precisão para disparos letais a média distância.' },
            { id: 'w_espingarda_rep', grupo: 'Armas de Fogo', nome: 'Espingarda de Repetição', subtipo: 'Arma de fogo', dano: '5d10+5', peso: 3, preco: 1000, tipoDano: 'Perfurante', propriedades: 'Alcance: Médio · Lenta', descricao: 'O ápice da ciência bélica dos engenheiros e gunslingers, disparando rajadas letais de 5d10+5 de dano.' },

            // Cajados Mágicos (Pág. 57)
            { id: 'w_caj_pinheiro', grupo: 'Cajados Mágicos', nome: 'Cajado Corpo de Pinheiro', subtipo: 'Cajado mágico', dano: '1d6', peso: 1, preco: 200, tipoDano: 'Impacto', propriedades: '+3 em Dano de Magias', descricao: 'Cajado entalhado em pinheiro antigo canalizador de mana. Concede +3 de bônus no dano de magias conjuradas.' },
            { id: 'w_caj_fallendan', grupo: 'Cajados Mágicos', nome: 'Cajado Madeira de Fallendan', subtipo: 'Cajado mágico', dano: '1d6', peso: 1.5, preco: 260, tipoDano: 'Impacto', propriedades: '+1 rodada em efeitos de duração', descricao: 'Talhado na madeira mística de Fallendan; todos os efeitos mágicos baseados em rodadas ganham +1 rodada adicional.' },
            { id: 'w_caj_fluxo', grupo: 'Cajados Mágicos', nome: 'Cajado de Fluxo Mágico', subtipo: 'Cajado mágico', dano: '1d6', peso: 1, preco: 260, tipoDano: 'Impacto', propriedades: '+2 em DT de Magias', descricao: 'Estabiliza a trama etérea das conjurações, aumentando em +2 a DT para inimigos resistirem às suas magias.' },
            { id: 'w_caj_bremeriano', grupo: 'Cajados Mágicos', nome: 'Cajado de Aço Bremeriano', subtipo: 'Cajado mágico', dano: '2d6', peso: 2, preco: 300, tipoDano: 'Impacto', propriedades: '+4 em Dano de Magias', descricao: 'Forjado em liga metálica arcana de Breméria; serve tanto para golpes físicos (2d6) quanto para somar +4 no dano mágico.' },
            { id: 'w_caj_alignoria', grupo: 'Cajados Mágicos', nome: 'Cajado de Alignoria', subtipo: 'Cajado mágico', dano: '1d6', peso: 1, preco: 450, tipoDano: 'Impacto', propriedades: '+3 Dano de Magias · +2 em DTs', descricao: 'Relíquia equilibrada dos arcanistas de Alignoria que concede +3 no dano de magias e +2 nas DTs mágicas.' },
            { id: 'w_caj_potencializador', grupo: 'Cajados Mágicos', nome: 'Cajado Potencializador de Espírito', subtipo: 'Cajado mágico', dano: '1d6', peso: 2, preco: 600, tipoDano: 'Impacto', propriedades: '+6 em Dano de Magias', descricao: 'Amplifica intensamente a ressonância espiritual do conjurador, concedendo +6 em dano de magias.' },
            { id: 'w_caj_azelar', grupo: 'Cajados Mágicos', nome: 'Cajado do Meteorito de Azelar', subtipo: 'Cajado mágico', dano: '1d6', peso: 1.5, preco: 600, tipoDano: 'Impacto', propriedades: '+4 em DTs de Magias', descricao: 'Coroado com um fragmento sideral de Azelar que torna os feitiços quase irresistíveis (+4 em DTs).' },
            { id: 'w_caj_manancial', grupo: 'Cajados Mágicos', nome: 'Cajado Energia Manancial', subtipo: 'Cajado mágico', dano: '1d6', peso: 2.5, preco: 900, tipoDano: 'Impacto', propriedades: '+10 em Dano de Magias', descricao: ' Canaliza correntes puras de mana primordial, adicionando impressionantes +10 no dano de suas magias.' },
            { id: 'w_caj_elinor', grupo: 'Cajados Mágicos', nome: 'Cajado do Pedrelogrio de Elinor', subtipo: 'Cajado mágico', dano: '1d6', peso: 2, preco: 900, tipoDano: 'Impacto', propriedades: '+6 em DTs de Magias', descricao: 'Artefato magistral de Elinor que eleva em +6 todas as DTs das magias do portador.' }
        ],

        'Armadura': [
            // Armaduras Leves (Pág. 52)
            { id: 'a_acolchoada', grupo: 'Armaduras Leves', nome: 'Armadura Acolchoada', subtipo: 'Armadura leve', def: '+1', rd: '', peso: 1, preco: 20, propriedades: 'Sem penalidade', descricao: 'Túnica de camadas costuradas de tecido grosso e estopa, oferecendo proteção básica sem restringir a agilidade.' },
            { id: 'a_corselete_couro', grupo: 'Armaduras Leves', nome: 'Corselete de Couro', subtipo: 'Armadura leve', def: '+2', rd: '', peso: 1, preco: 100, propriedades: 'Leve e flexível', descricao: 'Peitoral e ombreiras de couro curtido endurecido em óleo fervente, ideal para batedores, ladinos e arqueiros.' },
            { id: 'a_couro_batido', grupo: 'Armaduras Leves', nome: 'Couro Batido', subtipo: 'Armadura leve', def: '+3', rd: '+1', peso: 1.5, preco: 200, propriedades: 'Reforçada com rebites', descricao: 'Armadura de couro reforçada com rebites metálicos próximos uns aos outros, garantindo +3 de Defesa e +1 de RD.' },
            { id: 'a_cota_malha_leve', grupo: 'Armaduras Leves', nome: 'Cota de Malha (Leve)', subtipo: 'Armadura leve', def: '+3', rd: '+2', peso: 2, preco: 350, propriedades: '-1 em rolagens de Movimento', descricao: 'Camisa de anéis metálicos entrelaçados que amortece lâminas (+3 Def, +2 RD), impondo -1 nas rolagens de Movimento.' },
            { id: 'a_couro_cristalino', grupo: 'Armaduras Leves', nome: 'Couro Cristalino', subtipo: 'Armadura leve', def: '+5', rd: '+5', peso: 1.5, preco: 1500, propriedades: '+1 no atributo Movimento', descricao: 'Traje raro infundido com pó de cristais arcanos: oferece +5 Def, +5 RD e ainda concede +1 no atributo Movimento.' },

            // Armaduras Médias (Pág. 52)
            { id: 'a_gibao_peles', grupo: 'Armaduras Médias', nome: 'Gibão de Peles', subtipo: 'Armadura média', def: '+1', rd: '+1', peso: 2, preco: 100, propriedades: 'Rústica', descricao: 'Conjunto espesso de peles e couros brutos de feras selvagens, muito comum entre druidas, rangers e bárbaros.' },
            { id: 'a_cota_malha_media', grupo: 'Armaduras Médias', nome: 'Cota de Malha (Média)', subtipo: 'Armadura média', def: '+2', rd: '+2', peso: 2, preco: 200, propriedades: 'Equilibrada', descricao: 'Malha metálica completa sobre gambeson acolchoado, proporcionando proteção equilibrada sem penalidade de movimento.' },
            { id: 'a_couraca', grupo: 'Armaduras Médias', nome: 'Couraça', subtipo: 'Armadura média', def: '+3', rd: '+2', peso: 2.5, preco: 300, propriedades: '-1 em rolagens de Movimento', descricao: 'Peitoral de aço forjado que protege os órgãos vitais (+3 Def, +2 RD), impondo -1 nas rolagens de Movimento.' },
            { id: 'a_gladiador', grupo: 'Armaduras Médias', nome: 'Armadura de Gladiador', subtipo: 'Armadura média', def: '+3', rd: '+4', peso: 2.5, preco: 550, propriedades: 'Sem penalidade de Movimento', descricao: 'Conjunto assimétrico das arenas de combate: placas nos pontos críticos garantem +3 Def e +4 RD com total mobilidade.' },
            { id: 'a_bronze', grupo: 'Armaduras Médias', nome: 'Armadura de Bronze', subtipo: 'Armadura média', def: '+5', rd: '+7', peso: 3, preco: 900, propriedades: '-2 em rolagens de Movimento', descricao: 'Armadura maciça de bronze antigo (+5 Def e +7 RD). Seu peso elevado impõe -2 nas rolagens de Movimento.' },

            // Armaduras Pesadas (Pág. 52)
            { id: 'a_cota_talas', grupo: 'Armaduras Pesadas', nome: 'Cota de Talas', subtipo: 'Armadura pesada', def: '+3', rd: '+3 Física', peso: 3, preco: 700, propriedades: '+1 no atributo Corpo', descricao: 'Tiras verticais de aço rebitadas sobre couro grosso; concede +3 Def, +3 RD Física e +1 no atributo Corpo.' },
            { id: 'a_oyoroi', grupo: 'Armaduras Pesadas', nome: 'O-Yoroi', subtipo: 'Armadura pesada', def: '+4', rd: '+4 Fís/Mág', peso: 3, preco: 1000, propriedades: '+1 no atributo Movimento', descricao: 'Armadura laminar ancestral de grandes mestres guerreiros; concede +4 Def, +4 RD Física/Mágica e +1 em Movimento.' },
            { id: 'a_draconico', grupo: 'Armaduras Pesadas', nome: 'Couro Dracônico Cristalino', subtipo: 'Armadura pesada', def: '+5', rd: '+5 Fís/Mág', peso: 3.5, preco: 1700, propriedades: '+1 no atributo Alma/Espírito', descricao: 'Forjada com escamas legítimas de dragão cristalizadas: fornece +5 Def, +5 RD Física e Mágica e +1 em Espírito/Alma.' },

            // Escudos (Pág. 52)
            { id: 'a_escudo_leve', grupo: 'Escudos', nome: 'Escudo Leve', subtipo: 'Escudo', def: '+1', rd: '', peso: 1, preco: 50, qtd: '3 Usos', propriedades: 'Durabilidade: 3 Usos', descricao: 'Broquel ágil preso ao antebraço para aparar golpes rápidos. Possui 3 usos de bloqueio estrutural.' },
            { id: 'a_escudo_grande', grupo: 'Escudos', nome: 'Escudo Grande', subtipo: 'Escudo', def: '+3', rd: '', peso: 2, preco: 150, qtd: '5 Usos', propriedades: 'Durabilidade: 5 Usos', descricao: 'Escudo pesado de madeira ferrada e aço que cobre o tronco inteiro (+3 Def, 5 Usos).' },
            { id: 'a_escudo_corpo', grupo: 'Escudos', nome: 'Escudo de Corpo', subtipo: 'Escudo', def: '', rd: '+3 RD', peso: 2.5, preco: 300, qtd: '10 Usos', propriedades: 'Durabilidade: 10 Usos', descricao: 'Escudo torre pavês para escudeiros de linha de frente, absorvendo impacto direto com +3 RD e 10 Usos.' },
            { id: 'a_escudo_draconico', grupo: 'Escudos', nome: 'Escudo Escamas Dracônicas', subtipo: 'Escudo', def: '+5', rd: '', peso: 2, preco: 500, qtd: '10 Usos', propriedades: 'Durabilidade: 10 Usos', descricao: 'Escudo revestido por escamas dracônicas quase indestrutíveis, fornecendo +5 de Defesa e 10 Usos.' }
        ],

        'Acessório': [
            // Mochilas e Bolsas (Págs. 53–55)
            { id: 'ac_mochila_peq', grupo: 'Mochilas & Armazenamento', nome: 'Mochila Pequena', subtipo: 'Mochila', dano: '+4 espaços', peso: 0, bonusCarga: 4, preco: 30, propriedades: 'Equipada: +4 Carga Máxima', descricao: 'Uma mochila resistente de pano com um bolso frontal. Quando equipada, fornece +4 espaços de inventário na Carga Máxima.' },
            { id: 'ac_mochila_med', grupo: 'Mochilas & Armazenamento', nome: 'Mochila Média', subtipo: 'Mochila', dano: '+7 espaços', peso: 0, bonusCarga: 7, preco: 120, propriedades: 'Equipada: +7 Carga Máxima', descricao: 'Mochila de couro curtido com bolsos laterais reforçados. Quando equipada, fornece +7 espaços de inventário na Carga Máxima.' },
            { id: 'ac_mochila_grd', grupo: 'Mochilas & Armazenamento', nome: 'Mochila Grande', subtipo: 'Mochila', dano: '+10 espaços', peso: 0, bonusCarga: 10, preco: 200, propriedades: 'Equipada: +10 Carga Máxima', descricao: 'Grande mochila de couro com divisórias para longas expedições. Quando equipada, fornece +10 espaços de inventário.' },
            { id: 'ac_mochila_avt', grupo: 'Mochilas & Armazenamento', nome: 'Mochila de Aventureiro', subtipo: 'Mochila', dano: '+15 espaços', peso: 0, bonusCarga: 15, preco: 300, propriedades: 'Equipada: +15 Carga Máxima', descricao: 'Mochila de couro de elite lotada de bolsos e presilhas táticas. Quando equipada, fornece +15 espaços de inventário.' },
            { id: 'ac_aljava_peq', grupo: 'Mochilas & Armazenamento', nome: 'Aljava Pequena', subtipo: 'Armazenamento', dano: 'Até 10 flechas', peso: 2, preco: 50, qtd: '10 flechas', propriedades: 'Flechas guardadas não ocupam espaço', descricao: 'Armazenamento de couro para flechas e virotes. Comporta até 10 flechas sem que elas ocupem espaço extra no inventário.' },
            { id: 'ac_aljava_med', grupo: 'Mochilas & Armazenamento', nome: 'Aljava Média', subtipo: 'Armazenamento', dano: 'Até 20 flechas', peso: 2.5, preco: 100, qtd: '20 flechas', propriedades: 'Flechas guardadas não ocupam espaço', descricao: 'Aljava reforçada para arqueiros; comporta até 20 flechas/virotes sem ocupar espaço extra de inventário.' },
            { id: 'ac_aljava_grd', grupo: 'Mochilas & Armazenamento', nome: 'Aljava Grande', subtipo: 'Armazenamento', dano: 'Até 40 flechas', peso: 3, preco: 200, qtd: '40 flechas', propriedades: 'Flechas guardadas não ocupam espaço', descricao: 'Aljava de campanha militar; comporta até 40 flechas/virotes sem ocupar espaço adicional no inventário.' },
            { id: 'ac_algibeira_peq', grupo: 'Mochilas & Armazenamento', nome: 'Algibeira Pequena', subtipo: 'Armazenamento', dano: 'Dardos / Ervas', peso: 0.5, preco: 30, propriedades: 'Bolsa de cinto', descricao: 'Bolsa compacta de cinto própria para guardar dardos de zarabatana, reagentes ou ervas medicinais.' },
            { id: 'ac_algibeira_grd', grupo: 'Mochilas & Armazenamento', nome: 'Algibeira Grande', subtipo: 'Armazenamento', dano: 'Dardos / Ervas', peso: 1, preco: 100, propriedades: 'Bolsa de cinto reforçada', descricao: 'Bolsa espaçosa presa ao cinturão para acesso rápido a dardos de zarabatana, frascos ou ervas.' },

            // Grimórios (Págs. 58–59)
            { id: 'ac_grim_agretite', grupo: 'Grimórios Arcanos', nome: 'Grimório da Absorção de Agretite', subtipo: 'Grimório', dano: '-10 custo de Mana', peso: 1, preco: 250, qtd: '4 Magias', propriedades: 'Suporta 4 magias', descricao: 'Diminui o custo de Mana de todas as magias armazenadas em suas páginas em -10. Suporta até 4 magias.' },
            { id: 'ac_grim_potenc', grupo: 'Grimórios Arcanos', nome: 'Grimório Potencializador', subtipo: 'Grimório', dano: '+1d10 Dano Mágico', peso: 1, preco: 250, qtd: '4 Magias', propriedades: 'Suporta 4 magias', descricao: 'Aumenta o dano das magias ofensivas armazenadas em +1d10. Suporta até 4 magias.' },
            { id: 'ac_grim_habitar', grupo: 'Grimórios Arcanos', nome: 'Grimório do Habitar', subtipo: 'Grimório', dano: '+1d6 em Curas', peso: 1, preco: 150, qtd: '4 Magias', propriedades: 'Suporta 4 magias', descricao: 'Aumenta a cura de magias curandeiras armazenadas em +1d6. Suporta até 4 magias.' },
            { id: 'ac_grim_redoma', grupo: 'Grimórios Arcanos', nome: 'Grimório da Redoma', subtipo: 'Grimório', dano: '10 / 5 / 3 RD Mágico', peso: 1, preco: 200, propriedades: 'Proteção passiva em combate', descricao: 'Fornece 10 de RD Mágico na 1ª rodada, 5 na 2ª rodada e 3 pelo resto do combate.' },
            { id: 'ac_grim_feith', grupo: 'Grimórios Arcanos', nome: 'Grimório das Páginas de Feith', subtipo: 'Grimório', dano: '+20 Mana/rodada', peso: 1, preco: 220, propriedades: 'Regeneração contínua', descricao: 'Recupera 20 pontos de Mana por rodada enquanto empunhado pelo conjurador.' },
            { id: 'ac_grim_escuridao', grupo: 'Grimórios Arcanos', nome: 'Grimório Essência de Escuridão', subtipo: 'Grimório', dano: '+3 DT Magias Negras', peso: 1, preco: 300, qtd: '5 Magias', propriedades: 'Suporta 5 magias', descricao: 'Fornece +3 na DT de todas as magias negras armazenadas em suas páginas. Suporta 5 magias.' },
            { id: 'ac_grim_maleaveis', grupo: 'Grimórios Arcanos', nome: 'Grimório de Folhas Maleáveis', subtipo: 'Grimório', dano: '+2d6 Dano Mágico', peso: 1, preco: 380, qtd: '7 Magias', propriedades: 'Suporta 7 magias', descricao: 'Aumenta o dano de magias armazenadas em +2d6. Comporta até 7 magias.' },
            { id: 'ac_grim_salvavidas', grupo: 'Grimórios Arcanos', nome: 'Grimório Salva-vidas', subtipo: 'Grimório', dano: '+10 em Curas', peso: 1, preco: 350, qtd: '5 Magias', propriedades: 'Suporta 5 magias', descricao: 'Fornece +10 na cura em magias curandeiras armazenadas. Suporta até 5 magias.' },
            { id: 'ac_grim_linndelorf', grupo: 'Grimórios Arcanos', nome: 'Grimório dos Lamentos de Linndelorf', subtipo: 'Grimório', dano: '+1 rodada duração', peso: 1, preco: 260, qtd: '6 Magias', propriedades: 'Suporta 6 magias', descricao: 'Magias de duração armazenadas ganham +1 na rolagem de rodadas. Suporta 6 magias.' },
            { id: 'ac_grim_fidelidade', grupo: 'Grimórios Arcanos', nome: 'Grimório da Fidelidade', subtipo: 'Grimório', dano: '4ª magia Ação Livre', peso: 1, preco: 310, qtd: '7 Magias', propriedades: 'Suporta 7 magias', descricao: 'Ao lançar 3 magias armazenadas neste grimório seguidas, a 4ª magia será conjurada como Ação Livre.' },
            { id: 'ac_grim_arcano', grupo: 'Grimórios Arcanos', nome: 'Grimório Arcano', subtipo: 'Grimório', dano: '+2d10 Magias Arcanas', peso: 1, preco: 300, qtd: '6 Magias', propriedades: 'Suporta 6 magias', descricao: 'Fornece +2d10 no dano em magias arcanas armazenadas. Suporta 6 magias.' },
            { id: 'ac_grim_dolor', grupo: 'Grimórios Arcanos', nome: 'Grimório do Sentimento Dolor', subtipo: 'Grimório', dano: '+2d10 Magias Negras', peso: 1, preco: 300, qtd: '6 Magias', propriedades: 'Suporta 6 magias', descricao: 'Fornece +2d10 no dano em magias negras armazenadas. Suporta 6 magias.' },
            { id: 'ac_grim_jonfin', grupo: 'Grimórios Arcanos', nome: 'Grimório Esmeralda Radiante de Jonfin', subtipo: 'Grimório', dano: '+2d10 Magias Druidas', peso: 1, preco: 300, qtd: '6 Magias', propriedades: 'Suporta 6 magias', descricao: 'Fornece +2d10 no dano de magias druidas armazenadas. Suporta 6 magias.' },
            { id: 'ac_grim_elemental', grupo: 'Grimórios Arcanos', nome: 'Grimório Elemental', subtipo: 'Grimório', dano: '+5 Magias Elementais', peso: 1, preco: 200, qtd: '7 Magias', propriedades: 'Suporta 7 magias', descricao: 'Fornece +5 no dano em magias elementais armazenadas. Suporta 7 magias.' },
            { id: 'ac_grim_mjolnir', grupo: 'Grimórios Arcanos', nome: 'Grimório da Madeira de Mjolnir', subtipo: 'Grimório', dano: 'Desvantagem no alvo', peso: 1, preco: 220, qtd: '6 Magias', propriedades: 'Suporta 6 magias', descricao: 'Magias armazenadas que permitem tentativa de escape do inimigo impõem desvantagem no teste do alvo.' },
            { id: 'ac_grim_reativo', grupo: 'Grimórios Arcanos', nome: 'Grimório Reativo', subtipo: 'Grimório', dano: 'Contra-ataque 1/1d10', peso: 1, preco: 235, qtd: '4 Magias', propriedades: 'Suporta 4 magias', descricao: 'Magias armazenadas têm chance (1 em 1d10) de ativarem como contra-ataque sem gastar ação ou reação.' },
            { id: 'ac_grim_manticora', grupo: 'Grimórios Arcanos', nome: 'Grimório Ferrão de Manticora', subtipo: 'Grimório', dano: '2x dados (3 magias)', peso: 1, preco: 600, qtd: '10 Magias', propriedades: 'Custo de Mana dobrado nas 3 primeiras', descricao: 'Duplica os dados de dano das primeiras 3 magias armazenadas lançadas, dobrando também o custo de Mana.' },
            { id: 'ac_grim_freya', grupo: 'Grimórios Arcanos', nome: 'Grimório das Lágrimas de Freya', subtipo: 'Grimório', dano: '+4d6 Cura / Salvar morte', peso: 1, preco: 600, qtd: '7 Magias', propriedades: 'Suporta 7 magias', descricao: 'Concede bônus de 1 rodada acima ao testar para salvar alguém da morte e +4d6 em magias curandeiras armazenadas.' },

            // Bugigangas (Págs. 63–65)
            { id: 'ac_bug_cinetico', grupo: 'Bugigangas & Artefatos', nome: 'Escudo Cinético', subtipo: 'Bugiganga', dano: '+2 RD Física', peso: 1, preco: 0, qtd: '4 Usos', propriedades: '4 Usos antes de danificar', descricao: 'Pequeno apetrecho com sensor de velocidade que detecta golpes físicos vindos na direção do usuário, ativando um escudo local com +2 RD.' },
            { id: 'ac_bug_lumunus', grupo: 'Bugigangas & Artefatos', nome: 'Pingente de Cristal Lúmunus', subtipo: 'Bugiganga', dano: 'Detecta armadilhas mágicas', peso: 1, preco: 0, qtd: '2 Usos', propriedades: '2 Usos antes de danificar', descricao: 'O cristal lúmunos reage brilhando em rosa na presença de magias passivas, permitindo perceber armadilhas mágicas.' },
            { id: 'ac_bug_gargantilha', grupo: 'Bugigangas & Artefatos', nome: 'Gargantilha da Curiosidade', subtipo: 'Bugiganga', dano: 'Revela passagens e loot', peso: 1, preco: 0, qtd: 'Uso Único', propriedades: 'Uso Único', descricao: 'Liga-se à curiosidade do portador: ao colocá-la no pescoço dentro de uma sala, revela passagens secretas ou saques ocultos.' },
            { id: 'ac_bug_chave', grupo: 'Bugigangas & Artefatos', nome: 'Chave Mestra', subtipo: 'Bugiganga', dano: 'Abre qualquer fechadura', peso: 2, preco: 0, qtd: '2 Usos', propriedades: '2 Usos', descricao: 'Encaixa misteriosamente em qualquer fechadura existente, abrindo portas, algemas ou baús trancados.' },
            { id: 'ac_bug_voodoo', grupo: 'Bugigangas & Artefatos', nome: 'Boneco Voodoo', subtipo: 'Bugiganga', dano: 'Rastreamento por DNA', peso: 2, preco: 0, qtd: 'Uso Único', propriedades: 'Uso Único', descricao: 'Artefato de magia negra capaz de rastrear com precisão qualquer pessoa a partir de uma amostra colocada sobre ele.' },
            { id: 'ac_bug_relogio', grupo: 'Bugigangas & Artefatos', nome: 'Relógio de Bolso Desnecessariamente Grande', subtipo: 'Bugiganga', dano: 'Força Descanso Curto', peso: 3, preco: 0, qtd: 'Uso Único', propriedades: 'Uso Único', descricao: 'O tempo é o que você acredita que ele é. Olhando este enorme relógio quebrado, você pode forçar uma ação de interlúdio de descanso curto.' },
            { id: 'ac_bug_hipogrifo', grupo: 'Bugigangas & Artefatos', nome: 'Pena de Hipogrifo', subtipo: 'Bugiganga', dano: 'Atrai animal mágico', peso: 1, preco: 0, qtd: 'Uso Único', propriedades: '10% raro · 5% lendário · 2% místico', descricao: 'Exala um aroma irresistível para criaturas mágicas quando deixada em local calmo.' },
            { id: 'ac_bug_espelho', grupo: 'Bugigangas & Artefatos', nome: 'Fragmento de Espelho do Oblívio', subtipo: 'Bugiganga', dano: 'Copia item por 1 cena', peso: 2, preco: 0, qtd: 'Uso Único', propriedades: 'Exceto itens lendários', descricao: 'Espelha e duplica qualquer item não lendário (arma, poção ou bugiganga) durante 1 cena inteira.' },
            { id: 'ac_bug_binoculo', grupo: 'Bugigangas & Artefatos', nome: 'Binóculo Intelectual', subtipo: 'Bugiganga', dano: '+5 em Investigação', peso: 1, preco: 0, qtd: 'Uso Único', propriedades: 'Frágil · Uso Único', descricao: 'Concede +5 em testes durante uma cena de investigação, embora seja frágil após o uso.' },
            { id: 'ac_bug_relicario', grupo: 'Bugigangas & Artefatos', nome: 'Relicário Vazio', subtipo: 'Bugiganga', dano: 'Guarda item (+1 uso)', peso: 1, preco: 0, qtd: 'Uso Único', propriedades: 'Peso ajusta ao da bugiganga guardada', descricao: 'Guarda outra bugiganga (ou até uma espada) com traços dimensionais, preservando-a e concedendo +1 uso a ela.' },
            { id: 'ac_bug_botas', grupo: 'Bugigangas & Artefatos', nome: 'Botas de Exploração', subtipo: 'Acessório', dano: '+1 Deslocamento', peso: 1, preco: 0, qtd: 'Ilimitado', propriedades: 'Efeito passivo ilimitado', descricao: 'Botas reforçadas encantadas para terrenos hostis; concedem permanentemente +1 de deslocamento ao usuário.' },
            { id: 'ac_bug_perolado', grupo: 'Bugigangas & Artefatos', nome: 'Perolado Falso', subtipo: 'Bugiganga', dano: 'Enganar mercadores', peso: 0.5, preco: 0, qtd: 'Uso Único', propriedades: 'Exige teste de Espírito (-5 Karma)', descricao: 'Moeda falsificada para enganar vendedores mediante teste de Espírito referido à persuasão (custa Karma se usado ou descoberto).' },

            // Elementos de Treino (Pág. 69)
            { id: 'ac_tr_livro', grupo: 'Elementos de Treino', nome: 'Livro Didático', subtipo: 'Item de treino', dano: '-1 ponto no treino (7 ações)', peso: 1, preco: 50, propriedades: 'Interlúdio', descricao: 'Encurta o treino geral em 1 ponto, exigindo somente 7 ações de treino para concluir.' },
            { id: 'ac_tr_pesos', grupo: 'Elementos de Treino', nome: 'Pesos de Treino', subtipo: 'Item de treino', dano: 'Treino de Corpo (7 ações)', peso: 2, preco: 60, propriedades: 'Interlúdio', descricao: 'Encurta o treino de Corpo em 1 ponto, exigindo somente 7 ações de treino.' },
            { id: 'ac_tr_conhecimento', grupo: 'Elementos de Treino', nome: 'Livros de Conhecimento Geral', subtipo: 'Item de treino', dano: 'Treino de Mente (7 ações)', peso: 1, preco: 60, propriedades: 'Interlúdio', descricao: 'Encurta o treino de Mente em 1 ponto, exigindo somente 7 ações de treino.' },
            { id: 'ac_tr_botas', grupo: 'Elementos de Treino', nome: 'Botas Confortáveis', subtipo: 'Item de treino', dano: 'Treino de Movimento (7 ações)', peso: 1, preco: 60, propriedades: 'Interlúdio', descricao: 'Encurta o treino de Movimento em 1 ponto, exigindo somente 7 ações de treino.' },
            { id: 'ac_tr_incensos', grupo: 'Elementos de Treino', nome: 'Incensos de Meditação', subtipo: 'Item de treino', dano: 'Treino de Espírito (7 ações)', peso: 0.5, preco: 60, propriedades: 'Interlúdio', descricao: 'Encurta o treino de Espírito/Alma em 1 ponto, exigindo somente 7 ações de treino.' },
            { id: 'ac_tr_madeira', grupo: 'Elementos de Treino', nome: 'Arma de Madeira', subtipo: 'Item de treino', dano: 'Treino de Proficiência (9 ações)', peso: 1, preco: 60, propriedades: 'Interlúdio', descricao: 'Encurta o treino de proficiência marcial em 1 ponto, exigindo somente 9 ações de treino.' },
            { id: 'ac_tr_boneco', grupo: 'Elementos de Treino', nome: 'Boneco de Treino', subtipo: 'Item de treino', dano: 'Treino de Proficiência (9 ações)', peso: 2, preco: 60, propriedades: 'Interlúdio', descricao: 'Encurta o treino de proficiência em 1 ponto, exigindo somente 9 ações de treino.' }
        ],

        'Munição': [
            // Munição Oficial (Pág. 51)
            { id: 'm_flecha_madeira', grupo: 'Flechas & Virotes', nome: 'Flecha de Madeira', subtipo: 'Munição', dano: '1d6', peso: 1, preco: 15, qtd: '10x', tipoDano: 'Perfurante', propriedades: 'Pacote com 10 unidades', descricao: 'Feixe com 10 flechas tradicionais de haste de madeira e ponta afiada. Causam 1d6 de dano base + bônus do arco/besta.' },
            { id: 'm_flecha_pedra', grupo: 'Flechas & Virotes', nome: 'Flecha de Pedra', subtipo: 'Munição', dano: '1d8', peso: 1, preco: 25, qtd: '10x', tipoDano: 'Perfurante', propriedades: 'Pacote com 10 unidades', descricao: 'Feixe com 10 flechas de ponta lascada em pedra rígida, elevando o dano base para 1d8.' },
            { id: 'm_flecha_aco', grupo: 'Flechas & Virotes', nome: 'Flecha de Aço', subtipo: 'Munição', dano: '1d10+2', peso: 1.5, preco: 40, qtd: '8x', tipoDano: 'Perfurante', propriedades: 'Pacote com 8 unidades', descricao: 'Conjunto de 8 flechas militares com pontas forjadas em aço temperado para penetrar armaduras (1d10+2).' },
            { id: 'm_flecha_harpina', grupo: 'Flechas & Virotes', nome: 'Flecha Harpina', subtipo: 'Munição', dano: '2d8+3', peso: 1, preco: 55, qtd: '5x', tipoDano: 'Perfurante', propriedades: 'Pacote com 5 unidades', descricao: 'Conjunto de 5 flechas farpadas aerodinâmicas com penas especiais, causando 2d8+3 de dano perfurante.' },
            { id: 'm_flecha_obsidiana', grupo: 'Flechas & Virotes', nome: 'Flecha Obsidiana', subtipo: 'Munição', dano: '2d12', peso: 2, preco: 60, qtd: '5x', tipoDano: 'Perfurante', propriedades: 'Pacote com 5 unidades', descricao: 'Conjunto de 5 flechas letais de vidro vulcânico negro extremamente cortante, causando 2d12 de dano.' },
            { id: 'm_bala_pistola', grupo: 'Munição de Pólvora', nome: 'Bala de Pistola', subtipo: 'Munição de fogo', dano: 'Dano da arma', peso: 0.5, preco: 15, qtd: '1x', tipoDano: 'Perfurante', propriedades: 'Cartucho de pólvora para pistolas', descricao: 'Munição calibrada com carga de pólvora para Pistolas de Barril e Canhão de Mão.' },
            { id: 'm_bala_rifle', grupo: 'Munição de Pólvora', nome: 'Bala de Rifle', subtipo: 'Munição de fogo', dano: 'Dano da arma', peso: 0.5, preco: 20, qtd: '1x', tipoDano: 'Perfurante', propriedades: 'Cartucho de longo alcance', descricao: 'Projétil de alta velocidade para Rifle Barril e Espingarda de Repetição.' }
        ],

        'Consumível': [
            // Poções de Cura (Pág. 60)
            { id: 'c_cura_peq', grupo: 'Poções de Cura', nome: 'Poção de Cura Pequena', subtipo: 'Poção', dano: 'Cura 1d8+1 PV', peso: 0.5, preco: 5, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 10 M.O', descricao: 'Frasco alquímico rubro que restaura 1d8+1 Pontos de Vida ao ser ingerido (também encerra a condição Enjoado).' },
            { id: 'c_cura_med', grupo: 'Poções de Cura', nome: 'Poção de Cura Média', subtipo: 'Poção', dano: 'Cura 2d12 PV', peso: 0.5, preco: 20, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 30 M.O', descricao: 'Elixir concentrado de flor nascente e energia mágica que restaura 2d12 Pontos de Vida.' },
            { id: 'c_cura_grd', grupo: 'Poções de Cura', nome: 'Poção de Cura Grande', subtipo: 'Poção', dano: 'Cura 2d12+5 PV', peso: 0.5, preco: 25, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 35 M.O', descricao: 'Destilado alquímico enriquecido com cinzas de fogo azul que regenera 2d12+5 Pontos de Vida.' },
            { id: 'c_cura_maior', grupo: 'Poções de Cura', nome: 'Poção de Cura Maior', subtipo: 'Poção', dano: 'Cura 2d20+5 PV', peso: 0.5, preco: 35, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 45 M.O', descricao: 'Poção superior preparada com faísca sólida que fecha feridas graves, restaurando 2d20+5 PV.' },
            { id: 'c_cura_ext', grupo: 'Poções de Cura', nome: 'Poção de Cura Extrema', subtipo: 'Poção', dano: 'Cura 2d20+2d10+5 PV', peso: 0.5, preco: 50, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 60 M.O', descricao: 'Síntese magistral com seiva da árvore do acolhimento que restaura 2d20+2d10+5 PV instantaneamente.' },
            { id: 'c_vitalidade', grupo: 'Poções de Cura', nome: 'Poção de Vitalidade', subtipo: 'Poção', dano: 'Cura 90 PV fixos', peso: 0.5, preco: 100, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 115 M.O', descricao: 'Restaura imediatamente 90 Pontos de Vida fixos, ideal para emergências críticas em batalha.' },
            { id: 'c_lagrimas_ciclope', grupo: 'Poções de Cura', nome: 'Lágrimas de Ciclope', subtipo: 'Poção', dano: 'Cura 1d100 PV', peso: 0.5, preco: 85, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 95 M.O', descricao: 'Raro elixir imprevisível e poderoso que restaura 1d100 Pontos de Vida.' },

            // Poções de Mana (Pág. 60)
            { id: 'c_mana_peq', grupo: 'Poções de Mana', nome: 'Poção de Mana Pequena', subtipo: 'Poção', dano: 'Recupera 20 Mana', peso: 0.5, preco: 15, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 20 M.O', descricao: 'Tônico azulado cintilante que restaura 20 pontos de Mana.' },
            { id: 'c_mana_med', grupo: 'Poções de Mana', nome: 'Poção de Mana Média', subtipo: 'Poção', dano: 'Recupera 40 Mana', peso: 0.5, preco: 20, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 30 M.O', descricao: 'Poção etérea que restaura 40 pontos de Mana ao conjurador.' },
            { id: 'c_mana_grd', grupo: 'Poções de Mana', nome: 'Poção de Mana Grande', subtipo: 'Poção', dano: 'Recupera 60 Mana', peso: 0.5, preco: 35, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 45 M.O', descricao: 'Essência arcana refinada que restaura 60 pontos de Mana.' },
            { id: 'c_mana_maior', grupo: 'Poções de Mana', nome: 'Poção de Mana Maior', subtipo: 'Poção', dano: 'Recupera 90 Mana', peso: 0.5, preco: 50, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 60 M.O', descricao: 'Infusão alquímica intensa que recupera 90 pontos de Mana.' },
            { id: 'c_mana_ext', grupo: 'Poções de Mana', nome: 'Poção de Mana Extrema', subtipo: 'Poção', dano: 'Recupera 120 Mana', peso: 0.5, preco: 65, qtd: '1x', propriedades: 'Ação Padrão · Preço maleável: 75 M.O', descricao: 'Recupera de uma só vez 120 pontos de Mana.' },
            { id: 'c_energia_comp', grupo: 'Poções de Mana', nome: 'Energia Compressa', subtipo: 'Poção', dano: '+50% da Mana Máx.', peso: 0.5, preco: 90, qtd: '1x', propriedades: 'Restaura metade da Mana máxima', descricao: 'Cristal líquido que recupera metade do valor máximo de Mana do personagem imediatamente.' },
            { id: 'c_escama_unicornio', grupo: 'Poções de Mana', nome: 'Escama de Unicórnio', subtipo: 'Relíquia consumível', dano: 'Mana Completa', peso: 0.5, preco: 130, qtd: '1x', propriedades: 'Restaura 100% da Mana', descricao: 'Ingrediente mítico raríssimo que restaura toda a Mana do personagem por completo.' },

            // Poções Diversas & Ervas (Págs. 61–62)
            { id: 'c_longevidade', grupo: 'Poções Especiais & Ervas', nome: 'Poção de Longevidade', subtipo: 'Poção', dano: '+75 PV e +75 Mana', peso: 0.5, preco: 85, qtd: '1x', propriedades: 'Cura híbrida', descricao: 'Restaura simultaneamente 75 Pontos de Vida e 75 de Mana.' },
            { id: 'c_estimulante', grupo: 'Poções Especiais & Ervas', nome: 'Estimulante', subtipo: 'Poção', dano: '+2 rolagens de Corpo', peso: 0.5, preco: 45, qtd: '1x', propriedades: 'Duração: 1 cena', descricao: 'Concede bônus de +2 nas rolagens de Corpo durante uma cena inteira.' },
            { id: 'c_estimulante_forte', grupo: 'Poções Especiais & Ervas', nome: 'Estimulante Forte', subtipo: 'Poção', dano: '+1 atributo Corpo', peso: 0.5, preco: 35, qtd: '1x', propriedades: 'Causa Fatigado após a cena', descricao: 'Fornece +1 ponto direto em Corpo por uma cena, deixando o usuário Fatigado até o próximo descanso.' },
            { id: 'c_revig_peq', grupo: 'Poções Especiais & Ervas', nome: 'Poção Revigorante Pequena', subtipo: 'Poção', dano: 'Descanso curto / -1 P.E', peso: 0.5, preco: 60, qtd: '1x', propriedades: 'Remove 1 Ponto de Exaustão', descricao: 'Concede os benefícios de um descanso curto e remove 1 Ponto de Exaustão.' },
            { id: 'c_revig_grd', grupo: 'Poções Especiais & Ervas', nome: 'Poção Revigorante Grande', subtipo: 'Poção', dano: 'Descanso longo / -2 P.E', peso: 0.5, preco: 100, qtd: '1x', propriedades: 'Remove 2 Pontos de Exaustão', descricao: 'Concede os benefícios de um descanso longo e recupera 2 Pontos de Exaustão.' },
            { id: 'c_seiva_cogumelo', grupo: 'Poções Especiais & Ervas', nome: 'Extrato de Seiva de Cogumelo Vermelho', subtipo: 'Poção', dano: '+1 Ação Padrão', peso: 0.5, preco: 60, qtd: '1x', propriedades: 'Ativa no próximo turno', descricao: 'Acelera os reflexos vitais, fornecendo +1 Ação Padrão adicional no próximo turno.' },
            { id: 'c_ampoula', grupo: 'Poções Especiais & Ervas', nome: 'Ampoula Experimental', subtipo: 'Poção', dano: '+2 em Resistências', peso: 0.5, preco: 80, qtd: '1x', propriedades: 'Duração: 1 cena', descricao: 'Fornece +2 em todos os testes de resistência durante uma cena.' },
            { id: 'c_erva_cura', grupo: 'Poções Especiais & Ervas', nome: 'Erva de Cura', subtipo: 'Erva medicinal', dano: '1d6 a 1d12 PV', peso: 0.5, preco: 10, qtd: '1x', propriedades: 'Mistura (2 ervas, DT10): 2d12 PV', descricao: 'Planta medicinal natural (1 erva: 1d6, 2: 1d10, 3: 1d12; ou misturada com DT 10 Mente para 2d12 PV).' },
            { id: 'c_erva_regen', grupo: 'Poções Especiais & Ervas', nome: 'Erva Regenerativa', subtipo: 'Erva medicinal', dano: 'Estanca sangramento', peso: 0.5, preco: 15, qtd: '1x', propriedades: '3 ervas curam qualquer sangramento', descricao: 'Cura sangramento até nível mediano (ou qualquer sangramento ao combinar 3 unidades).' },
            { id: 'c_erva_imuno', grupo: 'Poções Especiais & Ervas', nome: 'Erva Imunológica', subtipo: 'Erva medicinal', dano: 'Neutraliza venenos', peso: 0.5, preco: 15, qtd: '1x', propriedades: '2 ervas + DT15 cura todos venenos', descricao: 'Cura envenenamentos leves/médios, ou qualquer veneno ao combinar 2 ervas com teste de Mente DT 15.' },

            // Itens Gerais e Kits de Aventura (Págs. 53–56, 65)
            { id: 'c_agua_benta', grupo: 'Itens Gerais & Kits', nome: 'Água Benta', subtipo: 'Item geral', dano: '2d6 Divino (3d8 Trevas)', peso: 1, preco: 50, qtd: '1x', tipoDano: 'Divino', propriedades: 'Arremesso 6m ou área 2m', descricao: 'Com uma ação padrão, espalha em 2m ou arremessa até 6m: causa 2d6 de dano divino (3d8 contra mortos-vivos/criaturas das trevas; x2 em vampiros).' },
            { id: 'c_kit_curandeiro', grupo: 'Itens Gerais & Kits', nome: 'Kit Curandeiro', subtipo: 'Kit utilitário', dano: '2d10 PV · +3 salvar morte', peso: 1, preco: 0, qtd: 'Uso Único', propriedades: 'Uso Único', descricao: 'Maleta médica de emergência: curar alguém fornece 2d10 PV e concede +3 no teste de Mente para tirar um aliado de Morrendo.' },
            { id: 'c_armadilha_floresta', grupo: 'Itens Gerais & Kits', nome: 'Armadilha de Floresta', subtipo: 'Item tático', dano: '1d10 Perfurante (+1d6+1)', peso: 2, preco: 30, qtd: '1x', tipoDano: 'Perfurante', propriedades: 'Escape Corpo DT20 / Desarme Mov DT20', descricao: 'Armadilha de corrente pesada e espinhos. Quem pisar sofre 1d10 perfurante e +1d6+1 ao tentar se mover.' },
            { id: 'c_algemas', grupo: 'Itens Gerais & Kits', nome: 'Algemas', subtipo: 'Item geral', dano: 'Prende alvo (DT25 Corpo)', peso: 1, preco: 20, qtd: '1x', propriedades: 'Inclui chave (DT20 Mov p/ abrir sem chave)', descricao: 'Par de algemas de ferro com chave. Prender exige ação completa e teste oposto de Movimento.' },
            { id: 'c_pe_cabra', grupo: 'Itens Gerais & Kits', nome: 'Pé de Cabra', subtipo: 'Ferramenta', dano: '+5 arrombar (1d6 Impacto)', peso: 2, preco: 50, qtd: '1x', tipoDano: 'Impacto', propriedades: 'Arma improvisada 1d6', descricao: 'Barra de aço pesado que fornece +5 em rolagens para arrombar portas/baús e causa 1d6 de impacto como arma improvisada.' },
            { id: 'c_tocha', grupo: 'Itens Gerais & Kits', nome: 'Tocha', subtipo: 'Iluminação', dano: '1d8 Flamejante (luz 5x5)', peso: 1, preco: 10, qtd: '1x', tipoDano: 'Flamejante', propriedades: 'Dura 6 rodadas / 20 min', descricao: 'Ilumina área 5x5 por 20 minutos (6 rodadas) e pode ser usada como arma improvisada causando 1d8 de dano flamejante.' },
            { id: 'c_lampiao', grupo: 'Itens Gerais & Kits', nome: 'Lampião', subtipo: 'Iluminação', dano: 'Iluminação prolongada', peso: 2, preco: 30, qtd: '1x', propriedades: 'Dura 3x mais que tocha', descricao: 'Lanterna a óleo que dura 3 vezes mais que uma tocha e pode ser acesa ou apagada à vontade.' },
            { id: 'c_oleo', grupo: 'Itens Gerais & Kits', nome: 'Óleo (350ml)', subtipo: 'Item geral', dano: 'Combustível / Condutor', peso: 1, preco: 10, qtd: '1x', propriedades: 'Recarga de lampião ou chamas', descricao: 'Carga de combustível para lampiões, confecção de tochas ou líquido condutor inflamável.' },
            { id: 'c_cantil', grupo: 'Itens Gerais & Kits', nome: 'Cantil', subtipo: 'Sobrevivência', dano: '+1d12 Dano Elétrico no alvo', peso: 1, preco: 20, qtd: '1x', propriedades: 'Hidratação ou combo elétrico (1d2 rodadas)', descricao: 'Guarda água para viagens; pode ser arremessado com ação padrão para aumentar dano elétrico no alvo/área em +1d12 por 1d2 rodadas.' },
            { id: 'c_corda', grupo: 'Itens Gerais & Kits', nome: 'Corda (15m)', subtipo: 'Sobrevivência', dano: '15 metros (DT20 força)', peso: 2, preco: 30, qtd: '1x', propriedades: 'DT15 c/ lâmina ou DT20 força pura', descricao: 'Corda resistente de 15 metros essencial para escaladas, travessias e imobilizações.' },
            { id: 'c_racao', grupo: 'Itens Gerais & Kits', nome: 'Ração de Viagem', subtipo: 'Sobrevivência', dano: 'Alimentação / Exaustão', peso: 1, preco: 10, qtd: '1x', propriedades: 'Ação de alimentação em interlúdio', descricao: 'Refeição conservada com carne, batata, arroz e especiarias para evitar e recuperar Pontos de Exaustão em viagens.' },
            { id: 'c_tenda', grupo: 'Itens Gerais & Kits', nome: 'Tenda', subtipo: 'Sobrevivência', dano: 'Vantagem contra Exaustão', peso: 2, preco: 50, qtd: '2 pessoas', propriedades: 'Abrigo para até 2 pessoas', descricao: 'Tenda de campanha para até duas pessoas; dormir nela concede vantagem no próximo teste contra Pontos de Exaustão.' },
            { id: 'c_fazgueira', grupo: 'Itens Gerais & Kits', nome: 'Fazgueira', subtipo: 'Sobrevivência', dano: 'Acende fogo / tochas', peso: 1.5, preco: 15, qtd: '1x', propriedades: '1 min p/ fogueira ou Mente DT10 p/ tocha', descricao: 'Kit com pederneira, pano banhado em óleo e isqueiro para acender fogueiras e confeccionar tochas.' },
            { id: 'c_frasco', grupo: 'Itens Gerais & Kits', nome: 'Frasco Vazio', subtipo: 'Alquimia', dano: 'Recipiente para poções', peso: 0.5, preco: 5, qtd: '1x', propriedades: 'Uso em Alquimia', descricao: 'Frasco de vidro temperado próprio para armazenar poções, ácidos ou amostras alquímicas.' },
            { id: 'c_kit_crime', grupo: 'Itens Gerais & Kits', nome: 'Kit de Crime', subtipo: 'Kit completo', dano: '10 gazuas, chave mestra, fumaça...', peso: 2, preco: 150, qtd: '1 Kit', propriedades: 'Inclui pé de cabra, corda e 2 bombas de fumaça', descricao: 'Contém pé de cabra, 10 gazuas, 3 rações, corda (15m), 3 fazgueiras, 1 perolado falso, 1 chave mestra e 2 bombas de fumaça.' },
            { id: 'c_kit_andarilho', grupo: 'Itens Gerais & Kits', nome: 'Kit de Andarilho', subtipo: 'Kit completo', dano: 'Mochila média, tenda, bota...', peso: 2, preco: 180, qtd: '1 Kit', propriedades: 'Conjunto de exploração selvagem', descricao: 'Contém 1 mochila média, 1 tenda, 1 lampião, 1 armadilha de floresta, botas de explorador e 5 rações.' },
            { id: 'c_kit_aventureiro', grupo: 'Itens Gerais & Kits', nome: 'Kit de Aventureiro', subtipo: 'Kit completo', dano: 'Mochila peq., tochas, kit cura...', peso: 2, preco: 180, qtd: '1 Kit', propriedades: 'Conjunto clássico de masmorra', descricao: 'Contém 1 mochila pequena, pé de cabra, 5 tochas, 5 rações, 2 fazgueiras, cantil e 1 kit curandeiro.' }
        ]
    };

    // ======================================================================
    // 3. ÍCONES TEMÁTICOS EM ESTILO XILOGRAVURA / NANQUIM (SVG)
    // ======================================================================
    function getCategoryIconSVG(categoria) {
        switch (categoria) {
            case 'Arma':
                // Rapieira / Espada ornamentada apontando para a direita (rotaciona 90° para baixo ao expandir, fiel à referência)
                return {
                    rotatable: true,
                    svg: '<svg viewBox="0 0 64 64" fill="currentColor" shape-rendering="geometricPrecision" aria-hidden="true">' +
                        '<path d="M5,30.5 L12,28.5 L12,35.5 L5,33.5 Z"/>' +
                        '<circle cx="4.5" cy="32" r="2.8"/>' +
                        '<path d="M12,23 C14,17 20,17 21,25 C22,19 26,22 25,29 L59,31.2 L62,32 L59,32.8 L25,35 C26,42 22,45 21,39 C20,47 14,47 12,41 L14.5,39.5 C16,43 18.8,42.5 19.2,36 L12,35.2 L12,28.8 L19.2,28 C18.8,21.5 16,21 14.5,24.5 Z"/>' +
                        '<path d="M18,22 C22,25 23,28 24,30.8 L26.5,30.8 C25.5,26.5 23,22.5 19.5,20 Z"/>' +
                        '<path d="M18,42 C22,39 23,36 24,33.2 L26.5,33.2 C25.5,37.5 23,41.5 19.5,44 Z"/>' +
                        '</svg>'
                };
            case 'Armadura':
                return {
                    rotatable: false,
                    svg: '<svg viewBox="0 0 64 64" fill="currentColor" shape-rendering="geometricPrecision" aria-hidden="true">' +
                        '<path d="M32,7 L51,14 L51,31 C51,44.5 42.5,53.2 32,58 C21.5,53.2 13,44.5 13,31 L13,14 Z M32,12.5 L18,17.8 L18,30.8 C18,41.2 24.5,48.4 32,52.6 C39.5,48.4 46,41.2 46,30.8 L46,17.8 Z"/>' +
                        '<path d="M30.2,17 L33.8,17 L33.8,28.2 L43,28.2 L43,31.8 L33.8,31.8 L33.8,47 L30.2,47 L30.2,31.8 L21,31.8 L21,28.2 L30.2,28.2 Z"/>' +
                        '</svg>'
                };
            case 'Munição':
                return {
                    rotatable: true,
                    svg: '<svg viewBox="0 0 64 64" fill="currentColor" shape-rendering="geometricPrecision" aria-hidden="true">' +
                        '<path d="M6,26 L15,30.2 L45,30.2 L42,25 L59,32 L42,39 L45,33.8 L15,33.8 L6,38 L10,32 Z"/>' +
                        '<path d="M11,25 L18,29.5 L15,29.5 L8,25 Z M11,39 L18,34.5 L15,34.5 L8,39 Z"/>' +
                        '</svg>'
                };
            case 'Consumível':
                return {
                    rotatable: false,
                    svg: '<svg viewBox="0 0 64 64" fill="currentColor" shape-rendering="geometricPrecision" aria-hidden="true">' +
                        '<path d="M25,9 L39,9 L39,14 L36.5,14 L36.5,21.5 L48.5,36.5 C51.8,40.6 50.8,47.5 46.5,51.2 C43.5,53.8 38.8,55 32,55 C25.2,55 20.5,53.8 17.5,51.2 C13.2,47.5 12.2,40.6 15.5,36.5 L27.5,21.5 L27.5,14 L25,14 Z M30.8,14 L30.8,22.8 L19.2,37.4 C17.2,40 17.6,44.6 20.4,47.2 C25.5,44.5 36.5,46.8 43.8,47 C46.4,44.4 46.8,39.9 44.8,37.4 L33.2,22.8 L33.2,14 Z"/>' +
                        '</svg>'
                };
            case 'Acessório':
            default:
                return {
                    rotatable: false,
                    svg: '<svg viewBox="0 0 64 64" fill="currentColor" shape-rendering="geometricPrecision" aria-hidden="true">' +
                        '<path d="M32,8 C38.5,8 43.5,12.5 44.5,18.5 L49,18.5 L49,23 L43.5,23 C41.8,16 37.8,12.5 32,12.5 C26.2,12.5 22.2,16 20.5,23 L15,23 L15,18.5 L19.5,18.5 C20.5,12.5 25.5,8 32,8 Z"/>' +
                        '<path d="M32,20 L47,36 L32,55 L17,36 Z M32,26.5 L22.5,36.2 L32,48.4 L41.5,36.2 Z"/>' +
                        '<circle cx="32" cy="36.5" r="3.8"/>' +
                        '</svg>'
                };
        }
    }

    // ======================================================================
    // 4. ESTADO E PERSISTÊNCIA VINCULADA AO PERSONAGEM (localStorage)
    // ======================================================================
    function getCharacterScope() {
        try {
            const params = new URLSearchParams(window.location.search);
            return params.get('id') || params.get('charId') || params.get('personagem') || 'default';
        } catch (err) {
            return 'default';
        }
    }

    const STORAGE_KEY = 'odr_inventario_v1_' + getCharacterScope();

    function loadInventoryState() {
        const fallback = {
            moedas: 0,
            cargaMaxBase: 14,
            proficiencias: '',
            itens: []
        };
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return fallback;
            return {
                moedas: typeof parsed.moedas === 'number' && !isNaN(parsed.moedas) ? Math.max(0, parsed.moedas) : 0,
                cargaMaxBase: typeof parsed.cargaMaxBase === 'number' && !isNaN(parsed.cargaMaxBase) ? Math.max(0, parsed.cargaMaxBase) : 14,
                proficiencias: typeof parsed.proficiencias === 'string' ? parsed.proficiencias : '',
                itens: Array.isArray(parsed.itens) ? parsed.itens : []
            };
        } catch (err) {
            return fallback;
        }
    }

    let state = loadInventoryState();
    let expandedItemId = null;

    function saveInventoryState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (err) {
            // Ignora falha de quota em navegação privada
        }
    }

    function formatNumber(val) {
        const num = Number(val);
        if (isNaN(num)) return '0';
        return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(1)));
    }

    // ======================================================================
    // 5. ELEMENTOS DO DOM
    // ======================================================================
    const menuBtn = document.getElementById('btn-menu-nav');
    const menuDropdown = document.getElementById('nav-dropdown');
    const btnGoFicha = document.getElementById('btn-go-ficha');

    const inputMoedas = document.getElementById('inv-moedas');
    const spanCargaAtual = document.getElementById('inv-carga-atual');
    const boxCargaAtual = document.getElementById('carga-atual-box');
    const inputCargaMax = document.getElementById('inv-carga-max');
    const boxCargaMax = document.getElementById('carga-max-box');
    const inputProficiencias = document.getElementById('inv-proficiencias');

    const categoryButtons = Array.from(document.querySelectorAll('.cat-btn[data-category]'));
    const emptyStateEl = document.getElementById('inv-empty-state');
    const itemsListEl = document.getElementById('inv-items-list');

    // Modal
    const modalBackdrop = document.getElementById('inv-modal-backdrop');
    const modalKicker = document.getElementById('inv-modal-kicker');
    const modalTitle = document.getElementById('inv-modal-title');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const itemForm = document.getElementById('inv-item-form');

    const catalogPickerBox = document.getElementById('catalog-picker-box');
    const catalogSearchInput = document.getElementById('catalog-search');
    const catalogSelect = document.getElementById('catalog-select');
    const catalogPriceHint = document.getElementById('catalog-price-hint');

    const fieldEditId = document.getElementById('item-edit-id');
    const fieldName = document.getElementById('item-name');
    const fieldCategory = document.getElementById('item-category');
    const fieldSubtype = document.getElementById('item-subtype');
    const fieldDamage = document.getElementById('item-damage');
    const fieldWeight = document.getElementById('item-weight');
    const fieldDmgType = document.getElementById('item-dmg-type');
    const fieldAtkRoll = document.getElementById('item-atk-roll');
    const fieldDef = document.getElementById('item-def');
    const fieldRd = document.getElementById('item-rd');
    const fieldQty = document.getElementById('item-qty');
    const fieldBonusLoad = document.getElementById('item-bonus-load');
    const fieldProperties = document.getElementById('item-properties');
    const fieldMods = document.getElementById('item-mods');
    const fieldDesc = document.getElementById('item-desc');
    const fieldEquipped = document.getElementById('item-equipped');

    const wrapDamage = document.getElementById('field-wrap-dano');
    const labelDamage = document.getElementById('label-item-damage');
    const wrapDmgType = document.getElementById('field-wrap-dmg-type');
    const wrapAtkRoll = document.getElementById('field-wrap-atk-roll');
    const wrapDef = document.getElementById('field-wrap-def');
    const wrapRd = document.getElementById('field-wrap-rd');
    const wrapQty = document.getElementById('field-wrap-qty');
    const wrapBonusLoad = document.getElementById('field-wrap-bonus-load');
    const modsHintEl = document.getElementById('modal-mods-hint');
    const modsChipsEl = document.getElementById('official-mods-chips');

    // Toast
    let toastTimer = null;
    function showToast(msg) {
        const toast = document.getElementById('odr-toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.removeAttribute('hidden');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            toast.setAttribute('hidden', '');
        }, 2500);
    }

    // ======================================================================
    // 6. NAVEGAÇÃO (MENU SUPERIOR + PÍLULA INFERIOR PRESERVANDO URL PARAMS)
    // ======================================================================
    function buildUrlWithParams(targetPage) {
        return targetPage + (window.location.search || '');
    }

    document.querySelectorAll('a[data-keep-query="true"]').forEach(function (link) {
        const baseHref = link.getAttribute('href');
        if (baseHref && window.location.search) {
            link.setAttribute('href', buildUrlWithParams(baseHref));
        }
    });

    if (menuBtn && menuDropdown) {
        menuBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            const isOpen = !menuDropdown.hasAttribute('hidden');
            if (isOpen) {
                menuDropdown.setAttribute('hidden', '');
                menuBtn.setAttribute('aria-expanded', 'false');
            } else {
                menuDropdown.removeAttribute('hidden');
                menuBtn.setAttribute('aria-expanded', 'true');
            }
        });

        document.addEventListener('click', function () {
            menuDropdown.setAttribute('hidden', '');
            menuBtn.setAttribute('aria-expanded', 'false');
        });
    }

    document.querySelectorAll('.seg-tab[data-view]').forEach(function (tab) {
        tab.addEventListener('click', function () {
            const view = tab.getAttribute('data-view');
            if (view === 'inventario') return;

            if (view === 'habilidades') {
                showToast('A aba de Habilidades será habilitada na próxima etapa.');
                return;
            }

            const routeMap = {
                ficha: 'ficha.html',
                magias: 'magias.html'
            };
            if (!routeMap[view]) return;

            saveInventoryState();
            const nextUrl = buildUrlWithParams(routeMap[view]);
            if (typeof window.odrNavigateTo === 'function') {
                window.odrNavigateTo(nextUrl);
            } else {
                window.location.href = nextUrl;
            }
        });
    });

    // ======================================================================
    // 7. CÁLCULO AUTOMÁTICO DE CARGA E SINCRONIZAÇÃO DOS CAMPOS DO TOPO
    // ======================================================================
    function getEquippedBackpackBonus() {
        return state.itens.reduce(function (acc, item) {
            const bonus = Number(item.bonusCarga) || 0;
            if (item.equipado && bonus > 0) {
                return acc + bonus;
            }
            return acc;
        }, 0);
    }

    function calculateCurrentLoad() {
        const sum = state.itens.reduce(function (acc, item) {
            const w = Number(item.peso);
            return acc + (isNaN(w) || w < 0 ? 0 : w);
        }, 0);
        return Number(sum.toFixed(1));
    }

    function renderTopStats() {
        if (inputMoedas && document.activeElement !== inputMoedas) {
            inputMoedas.value = String(state.moedas);
        }
        if (inputProficiencias && document.activeElement !== inputProficiencias) {
            inputProficiencias.value = state.proficiencias;
        }

        const currentLoad = calculateCurrentLoad();
        const bagBonus = getEquippedBackpackBonus();
        const effectiveMax = Number((state.cargaMaxBase + bagBonus).toFixed(1));

        if (spanCargaAtual) {
            spanCargaAtual.textContent = formatNumber(currentLoad);
        }

        if (inputCargaMax && document.activeElement !== inputCargaMax) {
            inputCargaMax.value = formatNumber(effectiveMax);
        }

        const overloaded = currentLoad > effectiveMax;
        if (boxCargaAtual) {
            boxCargaAtual.classList.toggle('is-overloaded', overloaded);
            boxCargaAtual.title = overloaded
                ? 'Sobrecarga! Peso atual (' + formatNumber(currentLoad) + ') acima da Carga Máxima (' + formatNumber(effectiveMax) + ').'
                : 'Carga Atual: ' + formatNumber(currentLoad) + ' de ' + formatNumber(effectiveMax);
        }

        if (boxCargaMax) {
            boxCargaMax.classList.toggle('has-bag-bonus', bagBonus > 0);
            boxCargaMax.title = bagBonus > 0
                ? 'Carga Máxima Total: ' + formatNumber(effectiveMax) + ' (Base: ' + formatNumber(state.cargaMaxBase) + ' + Mochila equipada: +' + formatNumber(bagBonus) + ')'
                : 'Carga Máxima Base: ' + formatNumber(state.cargaMaxBase) + ' (clique para ajustar)';
        }
    }

    if (inputMoedas) {
        inputMoedas.addEventListener('input', function () {
            const parsed = parseInt(inputMoedas.value, 10);
            state.moedas = isNaN(parsed) || parsed < 0 ? 0 : parsed;
            saveInventoryState();
        });
        inputMoedas.addEventListener('blur', function () {
            inputMoedas.value = String(state.moedas);
        });
    }

    if (inputCargaMax) {
        inputCargaMax.addEventListener('change', function () {
            const parsed = parseFloat(inputCargaMax.value);
            const bagBonus = getEquippedBackpackBonus();
            const safeTotal = isNaN(parsed) || parsed < 0 ? 0 : parsed;
            state.cargaMaxBase = Math.max(0, Number((safeTotal - bagBonus).toFixed(1)));
            saveInventoryState();
            renderTopStats();
        });
    }

    if (inputProficiencias) {
        inputProficiencias.addEventListener('input', function () {
            state.proficiencias = inputProficiencias.value;
            saveInventoryState();
        });
    }

    // ======================================================================
    // 8. RENDERIZAÇÃO DA LISTA DE CARDS EXPANSÍVEIS (ACORDEÃO)
    // ======================================================================
    function buildItemStatTags(item) {
        const core = [];
        const extended = [];
        const cat = item.categoria || 'Arma';

        // 1. Classificação / Subtipo sempre como primeiro atributo sublinhado
        core.push(item.subtipo || cat);

        if (cat === 'Arma') {
            if (item.dano) core.push('Dano: ' + item.dano);
            core.push('Peso: ' + formatNumber(item.peso));

            if (item.tipoDano) extended.push('Tipo de dano: ' + item.tipoDano);
            if (item.rolagemAtq) extended.push('Rolagem Atq: ' + item.rolagemAtq);
            if (item.propriedades) extended.push(item.propriedades);
        } else if (cat === 'Armadura') {
            if (item.def) core.push('Def: ' + item.def);
            if (item.rd) core.push('RD: ' + item.rd);
            core.push('Peso: ' + formatNumber(item.peso));

            if (item.qtd) extended.push('Usos: ' + item.qtd);
            if (item.propriedades) extended.push(item.propriedades);
        } else if (cat === 'Munição') {
            if (item.dano) core.push('Dano: ' + item.dano);
            core.push('Peso: ' + formatNumber(item.peso));
            if (item.qtd) core.push('Qtd: ' + item.qtd);

            if (item.tipoDano) extended.push('Tipo de dano: ' + item.tipoDano);
            if (item.propriedades) extended.push(item.propriedades);
        } else if (cat === 'Acessório') {
            if (Number(item.bonusCarga) > 0) {
                core.push('Espaços: +' + formatNumber(item.bonusCarga));
            } else if (item.dano) {
                core.push('Efeito: ' + item.dano);
            }
            core.push('Peso: ' + formatNumber(item.peso));

            if (item.qtd) extended.push('Usos/Suporte: ' + item.qtd);
            if (item.propriedades) extended.push(item.propriedades);
        } else {
            // Consumível / Geral
            if (item.dano) core.push('Efeito: ' + item.dano);
            core.push('Peso: ' + formatNumber(item.peso));

            if (item.qtd) extended.push('Qtd: ' + item.qtd);
            if (item.tipoDano) extended.push('Tipo de dano: ' + item.tipoDano);
            if (item.propriedades) extended.push(item.propriedades);
        }

        return { core: core, extended: extended };
    }

    function toggleCardAccordion(itemId) {
        expandedItemId = (expandedItemId === itemId) ? null : itemId;
        if (!itemsListEl) return;

        Array.from(itemsListEl.querySelectorAll('.inv-card')).forEach(function (card) {
            const isTarget = card.getAttribute('data-id') === expandedItemId;
            card.classList.toggle('is-expanded', isTarget);
            card.setAttribute('aria-expanded', String(isTarget));
        });
    }

    function toggleItemEquipped(itemId) {
        const target = state.itens.find(function (it) { return it.id === itemId; });
        if (!target) return;

        target.equipado = !target.equipado;
        saveInventoryState();
        renderTopStats();

        if (itemsListEl) {
            const card = itemsListEl.querySelector('.inv-card[data-id="' + itemId + '"]');
            if (card) {
                card.classList.toggle('is-equipped', target.equipado);
                const btn = card.querySelector('.inv-equip-btn');
                if (btn) {
                    btn.classList.toggle('is-checked', target.equipado);
                    btn.setAttribute('aria-checked', String(target.equipado));
                    btn.title = target.equipado ? 'Item equipado (clique para desequipar)' : 'Clique para marcar como equipado';
                }
            }
        }
    }

    function removeItem(itemId) {
        const idx = state.itens.findIndex(function (it) { return it.id === itemId; });
        if (idx === -1) return;
        const removedName = state.itens[idx].nome;
        state.itens.splice(idx, 1);
        if (expandedItemId === itemId) expandedItemId = null;
        saveInventoryState();
        renderAll();
        showToast('"' + removedName + '" removido do inventário.');
    }

    function createItemCardElement(item) {
        const isExpanded = expandedItemId === item.id;

        const article = document.createElement('article');
        article.className = 'inv-card' + (isExpanded ? ' is-expanded' : '') + (item.equipado ? ' is-equipped' : '');
        article.setAttribute('data-id', item.id);
        article.setAttribute('aria-expanded', String(isExpanded));

        // Cabeçalho do card
        const header = document.createElement('div');
        header.className = 'inv-card-header';
        header.setAttribute('role', 'button');
        header.setAttribute('tabindex', '0');
        header.setAttribute('aria-label', 'Expandir detalhes de ' + item.nome);

        // Ícone à esquerda
        const iconData = getCategoryIconSVG(item.categoria);
        const iconBox = document.createElement('div');
        iconBox.className = 'inv-card-icon' + (iconData.rotatable ? ' rotatable-icon' : '');
        iconBox.innerHTML = iconData.svg;

        // Resumo central (Nome + Modificações + Atributos sublinhados)
        const summary = document.createElement('div');
        summary.className = 'inv-card-summary';

        const titleRow = document.createElement('div');
        titleRow.className = 'inv-card-title-row';

        const nameEl = document.createElement('span');
        nameEl.className = 'inv-item-name';
        nameEl.textContent = item.nome;
        titleRow.appendChild(nameEl);

        const modsEl = document.createElement('span');
        const cleanMods = (item.modificacoes || '').trim();
        modsEl.className = 'inv-item-mods' + (cleanMods ? ' has-mods' : '');
        if (cleanMods) {
            modsEl.textContent = 'Modificações: ' + cleanMods;
        }
        titleRow.appendChild(modsEl);

        const statsRow = document.createElement('div');
        statsRow.className = 'inv-stats-row';

        const tags = buildItemStatTags(item);
        tags.core.forEach(function (txt) {
            const span = document.createElement('span');
            span.className = 'inv-stat-tag';
            span.textContent = txt;
            statsRow.appendChild(span);
        });
        tags.extended.forEach(function (txt) {
            const span = document.createElement('span');
            span.className = 'inv-stat-tag is-extended';
            span.textContent = txt;
            statsRow.appendChild(span);
        });

        summary.appendChild(titleRow);
        summary.appendChild(statsRow);

        // Checkbox quadrado de Equipado à direita
        const equipWrap = document.createElement('div');
        equipWrap.className = 'inv-equip-wrap';

        const equipBtn = document.createElement('button');
        equipBtn.type = 'button';
        equipBtn.className = 'inv-equip-btn' + (item.equipado ? ' is-checked' : '');
        equipBtn.setAttribute('role', 'checkbox');
        equipBtn.setAttribute('aria-checked', String(Boolean(item.equipado)));
        equipBtn.setAttribute('aria-label', 'Equipar ' + item.nome);
        equipBtn.title = item.equipado ? 'Item equipado (clique para desequipar)' : 'Clique para marcar como equipado';
        equipBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4.5 12.5 9.5 17.5 19.5 6.5"/></svg>';

        equipBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            toggleItemEquipped(item.id);
        });

        equipWrap.appendChild(equipBtn);

        header.appendChild(iconBox);
        header.appendChild(summary);
        header.appendChild(equipWrap);

        header.addEventListener('click', function () {
            toggleCardAccordion(item.id);
        });
        header.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                if (e.target === equipBtn) return;
                e.preventDefault();
                toggleCardAccordion(item.id);
            }
        });

        // Painel expansível (Descrição + Editar / Remover)
        const collapse = document.createElement('div');
        collapse.className = 'inv-card-collapse';

        const collapseInner = document.createElement('div');
        collapseInner.className = 'inv-card-collapse-inner';

        const details = document.createElement('div');
        details.className = 'inv-card-details';

        const descP = document.createElement('p');
        const cleanDesc = (item.descricao || '').trim();
        descP.className = 'inv-card-desc' + (cleanDesc ? '' : ' is-muted');
        descP.textContent = cleanDesc || 'Sem descrição adicional registrada para este item.';

        const footer = document.createElement('div');
        footer.className = 'inv-card-footer';

        const btnEdit = document.createElement('button');
        btnEdit.type = 'button';
        btnEdit.className = 'inv-card-action action-edit';
        btnEdit.textContent = 'Editar';
        btnEdit.addEventListener('click', function (e) {
            e.stopPropagation();
            openEditModal(item);
        });

        const btnRemove = document.createElement('button');
        btnRemove.type = 'button';
        btnRemove.className = 'inv-card-action action-remove';
        btnRemove.textContent = 'Remover';
        btnRemove.addEventListener('click', function (e) {
            e.stopPropagation();
            removeItem(item.id);
        });

        footer.appendChild(btnEdit);
        footer.appendChild(btnRemove);

        details.appendChild(descP);
        details.appendChild(footer);
        collapseInner.appendChild(details);
        collapse.appendChild(collapseInner);

        article.appendChild(header);
        article.appendChild(collapse);

        return article;
    }

    function renderItemsList() {
        if (!itemsListEl || !emptyStateEl) return;

        if (state.itens.length === 0) {
            itemsListEl.innerHTML = '';
            itemsListEl.setAttribute('hidden', '');
            emptyStateEl.removeAttribute('hidden');
            return;
        }

        emptyStateEl.setAttribute('hidden', '');
        itemsListEl.removeAttribute('hidden');
        itemsListEl.innerHTML = '';

        const frag = document.createDocumentFragment();
        state.itens.forEach(function (item) {
            frag.appendChild(createItemCardElement(item));
        });
        itemsListEl.appendChild(frag);
    }

    function renderAll() {
        renderTopStats();
        renderItemsList();
    }

    // ======================================================================
    // 9. MODAL DO CATÁLOGO OFICIAL ODR & CRIAÇÃO / EDIÇÃO DE ITENS
    // ======================================================================
    let currentCatalogCategory = 'Arma';

    function getOfficialModsForCategory(cat) {
        if (cat === 'Arma') return ODR_WEAPON_MODS;
        if (cat === 'Armadura') return ODR_ARMOR_MODS;
        return [];
    }

    function parseModsList(modsStr) {
        return (modsStr || '')
            .split(',')
            .map(function (s) { return s.trim(); })
            .filter(Boolean);
    }

    function syncModChipsSelection() {
        if (!modsChipsEl) return;
        const activeModsLower = parseModsList(fieldMods.value).map(function (m) { return m.toLowerCase(); });
        Array.from(modsChipsEl.querySelectorAll('.mod-chip')).forEach(function (chip) {
            const modName = (chip.getAttribute('data-mod-name') || '').toLowerCase();
            chip.classList.toggle('is-selected', activeModsLower.indexOf(modName) !== -1);
        });
    }

    function renderModChipsForCategory(cat) {
        if (!modsChipsEl || !modsHintEl) return;
        const list = getOfficialModsForCategory(cat);
        modsChipsEl.innerHTML = '';

        if (list.length === 0) {
            modsChipsEl.setAttribute('hidden', '');
            modsHintEl.setAttribute('hidden', '');
            return;
        }

        modsChipsEl.removeAttribute('hidden');
        modsHintEl.removeAttribute('hidden');

        list.forEach(function (mod) {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'mod-chip';
            chip.setAttribute('data-mod-name', mod.nome);
            chip.textContent = mod.nome;
            chip.title = mod.nome + ' (' + mod.preco + ' M.O): ' + mod.efeito;
            chip.addEventListener('click', function () {
                const current = parseModsList(fieldMods.value);
                const existingIndex = current.findIndex(function (m) {
                    return m.toLowerCase() === mod.nome.toLowerCase();
                });
                if (existingIndex !== -1) {
                    current.splice(existingIndex, 1);
                } else {
                    current.push(mod.nome);
                }
                fieldMods.value = current.join(', ');
                syncModChipsSelection();
            });
            modsChipsEl.appendChild(chip);
        });

        syncModChipsSelection();
    }

    function updateModalFieldsVisibility(cat) {
        // Ajusta rótulos e campos exibidos para cada categoria do sistema ODR
        const isWeapon = cat === 'Arma';
        const isArmor = cat === 'Armadura';
        const isAmmo = cat === 'Munição';
        const isAccessory = cat === 'Acessório';

        if (wrapDamage) {
            if (isArmor) {
                wrapDamage.setAttribute('hidden', '');
            } else {
                wrapDamage.removeAttribute('hidden');
                if (labelDamage) {
                    labelDamage.textContent = (isWeapon || isAmmo) ? 'Dano' : 'Efeito Principal';
                }
                fieldDamage.placeholder = (isWeapon || isAmmo) ? 'Ex: 2d8+2 ou 2d12' : 'Ex: Cura 2d12 PV, +2 RD...';
            }
        }

        if (wrapDmgType) {
            if (isWeapon || isAmmo || cat === 'Consumível') {
                wrapDmgType.removeAttribute('hidden');
            } else {
                wrapDmgType.setAttribute('hidden', '');
            }
        }

        if (wrapAtkRoll) {
            if (isWeapon) {
                wrapAtkRoll.removeAttribute('hidden');
            } else {
                wrapAtkRoll.setAttribute('hidden', '');
            }
        }

        if (wrapDef) {
            if (isArmor) wrapDef.removeAttribute('hidden');
            else wrapDef.setAttribute('hidden', '');
        }

        if (wrapRd) {
            if (isArmor) wrapRd.removeAttribute('hidden');
            else wrapRd.setAttribute('hidden', '');
        }

        if (wrapQty) {
            if (isAmmo || isAccessory || cat === 'Consumível' || isArmor) {
                wrapQty.removeAttribute('hidden');
            } else {
                wrapQty.setAttribute('hidden', '');
            }
        }

        if (wrapBonusLoad) {
            if (isAccessory) wrapBonusLoad.removeAttribute('hidden');
            else wrapBonusLoad.setAttribute('hidden', '');
        }

        renderModChipsForCategory(cat);
    }

    function populateCatalogDropdown(cat, filterTerm) {
        if (!catalogSelect) return;
        const list = ODR_CATALOG[cat] || [];
        const query = (filterTerm || '').trim().toLowerCase();

        const previousVal = catalogSelect.value;
        catalogSelect.innerHTML = '';

        const customOpt = document.createElement('option');
        customOpt.value = '__custom__';
        customOpt.textContent = '✦ Criar / personalizar item manualmente';
        catalogSelect.appendChild(customOpt);

        const filtered = query
            ? list.filter(function (entry) {
                return entry.nome.toLowerCase().indexOf(query) !== -1 ||
                    (entry.grupo && entry.grupo.toLowerCase().indexOf(query) !== -1) ||
                    (entry.subtipo && entry.subtipo.toLowerCase().indexOf(query) !== -1);
            })
            : list;

        // Agrupar por subcategoria do livro
        const groupsMap = {};
        filtered.forEach(function (entry) {
            const gName = entry.grupo || cat;
            if (!groupsMap[gName]) groupsMap[gName] = [];
            groupsMap[gName].push(entry);
        });

        Object.keys(groupsMap).forEach(function (groupLabel) {
            const optGroup = document.createElement('optgroup');
            optGroup.label = groupLabel;
            groupsMap[groupLabel].forEach(function (entry) {
                const opt = document.createElement('option');
                opt.value = entry.id;
                const detailSummary = entry.dano
                    ? entry.dano
                    : (entry.def || entry.rd ? [entry.def ? 'Def ' + entry.def : '', entry.rd ? 'RD ' + entry.rd : ''].filter(Boolean).join(' ') : '');
                opt.textContent = entry.nome + (detailSummary ? ' (' + detailSummary + ' · Carga ' + formatNumber(entry.peso) + ')' : '');
                optGroup.appendChild(opt);
            });
            catalogSelect.appendChild(optGroup);
        });

        if (previousVal && catalogSelect.querySelector('option[value="' + previousVal + '"]')) {
            catalogSelect.value = previousVal;
        }
    }

    function applyCatalogEntryToForm(cat, entryId) {
        if (entryId === '__custom__') {
            if (catalogPriceHint) catalogPriceHint.setAttribute('hidden', '');
            return;
        }
        const list = ODR_CATALOG[cat] || [];
        const found = list.find(function (e) { return e.id === entryId; });
        if (!found) return;

        fieldName.value = found.nome || '';
        fieldCategory.value = cat;
        fieldSubtype.value = found.subtipo || cat;
        fieldDamage.value = found.dano || '';
        fieldWeight.value = found.peso !== undefined ? found.peso : 1;
        fieldDmgType.value = found.tipoDano || '';
        fieldDef.value = found.def || '';
        fieldRd.value = found.rd || '';
        fieldQty.value = found.qtd || '';
        fieldBonusLoad.value = found.bonusCarga || 0;
        fieldProperties.value = found.propriedades || '';
        fieldDesc.value = found.descricao || '';

        if (catalogPriceHint) {
            if (found.preco && found.preco > 0) {
                catalogPriceHint.textContent = 'Preço no livro: ' + found.preco + ' M.O';
                catalogPriceHint.removeAttribute('hidden');
            } else {
                catalogPriceHint.textContent = 'Preço: Especial / A critério do Mestre';
                catalogPriceHint.removeAttribute('hidden');
            }
        }
    }

    function resetModalFieldsForCategory(cat) {
        fieldEditId.value = '';
        fieldName.value = '';
        fieldCategory.value = cat;
        fieldSubtype.value = cat === 'Arma' ? 'Arma marcial'
            : cat === 'Armadura' ? 'Armadura leve'
            : cat === 'Acessório' ? 'Acessório'
            : cat === 'Munição' ? 'Munição'
            : 'Poção';
        fieldDamage.value = '';
        fieldWeight.value = cat === 'Consumível' || cat === 'Munição' ? 0.5 : 1;
        fieldDmgType.value = '';
        fieldAtkRoll.value = '';
        fieldDef.value = '';
        fieldRd.value = '';
        fieldQty.value = '';
        fieldBonusLoad.value = 0;
        fieldProperties.value = '';
        fieldMods.value = '';
        fieldDesc.value = '';
        fieldEquipped.checked = false;
        if (catalogSearchInput) catalogSearchInput.value = '';
        if (catalogPriceHint) catalogPriceHint.setAttribute('hidden', '');
    }

    function openAddModal(category) {
        currentCatalogCategory = category || 'Arma';
        resetModalFieldsForCategory(currentCatalogCategory);

        if (modalKicker) modalKicker.textContent = 'Catálogo Oficial ODR & Forja Customizada';
        if (modalTitle) modalTitle.textContent = 'Novo Item • ' + currentCatalogCategory;
        if (catalogPickerBox) catalogPickerBox.removeAttribute('hidden');

        updateModalFieldsVisibility(currentCatalogCategory);
        populateCatalogDropdown(currentCatalogCategory, '');

        modalBackdrop.removeAttribute('hidden');
        setTimeout(function () {
            if (catalogSelect) catalogSelect.focus();
        }, 40);
    }

    function openEditModal(item) {
        currentCatalogCategory = item.categoria || 'Arma';
        resetModalFieldsForCategory(currentCatalogCategory);

        if (modalKicker) modalKicker.textContent = 'Edição de Equipamento';
        if (modalTitle) modalTitle.textContent = 'Editar • ' + item.nome;
        if (catalogPickerBox) catalogPickerBox.setAttribute('hidden', '');

        fieldEditId.value = item.id;
        fieldName.value = item.nome || '';
        fieldCategory.value = currentCatalogCategory;
        fieldSubtype.value = item.subtipo || currentCatalogCategory;
        fieldDamage.value = item.dano || '';
        fieldWeight.value = item.peso !== undefined ? item.peso : 0;
        fieldDmgType.value = item.tipoDano || '';
        fieldAtkRoll.value = item.rolagemAtq || '';
        fieldDef.value = item.def || '';
        fieldRd.value = item.rd || '';
        fieldQty.value = item.qtd || '';
        fieldBonusLoad.value = item.bonusCarga || 0;
        fieldProperties.value = item.propriedades || '';
        fieldMods.value = item.modificacoes || '';
        fieldDesc.value = item.descricao || '';
        fieldEquipped.checked = Boolean(item.equipado);

        updateModalFieldsVisibility(currentCatalogCategory);
        syncModChipsSelection();

        modalBackdrop.removeAttribute('hidden');
        setTimeout(function () {
            fieldName.focus();
        }, 40);
    }

    function closeModal() {
        if (modalBackdrop) modalBackdrop.setAttribute('hidden', '');
    }

    // Eventos do Modal e Botões "Novo Item"
    categoryButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            const cat = btn.getAttribute('data-category') || 'Arma';
            openAddModal(cat);
        });
    });

    if (catalogSearchInput) {
        catalogSearchInput.addEventListener('input', function () {
            populateCatalogDropdown(currentCatalogCategory, catalogSearchInput.value);
            // Se houver correspondência única ou resultados filtrados ao digitar, mantém acessível no select
            const firstMatch = catalogSelect.querySelector('optgroup option');
            if (catalogSearchInput.value.trim() && firstMatch) {
                catalogSelect.value = firstMatch.value;
                applyCatalogEntryToForm(currentCatalogCategory, firstMatch.value);
            }
        });
    }

    if (catalogSelect) {
        catalogSelect.addEventListener('change', function () {
            applyCatalogEntryToForm(currentCatalogCategory, catalogSelect.value);
        });
    }

    if (fieldCategory) {
        fieldCategory.addEventListener('change', function () {
            currentCatalogCategory = fieldCategory.value;
            updateModalFieldsVisibility(currentCatalogCategory);
            if (!fieldEditId.value) {
                if (modalTitle) modalTitle.textContent = 'Novo Item • ' + currentCatalogCategory;
                populateCatalogDropdown(currentCatalogCategory, catalogSearchInput ? catalogSearchInput.value : '');
            }
        });
    }

    if (fieldMods) {
        fieldMods.addEventListener('input', syncModChipsSelection);
    }

    if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);
    if (btnCancelModal) btnCancelModal.addEventListener('click', closeModal);

    if (modalBackdrop) {
        modalBackdrop.addEventListener('pointerdown', function (e) {
            if (e.target === modalBackdrop) {
                closeModal();
            }
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modalBackdrop && !modalBackdrop.hasAttribute('hidden')) {
            closeModal();
        }
    });

    if (itemForm) {
        itemForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const nome = (fieldName.value || '').trim();
            if (!nome) {
                fieldName.focus();
                return;
            }

            const parsedWeight = parseFloat(fieldWeight.value);
            const parsedBonus = parseFloat(fieldBonusLoad.value);

            const payload = {
                nome: nome,
                categoria: fieldCategory.value || 'Arma',
                subtipo: (fieldSubtype.value || '').trim() || (fieldCategory.value || 'Arma'),
                dano: (fieldDamage.value || '').trim(),
                peso: isNaN(parsedWeight) || parsedWeight < 0 ? 0 : Number(parsedWeight.toFixed(1)),
                tipoDano: (fieldDmgType.value || '').trim(),
                rolagemAtq: (fieldAtkRoll.value || '').trim(),
                def: (fieldDef.value || '').trim(),
                rd: (fieldRd.value || '').trim(),
                qtd: (fieldQty.value || '').trim(),
                bonusCarga: isNaN(parsedBonus) || parsedBonus < 0 ? 0 : Number(parsedBonus.toFixed(1)),
                propriedades: (fieldProperties.value || '').trim(),
                modificacoes: (fieldMods.value || '').trim(),
                descricao: (fieldDesc.value || '').trim(),
                equipado: Boolean(fieldEquipped.checked)
            };

            const editingId = (fieldEditId.value || '').trim();
            if (editingId) {
                const idx = state.itens.findIndex(function (it) { return it.id === editingId; });
                if (idx !== -1) {
                    payload.id = editingId;
                    state.itens[idx] = payload;
                    expandedItemId = editingId;
                }
                saveInventoryState();
                closeModal();
                renderAll();
                showToast('"' + payload.nome + '" atualizado com sucesso!');
            } else {
                payload.id = 'inv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
                state.itens.push(payload);
                saveInventoryState();
                closeModal();
                renderAll();
                showToast('"' + payload.nome + '" adicionado ao inventário!');
            }
        });
    }

    // Inicialização
    renderAll();
})();
