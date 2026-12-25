// ==================== ARENA THEMES ====================
const ARENA_THEMES = {
  nyc: {
    name: 'Torre dos Vingadores (Nova York)',
    bgA: '#11161f', bgB: '#161d29', grid: '#243044',
    accent: '#38bdf8', accent2: '#facc15',
    emberA: '#38bdf8', emberB: '#facc15',
    pillar: '#1e293b', pillarTop: '#475569', torchColor: '#38bdf8'
  },
  wakanda: {
    name: 'Planície de Wakanda',
    bgA: '#1c1512', bgB: '#241b17', grid: '#382a24',
    accent: '#a855f7', accent2: '#facc15',
    emberA: '#c084fc', emberB: '#facc15',
    pillar: '#29202b', pillarTop: '#581c87', torchColor: '#c084fc'
  },
  titan: {
    name: 'Ruínas de Titã',
    bgA: '#1f120d', bgB: '#291711', grid: '#40241b',
    accent: '#f97316', accent2: '#facc15',
    emberA: '#fb923c', emberB: '#ef4444',
    pillar: '#3b1d14', pillarTop: '#7c2d12', torchColor: '#f97316'
  },
  latveria: {
    name: 'Cidadela de Latvéria',
    bgA: '#0b1216', bgB: '#101b20', grid: '#1a2f35',
    accent: '#10b981', accent2: '#facc15',
    emberA: '#34d399', emberB: '#fbbf24',
    pillar: '#1e293b', pillarTop: '#334155', torchColor: '#10b981'
  },
  xmansion: {
    name: 'Mansão X (Incursão)',
    bgA: '#0b1120', bgB: '#111a30', grid: '#1d2d50',
    accent: '#38bdf8', accent2: '#facc15',
    emberA: '#38bdf8', emberB: '#facc15',
    pillar: '#1e293b', pillarTop: '#475569', torchColor: '#38bdf8'
  },
  void: {
    name: 'O Vazio (Void)',
    bgA: '#13091f', bgB: '#1d0f2e', grid: '#311a4d',
    accent: '#c084fc', accent2: '#f472b6',
    emberA: '#c084fc', emberB: '#f472b6',
    pillar: '#27173b', pillarTop: '#4c1d95', torchColor: '#e879f9'
  }
};

// ==================== 34 BALANCED MCU HEROES WITH RESPECTIVE AI PARTNERS ====================
const HEROES = [
  {
    id: 'ironman', name: 'HOMEM DE FERRO', title: 'Armadura Mark 85', team: 'Vingadores', partnerId: 'warmachine',
    style: 'Repulsores & Armaduras', color: '#38bdf8', hp: 255, speed: 256, dmg: 30, range: 380, cdAtk: 0.28, crit: 0.19,
    atkType: 'repulsorBlast', atkName: 'Raios Repulsores',
    qName: 'Unibeam Stark', qDesc: 'Dispara um feixe azul massivo do Reator Arc no peito!', qType: 'beam', qCd: 3.8,
    eName: 'Micro-Mísseis', eDesc: 'Lança 5 micro-mísseis teleguiados dos ombros da armadura.', eType: 'homingMissiles', eCd: 6.4,
    rName: 'Protocolo Festa em Casa', rDesc: 'Invoca 3 Armaduras Mark autônomas + salva de 12 mísseis Stark!', rType: 'houseParty',
    look: { skin: '#ef4444', hair: '#dc2626', primary: '#dc2626', secondary: '#b91c1c', trim: '#facc15', glow: '#38bdf8' }
  },
  {
    id: 'hawkeye', name: 'GAVIÃO ARQUEIRO', title: 'Mestre do Arco', team: 'Vingadores', partnerId: 'blackwidow',
    style: 'Flechas Táticas', color: '#a855f7', hp: 225, speed: 256, dmg: 32, range: 430, cdAtk: 0.30, crit: 0.24,
    atkType: 'trickArrow', atkName: 'Flecha Perfurante',
    qName: 'Flechas Explosivas', qDesc: 'Dispara leque de 5 flechas explosivas de alta precisão.', qType: 'explosiveArrows', qCd: 3.7,
    eName: 'Flecha de Choque', eDesc: 'Arco elétrico que salta entre até 5 inimigos próximos!', eType: 'chainBlast', eCd: 6.2,
    rName: 'Chuva de Flechas Pym', rDesc: '14 flechas gigantes Pym caem do céu explodindo a arena!', rType: 'pymArrowRain',
    look: { skin: '#f1c27d', hair: '#78350f', primary: '#3b0764', secondary: '#1e293b', trim: '#a855f7', glow: '#c084fc' }
  },
  {
    id: 'blackwidow', name: 'VIÚVA NEGRA', title: 'Natasha Romanoff', team: 'Vingadores', partnerId: 'hawkeye',
    style: 'Espiã Elétrica', color: '#38bdf8', hp: 225, speed: 268, dmg: 25, range: 335, cdAtk: 0.25, crit: 0.22,
    atkType: 'widowBite', atkName: 'Picada da Viúva',
    qName: 'Investida Letal', qDesc: 'Avanço acrobático cortando inimigos com bastões elétricos.', qType: 'katanaDash', qCd: 3.4,
    eName: 'Descarga Dupla', eDesc: 'Choque em cadeia que paralisa até 5 inimigos!', eType: 'chainBlast', eCd: 6.2,
    rName: 'Protocolo Vingadora', rDesc: 'Planta anel de 8 minas elétricas + explosão tática!', rType: 'mineRing',
    look: { skin: '#f1c27d', hair: '#dc2626', primary: '#111827', secondary: '#0f172a', trim: '#ef4444', glow: '#38bdf8' }
  },
  {
    id: 'vision', name: 'VISÃO', title: 'Joia da Mente', team: 'Vingadores', partnerId: 'ironman',
    style: 'Laser & Fase', color: '#facc15', hp: 260, speed: 248, dmg: 33, range: 410, cdAtk: 0.31, crit: 0.19,
    atkType: 'beamShot', atkName: 'Raio da Joia',
    qName: 'Fase Sintética', qDesc: 'Atravessa inimigos intangível causando dano crítico!', qType: 'phaseDash', qCd: 3.6,
    eName: 'Densidade Máxima', eDesc: 'Fica intangível e libera onda dourada gravitacional + escudo!', eType: 'densitySlam', eCd: 7.0,
    rName: 'Poder da Joia da Mente', rDesc: 'MEGA FEIXE DOURADO contínuo seguindo a mira por 2.4s!', rType: 'megaBeam',
    look: { skin: '#b91c1c', hair: '#991b1b', primary: '#0f766e', secondary: '#991b1b', trim: '#facc15', cape: '#eab308', glow: '#fde047' }
  },
  {
    id: 'warmachine', name: 'MÁQ. DE COMBATE', title: 'Artilharia Pesada', team: 'Vingadores', partnerId: 'ironman',
    style: 'Minigun & Mísseis', color: '#f59e0b', hp: 295, speed: 230, dmg: 20, range: 390, cdAtk: 0.27, crit: 0.17,
    atkType: 'minigunBurst', atkName: 'Minigun de Ombro',
    qName: 'Salva Ex-Wife', qDesc: 'Dispara 5 mísseis teleguiados explosivos de alto calibre.', qType: 'homingMissiles', qCd: 4.3,
    eName: 'Blindagem Pesada', eDesc: 'Pulso explosivo ao redor + reforço de escudo blindado.', eType: 'kineticPulse', eCd: 6.6,
    rName: 'Bombardeio Total', rDesc: 'Enxame de 18 mísseis pesados varrendo o campo de batalha!', rType: 'missileBarrage',
    look: { skin: '#64748b', hair: '#475569', primary: '#334155', secondary: '#1e293b', trim: '#cbd5e1', glow: '#ef4444' }
  },
  {
    id: 'starlord', name: 'SENHOR ESTRELAS', title: 'Líder dos Guardiões', team: 'Guardiões', partnerId: 'rocket',
    style: 'Fogo, Gelo & Gravidade', color: '#f97316', hp: 235, speed: 262, dmg: 26, range: 350, cdAtk: 0.26, crit: 0.21,
    atkType: 'elementBlasters', atkName: 'Blasters Fogo/Gelo',
    qName: 'Mina Gravitacional', qDesc: 'Puxa todos os inimigos próximos para um vórtice e explode!', qType: 'magneticPull', qCd: 4.2,
    eName: 'Ritmo Elemental', eDesc: 'Anel de Fogo & Gelo ao redor + cura no ritmo da música!', eType: 'elementNova', eCd: 6.8,
    rName: 'Awesome Mix Vol. 3', rDesc: 'Espiral cósmica de 20 disparos elementais explosivos!', rType: 'cardSpiral',
    look: { skin: '#475569', hair: '#78350f', primary: '#7f1d1d', secondary: '#1e293b', trim: '#94a3b8', glow: '#f97316' }
  },
  {
    id: 'rocket', name: 'ROCKET RACCOON', title: 'Gênio Explosivo', team: 'Guardiões', partnerId: 'starlord',
    style: 'Canhão de Plasma', color: '#38bdf8', hp: 215, speed: 266, dmg: 32, range: 370, cdAtk: 0.30, crit: 0.22,
    atkType: 'plasmaCannon', atkName: 'Canhão Plasma',
    qName: 'Campo de Minas', qDesc: 'Planta 3 minas de plasma de altíssimo dano no chão!', qType: 'plantMines', qCd: 4.2,
    eName: 'Mísseis Improvisados', eDesc: 'Lança 5 mísseis teleguiados artesanais explosivos!', eType: 'homingMissiles', eCd: 6.4,
    rName: 'Hadron Enforcer', rDesc: 'Dispara esfera cósmica colossal que eletrocuta e detona em supernova!', rType: 'hadronEnforcer',
    look: { skin: '#78350f', hair: '#451a03', primary: '#ea580c', secondary: '#1e3a8a', trim: '#facc15', glow: '#38bdf8' }
  },
  {
    id: 'valkyrie', name: 'VALQUÍRIA', title: 'Rei de Nova Asgard', team: 'Vingadores', partnerId: 'thor',
    style: 'Espada & Onda', color: '#e2e8f0', hp: 265, speed: 258, dmg: 31, range: 105, cdAtk: 0.28, crit: 0.21,
    atkType: 'dragonfang', atkName: 'Espada Dragonfang',
    qName: 'Investida Pégaso', qDesc: 'Avança cortando tudo à frente em velocidade asgardiana.', qType: 'katanaDash', qCd: 3.4,
    eName: 'Onda de Pégaso', eDesc: 'Onda larga de luz asgardiana que varre e corta inimigos!', eType: 'pegasusWave', eCd: 5.8,
    rName: 'Carga das Valquírias', rDesc: 'Teleporta executando inimigos em sequência com cortes críticos!', rType: 'multiTeleport',
    look: { skin: '#8d5524', hair: '#0f172a', primary: '#f8fafc', secondary: '#1e293b', trim: '#38bdf8', cape: '#1d4ed8', glow: '#38bdf8' }
  },
  {
    id: 'thor', name: 'THOR', title: 'Portador do Stormbreaker', team: 'Vingadores', partnerId: 'loki',
    style: 'Trovão & Machado', color: '#38bdf8', hp: 265, speed: 234, dmg: 34, range: 108, cdAtk: 0.34, crit: 0.17,
    atkType: 'chainMelee', atkName: 'Corte Stormbreaker',
    qName: 'Arremesso Stormbreaker', qDesc: 'Lança o Stormbreaker girando com raios que perfura e volta.', qType: 'boomerang', qCd: 4.0,
    eName: 'Tempestade Asgardiana', eDesc: 'Invoca 5 raios certeiros nos inimigos mais próximos.', eType: 'targetedLightning', eCd: 6.8,
    rName: 'Chamado da Bifrost', rDesc: 'Pilar da Bifrost + chuva de 12 raios + órbita elétrica!', rType: 'bifrost',
    look: { skin: '#f1c27d', hair: '#facc15', primary: '#1e293b', secondary: '#334155', trim: '#94a3b8', cape: '#dc2626', glow: '#38bdf8' }
  },
  {
    id: 'steve', name: 'STEVE ROGERS', title: 'Nômade • Mjolnir', team: 'Vingadores', partnerId: 'bucky',
    style: 'Martelo & Trovão', color: '#60a5fa', hp: 270, speed: 240, dmg: 32, range: 100, cdAtk: 0.32, crit: 0.17,
    atkType: 'chainMelee', atkName: 'Golpe do Mjolnir',
    qName: 'Arremesso Mjolnir', qDesc: 'Lança o Mjolnir carregado que volta à mão dando choque.', qType: 'boomerang', qCd: 3.9,
    eName: 'Impacto do Digno', eDesc: 'Bate o Mjolnir no chão: anel elétrico atordoante + escudo.', eType: 'lightningShield', eCd: 7.0,
    rName: 'Vingadores, Avante!', rDesc: 'Invoca 2 clones espectrais + chuva de trovões + frenesi!', rType: 'avengersAssemble',
    look: { skin: '#f1c27d', hair: '#eab308', primary: '#111827', secondary: '#090d16', trim: '#334155', glow: '#38bdf8' }
  },
  {
    id: 'sam', name: 'CAP. SAM', title: 'Asas, Escudo & Mísseis', team: 'Vingadores', partnerId: 'bucky',
    style: 'Aéreo Tático', color: '#38bdf8', hp: 245, speed: 262, dmg: 36, range: 360, cdAtk: 0.75, crit: 0.18,
    atkType: 'shieldRicochetBasic', atkName: 'Escudo Ricochete',
    qName: 'Rajada Redwing', qDesc: 'Dispara 5 projéteis táticos rápidos das asas Redwing.', qType: 'spread', qCd: 3.4,
    eName: 'Salva de Mísseis', eDesc: 'Dispara 6 mísseis teleguiados explosivos das asas.', eType: 'homingMissiles', eCd: 6.5,
    rName: 'Voo Supersônico', rDesc: 'Dispara 18 mísseis teleguiados + drone Redwing + onda aérea!', rType: 'missileBarrage',
    look: { skin: '#8d5524', hair: '#0f172a', primary: '#f8fafc', secondary: '#1d4ed8', trim: '#dc2626', glow: '#38bdf8' }
  },
  {
    id: 'tobey', name: 'SPIDER TOBEY', title: 'Amigo da Vizinhança', team: 'Multiverso', partnerId: 'deadpool',
    style: 'Teias & Agilidade', color: '#ef4444', hp: 230, speed: 268, dmg: 28, range: 305, cdAtk: 0.27, crit: 0.20,
    atkType: 'webShot', atkName: 'Teia Orgânica',
    qName: 'Casulo de Teia', qDesc: 'Dispara 5 teias que prendem e paralisam inimigos.', qType: 'webSnare', qCd: 3.8,
    eName: 'Puxão Aranha', eDesc: 'Puxa inimigos com teia + ganha escudo e velocidade extrema.', eType: 'webPull', eCd: 6.8,
    rName: 'Tempestade de Teias', rDesc: 'Prende toda a arena em teias e dispara rajada crítica 360°!', rType: 'webStorm',
    look: { skin: '#ef4444', hair: '#ef4444', primary: '#dc2626', secondary: '#1d4ed8', trim: '#0f172a', glow: '#f8fafc' }
  },
  {
    id: 'reed', name: 'SR. FANTÁSTICO', title: 'Mente do Multiverso', team: 'Quarteto Fantástico', partnerId: 'sue',
    style: 'Braços Elásticos', color: '#0284c7', hp: 250, speed: 240, dmg: 31, range: 265, cdAtk: 0.30, crit: 0.17,
    atkType: 'elasticWhip', atkName: 'Soco Elástico',
    qName: 'Varredura Elástica', qDesc: 'Estica os dois braços com punhos gigantes varrendo tudo à frente!', qType: 'elasticSlap', qCd: 3.8,
    eName: 'Armadilha Quântica', eDesc: 'Cria campo quântico que desacelera e dá dano contínuo.', eType: 'vortexZone', eCd: 7.2,
    rName: 'Giro Polimérico', rDesc: 'Gira 4 braços elásticos com punhos gigantes em 360°!', rType: 'elasticSpin',
    look: { skin: '#f1c27d', hair: '#334155', primary: '#0284c7', secondary: '#f8fafc', trim: '#38bdf8', glow: '#38bdf8' }
  },
  {
    id: 'sue', name: 'MULHER INVISÍVEL', title: 'Escudo do Quarteto', team: 'Quarteto Fantástico', partnerId: 'reed',
    style: 'Furtiva & Campos', color: '#38bdf8', hp: 235, speed: 246, dmg: 30, range: 350, cdAtk: 0.30, crit: 0.16,
    atkType: 'forcePushWave', atkName: 'Onda de Força',
    qName: 'Disco Ricochete', qDesc: 'Disco invisível que ricocheteia entre vários inimigos.', qType: 'ricochetShield', qCd: 4.0,
    eName: 'Invisibilidade & Domo', eDesc: 'Fica invisível por 4s, ganha escudo gigante e velocidade!', eType: 'stealthShield', eCd: 7.5,
    rName: 'Implosão Psíquica', rDesc: 'Puxa todos os inimigos para o centro e esmaga o campo de força!', rType: 'implosion',
    look: { skin: '#f1c27d', hair: '#fde047', primary: '#0284c7', secondary: '#f8fafc', trim: '#e0f2fe', glow: '#7dd3fc' }
  },
  {
    id: 'johnny', name: 'TOCHA HUMANA', title: 'Em Chamas!', team: 'Quarteto Fantástico', partnerId: 'thing',
    style: 'Voo & Fogo', color: '#f97316', hp: 225, speed: 260, dmg: 26, range: 350, cdAtk: 0.30, crit: 0.17,
    atkType: 'flameStream', atkName: 'Rajada de Fogo',
    qName: 'Cone Incendiário', qDesc: 'Dispara espiral de bolas de fogo que deixam chamas no chão.', qType: 'flameTornado', qCd: 3.9,
    eName: 'Voo Flamejante', eDesc: 'Velocidade extrema por 4.5s deixando rastro de fogo no chão!', eType: 'flameTrailBuff', eCd: 7.2,
    rName: 'Supernova Solar', rDesc: '3 ondas crescentes de fogo devastadoras em toda a arena!', rType: 'supernova',
    look: { skin: '#fb923c', hair: '#fde047', primary: '#ea580c', secondary: '#f97316', trim: '#fde047', glow: '#fde047' }
  },
  {
    id: 'thing', name: 'O COISA', title: 'Tá na Hora do Pau!', team: 'Quarteto Fantástico', partnerId: 'johnny',
    style: 'Colosso', color: '#ea580c', hp: 325, speed: 218, dmg: 40, range: 98, cdAtk: 0.39, crit: 0.15,
    atkType: 'heavyMelee', atkName: 'Soco Rochoso',
    qName: 'Pedregulho Fragmentado', qDesc: 'Rocha gigante que se divide em 5 estilhaços ao impactar!', qType: 'clusterRock', qCd: 4.2,
    eName: 'Investida Imparável', eDesc: 'Atropela inimigos em linha reta jogando todos longe!', eType: 'chargeSlam', eCd: 6.6,
    rName: 'Terremoto Yancy', rDesc: '3 terremotos sísmicos crescentes que destroem tudo!', rType: 'tripleQuake',
    look: { skin: '#c2410c', hair: '#9a3412', primary: '#c2410c', secondary: '#0284c7', trim: '#f8fafc', glow: '#fb923c' }
  },
  {
    id: 'wolverine', name: 'WOLVERINE', title: 'Garras de Adamantium', team: 'X-Men', partnerId: 'deadpool',
    style: 'Berserker', color: '#facc15', hp: 260, speed: 256, dmg: 29, range: 90, cdAtk: 0.27, crit: 0.22,
    atkType: 'clawMelee', atkName: 'Garras Adamantium',
    qName: 'Corte Cruzado X', qDesc: 'Investida cortante em X atravessando todos os inimigos.', qType: 'katanaDash', qCd: 3.6,
    eName: 'Fator de Cura', eDesc: 'Regenera 32% do HP e ganha velocidade de caça.', eType: 'healBuff', eCd: 7.8,
    rName: 'Modo Berserker', rDesc: '5.5s de fúria: ataque 2x mais rápido, cura por golpe e cortes gigantes!', rType: 'berserk',
    look: { skin: '#f1c27d', hair: '#0f172a', primary: '#facc15', secondary: '#1d4ed8', trim: '#0f172a', glow: '#e2e8f0' }
  },
  {
    id: 'cyclops', name: 'CICLOPE', title: 'Líder dos X-Men', team: 'X-Men', partnerId: 'beast',
    style: 'Laser Contínuo', color: '#ef4444', hp: 225, speed: 240, dmg: 32, range: 430, cdAtk: 0.31, crit: 0.18,
    atkType: 'beamShot', atkName: 'Rajada Óptica',
    qName: 'Feixe Concussivo', qDesc: 'Laser rubi largo que atravessa e empurra inimigos.', qType: 'beam', qCd: 4.0,
    eName: 'Salto Tático Laser', eDesc: 'Dispara 5 lasers em leque e recua com recuo óptico.', eType: 'recoilSpread', eCd: 6.4,
    rName: 'Visor Aberto!', rDesc: 'MEGA FEIXE ÓPTICO contínuo que segue sua mira por 2.4s!', rType: 'megaBeam',
    look: { skin: '#f1c27d', hair: '#78350f', primary: '#1d4ed8', secondary: '#facc15', trim: '#ef4444', glow: '#ef4444' }
  },
  {
    id: 'beast', name: 'FERA', title: 'Gênio Mutante', team: 'X-Men', partnerId: 'cyclops',
    style: 'Acrobata & Gelo', color: '#2563eb', hp: 270, speed: 254, dmg: 31, range: 94, cdAtk: 0.29, crit: 0.17,
    atkType: 'clawMelee', atkName: 'Salto Feroz',
    qName: 'Investida Acrobática', qDesc: 'Avanço ágil cortando inimigos na linha.', qType: 'katanaDash', qCd: 3.7,
    eName: 'Granada Criogênica', eDesc: 'Congela inimigos em uma zona gélida e cura seu HP!', eType: 'cryoBomb', eCd: 7.4,
    rName: 'Frenesi Científico', rDesc: 'Teleporta saltando em 4 inimigos com explosões elétricas!', rType: 'multiTeleport',
    look: { skin: '#1d4ed8', hair: '#1e3a8a', primary: '#1e3a8a', secondary: '#facc15', trim: '#ef4444', glow: '#60a5fa' }
  },
  {
    id: 'nightcrawler', name: 'NOTURNO', title: 'Teleporte Bamf!', team: 'X-Men', partnerId: 'wolverine',
    style: 'Assassino Teleporte', color: '#a855f7', hp: 225, speed: 270, dmg: 28, range: 94, cdAtk: 0.26, crit: 0.22,
    atkType: 'clawMelee', atkName: 'Sabre Rápido',
    qName: 'Ataque Bamf!', qDesc: 'Teleporta instantaneamente no inimigo causando crítico!', qType: 'teleportStrike', qCd: 3.4,
    eName: 'Névoa de Enxofre', eDesc: 'Fumaça roxa que fere inimigos e deixa você invisível!', eType: 'stealthZone', eCd: 6.8,
    rName: 'Tempestade BAMF!', rDesc: 'Teleporta 6 vezes seguidas executando inimigos pela arena!', rType: 'multiTeleport',
    look: { skin: '#3b0764', hair: '#0f172a', primary: '#111827', secondary: '#dc2626', trim: '#f8fafc', glow: '#c084fc' }
  },
  {
    id: 'sentry', name: 'SENTINELA', title: 'Um Milhão de Sóis', team: 'Thunderbolts', partnerId: 'yelena',
    style: 'Estrela Solar', color: '#fde047', hp: 265, speed: 246, dmg: 34, range: 375, cdAtk: 0.32, crit: 0.18,
    atkType: 'beamShot', atkName: 'Raio Solar',
    qName: 'Lança Fotônica', qDesc: 'Feixe dourado perfurante de altíssimo impacto.', qType: 'beam', qCd: 4.2,
    eName: 'Aura de Sóis', eDesc: 'Escudo dourado + 3 sóis orbitais que queimam inimigos!', eType: 'solarOrbit', eCd: 7.5,
    rName: 'Um Milhão de Sóis', rDesc: '8 FEIXES SOLARES girando em 360° varrendo toda a tela!', rType: 'solarStar',
    look: { skin: '#f1c27d', hair: '#fde047', primary: '#facc15', secondary: '#1d4ed8', trim: '#fef08a', cape: '#1d4ed8', glow: '#fde047' }
  },
  {
    id: 'redguardian', name: 'GUARDIÃO VERM.', title: 'Lenda Soviética', team: 'Thunderbolts', partnerId: 'yelena',
    style: 'Escudo Pesado', color: '#dc2626', hp: 315, speed: 226, dmg: 37, range: 92, cdAtk: 0.36, crit: 0.15,
    atkType: 'heavyMelee', atkName: 'Escudo Vermelho',
    qName: 'Arremesso Pesado', qDesc: 'Escudo vermelho bumerangue que perfura inimigos.', qType: 'boomerang', qCd: 4.0,
    eName: 'Investida de Escudo', eDesc: 'Avança esmagando todos à frente + ganha escudo!', eType: 'chargeSlam', eCd: 6.6,
    rName: 'Martelo do Inverno', rDesc: '3 ondas sísmicas vermelhas gigantes + escudo máximo!', rType: 'tripleQuake',
    look: { skin: '#f1c27d', hair: '#78350f', primary: '#dc2626', secondary: '#991b1b', trim: '#f8fafc', glow: '#f87171' }
  },
  {
    id: 'bucky', name: 'SOLDADO INV.', title: 'Braço de Vibranium', team: 'Thunderbolts', partnerId: 'steve',
    style: 'Armamento Pesado', color: '#94a3b8', hp: 250, speed: 244, dmg: 26, range: 385, cdAtk: 0.29, crit: 0.18,
    atkType: 'twinShot', atkName: 'Rifle Tático',
    qName: 'Soco Vibranium', qDesc: 'Onda metálica brutal em cone que empurra e esmaga.', qType: 'shockCone', qCd: 4.0,
    eName: 'Mísseis Táticos', eDesc: 'Lança 5 micro-mísseis teleguiados explosivos.', eType: 'homingMissiles', eCd: 6.8,
    rName: 'Protocolo Lobo Branco', rDesc: '3.5s de Metralhadora Pesada contínua + mísseis táticos!', rType: 'winterProtocol',
    look: { skin: '#f1c27d', hair: '#1e293b', primary: '#1e293b', secondary: '#64748b', trim: '#dc2626', glow: '#cbd5e1' }
  },
  {
    id: 'yelena', name: 'YELENA BELOVA', title: 'Viúva Negra', team: 'Thunderbolts', partnerId: 'redguardian',
    style: 'Minas & Choque', color: '#38bdf8', hp: 225, speed: 266, dmg: 24, range: 345, cdAtk: 0.27, crit: 0.20,
    atkType: 'twinShot', atkName: 'Picada da Viúva',
    qName: 'Descarga em Cadeia', qDesc: 'Raio elétrico que salta entre até 5 inimigos próximos!', qType: 'chainBlast', qCd: 3.8,
    eName: 'Campo Minado', eDesc: 'Planta 3 minas de proximidade explosivas no chão!', eType: 'plantMines', eCd: 6.4,
    rName: 'Protocolo Sala Vermelha', rDesc: 'Planta anel de 8 minas elétricas + dash de choque!', rType: 'mineRing',
    look: { skin: '#f1c27d', hair: '#fde047', primary: '#e2e8f0', secondary: '#1e293b', trim: '#38bdf8', glow: '#38bdf8' }
  },
  {
    id: 'ghost', name: 'FANTASMA', title: 'Intangibilidade Quântica', team: 'Thunderbolts', partnerId: 'johnwalker',
    style: 'Fase & Furtividade', color: '#e2e8f0', hp: 225, speed: 270, dmg: 28, range: 100, cdAtk: 0.26, crit: 0.22,
    atkType: 'phaseMelee', atkName: 'Golpe de Fase',
    qName: 'Passo Intangível', qDesc: 'Atravessa inimigos em estado fantasma causando crítico!', qType: 'phaseDash', qCd: 3.5,
    eName: 'Modo Fantasma', eDesc: 'Fica intangível/invisível por 4s com velocidade + escudo!', eType: 'stealthShield', eCd: 7.2,
    rName: 'Colapso Quântico', rDesc: 'Teleporta em fase por 6 inimigos com explosões quânticas!', rType: 'multiTeleport',
    look: { skin: '#cbd5e1', hair: '#f8fafc', primary: '#e2e8f0', secondary: '#334155', trim: '#ef4444', glow: '#f87171' }
  },
  {
    id: 'johnwalker', name: 'JOHN WALKER', title: 'Agente Americano', team: 'Thunderbolts', partnerId: 'ghost',
    style: 'Escudo & Pistola', color: '#ef4444', hp: 290, speed: 238, dmg: 29, range: 265, cdAtk: 0.31, crit: 0.18,
    atkType: 'shieldPistol', atkName: 'Escudo & Pistola',
    qName: 'Escudo Brutal', qDesc: 'Arremessa o escudo tático preto/vermelho em bumerangue!', qType: 'boomerang', qCd: 3.9,
    eName: 'Investida Tática', eDesc: 'Avança com o escudo esmagando tudo à frente + proteção.', eType: 'chargeSlam', eCd: 6.6,
    rName: 'Fúria do Agente', rDesc: '3 ondas de impacto brutais com o escudo + proteção!', rType: 'tripleQuake',
    look: { skin: '#f1c27d', hair: '#78350f', primary: '#1e293b', secondary: '#0f172a', trim: '#dc2626', glow: '#ef4444' }
  },
  {
    id: 'shangchi', name: 'SHANG-CHI', title: 'Dez Anéis', team: 'Vingadores', partnerId: 'sam',
    style: 'Dez Anéis Orbitais', color: '#f59e0b', hp: 250, speed: 258, dmg: 30, range: 215, cdAtk: 0.28, crit: 0.19,
    atkType: 'ringStrike', atkName: 'Disparo dos Anéis',
    qName: 'Órbita dos Dez Anéis', qDesc: 'Os 6 anéis dourados orbitam você triturando inimigos!', qType: 'orbitals', qCd: 5.8,
    eName: 'Chicote do Dragão', eDesc: 'Lança os anéis em bumerangue dourado de alto dano.', eType: 'ringBoomerang', eCd: 5.4,
    rName: 'Fúria de Ta Lo', rDesc: 'Espiral de 20 anéis dourados explosivos em 360°!', rType: 'cardSpiral',
    look: { skin: '#e0ac69', hair: '#0f172a', primary: '#b91c1c', secondary: '#1e293b', trim: '#facc15', glow: '#fbbf24' }
  },
  {
    id: 'shuri', name: 'PANTERA NEGRA', title: 'Protetora de Wakanda', team: 'Vingadores', partnerId: 'namor',
    style: 'Energia Cinética', color: '#a855f7', hp: 245, speed: 262, dmg: 29, range: 118, cdAtk: 0.27, crit: 0.20,
    atkType: 'clawMelee', atkName: 'Garras Sônicas',
    qName: 'Canhões Pantera', qDesc: 'Dispara dois feixes sônicos roxos paralelos.', qType: 'twinBeams', qCd: 3.8,
    eName: 'Pulso Cinético', eDesc: 'Libera explosão roxa repelente + ganha escudo Vibranium.', eType: 'kineticPulse', eCd: 6.6,
    rName: 'Wakanda Forever', rDesc: '3 pulsos cinéticos gigantes + velocidade extrema!', rType: 'tripleQuake',
    look: { skin: '#5c3a21', hair: '#0f172a', primary: '#0f172a', secondary: '#334155', trim: '#facc15', glow: '#c084fc' }
  },
  {
    id: 'antman', name: 'HOMEM-FORMIGA', title: 'Partículas Pym', team: 'Vingadores', partnerId: 'sam',
    style: 'Gigante & Enxame', color: '#ef4444', hp: 240, speed: 254, dmg: 30, range: 265, cdAtk: 0.29, crit: 0.18,
    atkType: 'pymDisc', atkName: 'Disco Pym Crescente',
    qName: 'Enxame de Formigas', qDesc: 'Lança 5 formigas/discos teleguiados explosivos.', qType: 'homingMissiles', qCd: 4.3,
    eName: 'Minas Quânticas', eDesc: 'Planta 3 minas Pym de alto impacto no chão!', eType: 'plantMines', eCd: 6.5,
    rName: 'MODO GIGANTE!', rDesc: 'Cresce 2x de tamanho por 6.5s! Dano alto + pisões sísmicos!', rType: 'giantMode',
    look: { skin: '#f1c27d', hair: '#451a03', primary: '#b91c1c', secondary: '#1e293b', trim: '#cbd5e1', glow: '#f87171' }
  },
  {
    id: 'loki', name: 'LOKI', title: 'Deus das Histórias', team: 'Multiverso', partnerId: 'thor',
    style: 'Clones & Ilusões', color: '#10b981', hp: 230, speed: 248, dmg: 25, range: 370, cdAtk: 0.30, crit: 0.19,
    atkType: 'daggerThrow', atkName: 'Adagas Esmeralda',
    qName: 'Leque Ilusório', qDesc: '5 adagas esmeralda rápidas em leque.', qType: 'spread', qCd: 3.8,
    eName: 'Clone das Sombras', eDesc: 'Invoca 2 Clones de Loki que lutam e atiram nos inimigos!', eType: 'summonClones', eCd: 8.2,
    rName: 'Árvore Yggdrasil', rDesc: 'Invoca 4 clones + tempestade de raios temporais verdes!', rType: 'yggdrasil',
    look: { skin: '#f1c27d', hair: '#0f172a', primary: '#065f46', secondary: '#064e3b', trim: '#facc15', cape: '#10b981', glow: '#34d399' }
  },
  {
    id: 'gambit', name: 'GAMBIT', title: 'Cartas Cinéticas', team: 'X-Men', partnerId: 'nightcrawler',
    style: 'Explosões Magenta', color: '#ec4899', hp: 225, speed: 256, dmg: 30, range: 380, cdAtk: 0.29, crit: 0.20,
    atkType: 'explosiveShot', atkName: 'Carta Explosiva',
    qName: 'Royal Flush', qDesc: 'Leque de 5 cartas cinéticas explosivas giratórias.', qType: 'cardBarrage', qCd: 3.8,
    eName: 'Minas do Bastão Bo', eDesc: 'Planta 3 cargas cinéticas magenta explosivas!', eType: 'plantMines', eCd: 6.4,
    rName: '52 Card Pickup!', rDesc: 'Espiral contínua de 20 cartas explosivas em 360°!', rType: 'cardSpiral',
    look: { skin: '#f1c27d', hair: '#78350f', primary: '#701a75', secondary: '#1e293b', trim: '#f472b6', cape: '#78350f', glow: '#f472b6' }
  },
  {
    id: 'magneto', name: 'MAGNETO', title: 'Mestre do Magnetismo', team: 'X-Men', partnerId: 'cyclops',
    style: 'Gravidade & Ferro', color: '#c084fc', hp: 245, speed: 234, dmg: 33, range: 395, cdAtk: 0.31, crit: 0.18,
    atkType: 'metalShard', atkName: 'Estilhaço Metálico',
    qName: 'Vórtice Magnético', qDesc: 'Puxa todos os inimigos próximos para um ponto e explode!', qType: 'magneticPull', qCd: 4.5,
    eName: 'Órbita de Ferro', eDesc: '5 esferas de metal orbitam você destruindo tiros inimigos!', eType: 'orbitals', eCd: 7.2,
    rName: 'Inversão Polar', rDesc: 'Implosão magnética gigante + explosão gravitacional!', rType: 'implosion',
    look: { skin: '#f1c27d', hair: '#e2e8f0', primary: '#991b1b', secondary: '#581c87', trim: '#c084fc', cape: '#6b21a8', glow: '#c084fc' }
  },
  {
    id: 'deadpool', name: 'DEADPOOL', title: 'Mercenário Tagarela', team: 'Multiverso', partnerId: 'wolverine',
    style: 'Katanas & Caos', color: '#dc2626', hp: 245, speed: 262, dmg: 24, range: 320, cdAtk: 0.27, crit: 0.22,
    atkType: 'twinShot', atkName: 'Pistolas Duplas',
    qName: 'Corte Katana X', qDesc: 'Avança cortando tudo com suas katanas em crítico!', qType: 'katanaDash', qCd: 3.4,
    eName: 'Chimichanga & Granadas', eDesc: 'Cura HP + joga 3 granadas explosivas ao redor!', eType: 'chimichanga', eCd: 7.5,
    rName: 'QUARTA PAREDE!', rDesc: 'Bullet-Time nos inimigos + chuva caótica de tiros e explosões!', rType: 'fourthWall',
    look: { skin: '#dc2626', hair: '#dc2626', primary: '#dc2626', secondary: '#0f172a', trim: '#0f172a', glow: '#ef4444' }
  },
  {
    id: 'namor', name: 'NAMOR', title: 'Rei de Talokan', team: 'Multiverso', partnerId: 'shuri',
    style: 'Tsunami & Tridente', color: '#06b6d4', hp: 260, speed: 256, dmg: 29, range: 170, cdAtk: 0.30, crit: 0.18,
    atkType: 'tridentThrust', atkName: 'Estocada de Tridente',
    qName: 'Arremesso Abissal', qDesc: 'Lança perfurante de água que volta à mão.', qType: 'boomerang', qCd: 3.8,
    eName: 'Maremoto', eDesc: 'Parede de água gigante que varre e empurra inimigos!', eType: 'tsunami', eCd: 6.5,
    rName: 'Fúria dos Oceanos', rDesc: 'Tsunamis em 4 direções + gêiseres explosivos na arena!', rType: 'oceanFury',
    look: { skin: '#c68642', hair: '#0f172a', primary: '#0e7490', secondary: '#15803d', trim: '#facc15', glow: '#22d3ee' }
  }
];

// ==================== STORY MODE: THE AVENGERS SAGA (6 CHAPTERS) ====================
const STORY_CHAPTERS = [
  {
    chapter: 1, arena: 'nyc', title: 'A BATALHA DE NOVA YORK',
    desc: 'A Torre dos Vingadores está sob ataque! Derrote as tropas invasoras e o colossal Sentinela Prime no coração de Manhattan.',
    boss: 'sentinel', bossTitle: 'SENTINELA PRIME', waves: 2
  },
  {
    chapter: 2, arena: 'nyc', title: 'A ERA DE ULTRON',
    desc: 'A inteligência artificial Ultron despertou com legiões de drones metálicos para extinguir os Vingadores!',
    boss: 'ultron', bossTitle: 'ULTRON SUPREMO', waves: 2
  },
  {
    chapter: 3, arena: 'wakanda', title: 'INVASÃO EM WAKANDA',
    desc: 'Fendas dimensionais se abrem nas planícies de Vibranium. Malcora surge em chamas para romper as defesas de Wakanda.',
    boss: 'malcora', bossTitle: 'MALCORA, BRUXA DO FOGO', waves: 2
  },
  {
    chapter: 4, arena: 'void', title: 'AS SOMBRAS DO VAZIO',
    desc: 'Vespera do Eclipse e Morriga das Sombras unem forças no fim dos tempos para drenar o Multiverso.',
    boss: 'vespera', bossTitle: 'VESPERA & MORRIGA', waves: 2
  },
  {
    chapter: 5, arena: 'titan', title: 'GUERRA INFINITA EM TITÃ',
    desc: 'Nas ruínas de Titã, o Titã Louco Thanos ergue a Manopla do Infinito com o poder das Joias. Não o deixe estalar os dedos!',
    boss: 'thanos', bossTitle: 'THANOS (MANOPLA DO INFINITO)', waves: 3
  },
  {
    chapter: 6, arena: 'latveria', title: 'DOOMSDAY: O TRONO DE DESTINO',
    desc: 'O confronto final da Saga. Victor Von Doom fundiu ciência, magia e o poder do Multiverso em 3 fases apocalípticas!',
    boss: 'doom', bossTitle: 'DOUTOR DESTINO (DEUS IMPERADOR)', waves: 3
  }
];

// ==================== BOSS & ENEMY DEFINITIONS ====================
const ENEMY_TYPES = {
  doombot: { name: 'Doombot / Drone', hp: 75, speed: 120, dmg: 12, radius: 18, ranged: false, score: 60 },
  doombot_gunner: { name: 'Atirador Chitauri', hp: 62, speed: 105, dmg: 14, radius: 18, ranged: true, score: 85 },
  void_stalker: { name: 'Outrider do Vazio', hp: 95, speed: 155, dmg: 16, radius: 20, ranged: false, score: 95 },
  chitauri_bomber: { name: 'Chitauri Explosivo', hp: 58, speed: 178, dmg: 26, radius: 17, ranged: false, bomber: true, score: 110 },
  ultron_heavy: { name: 'Sentinela Ultron', hp: 165, speed: 96, dmg: 18, radius: 23, ranged: true, twin: true, score: 145 },
  void_mage: { name: 'Mago do Vazio', hp: 82, speed: 100, dmg: 18, radius: 19, ranged: true, caster: true, score: 130 },
  sentinel: { name: 'SENTINELA PRIME', hp: 950, speed: 105, dmg: 22, radius: 32, isBoss: true, ranged: true, score: 700 },
  ultron: { name: 'ULTRON SUPREMO', hp: 1300, speed: 132, dmg: 24, radius: 28, isBoss: true, ranged: true, score: 1050 },
  malcora: { name: 'MALCORA', hp: 1150, speed: 125, dmg: 24, radius: 28, isBoss: true, ranged: true, score: 900 },
  vespera: { name: 'VESPERA', hp: 1250, speed: 130, dmg: 25, radius: 28, isBoss: true, ranged: true, score: 950 },
  morriga: { name: 'MORRIGA', hp: 1200, speed: 135, dmg: 24, radius: 28, isBoss: true, ranged: true, score: 950 },
  thanos: { name: 'THANOS', hp: 2050, speed: 122, dmg: 28, radius: 34, isBoss: true, ranged: true, score: 1900 },
  doom: { name: 'DOUTOR DESTINO', hp: 2400, speed: 135, dmg: 30, radius: 32, isBoss: true, ranged: true, multiPhase: true, score: 2500 }
};

// ==================== ROGUELITE POWERS, ARCANAS & DARKANAS (VAMPIRE SURVIVORS x MARVEL) ====================
const UPGRADE_POOL = [
  { id: 'vs_garlic', tag: 'CAMPO REPULSOR', color: '#38bdf8', name: 'Campo Repulsor Stark (Garlic)', desc: 'Aura contínua ao seu redor que causa dano constante e empurra inimigos próximos.', apply: m => { m.vsPowers.garlic = (m.vsPowers.garlic || 0) + 1; } },
  { id: 'vs_bible', tag: 'ANÉIS ORBITAIS', color: '#facc15', name: 'Órbita dos Dez Anéis (King Bible)', desc: 'Anéis dourados permanentes orbitam você triturando inimigos e bloqueando tiros!', apply: m => { m.vsPowers.bible = (m.vsPowers.bible || 0) + 1; } },
  { id: 'vs_lightning', tag: 'RAIO ASGARD', color: '#60a5fa', name: 'Anel do Trovão (Lightning Ring)', desc: 'A cada 2.2s um raio cai automaticamente do céu sobre inimigos próximos!', apply: m => { m.vsPowers.lightning = (m.vsPowers.lightning || 0) + 1; } },
  { id: 'vs_wand', tag: 'DRONE REDWING', color: '#ef4444', name: 'Drone Redwing Automático (Magic Wand)', desc: 'Dispara rajadas teleguiadas automáticas no inimigo mais próximo!', apply: m => { m.vsPowers.wand = (m.vsPowers.wand || 0) + 1; } },
  { id: 'vs_water', tag: 'CHAMAS DO VAZIO', color: '#f97316', name: 'Chamas do Vazio (Santa Water)', desc: 'Conjura poças de fogo arcano periodicamente que queimam hordas no chão.', apply: m => { m.vsPowers.water = (m.vsPowers.water || 0) + 1; } },
  { id: 'vs_axe', tag: 'STORMBREAKER ARC', color: '#34d399', name: 'Machados do Multiverso (Axe)', desc: 'Lança machados pesados em arco alto que atravessam múltiplos inimigos!', apply: m => { m.vsPowers.axe = (m.vsPowers.axe || 0) + 1; } },
  { id: 'arcana_crit', tag: 'ARCANA: CRÍTICO', color: '#fde047', name: 'Arcana IX: Olho do Gavião', desc: '+22% Dano, +15% Crítico e críticos geram explosões de luz!', apply: m => { m.dmgMult += 0.22; m.critBonus += 0.15; } },
  { id: 'darkana_leech', tag: 'DARKANA: SIMBIONTE', color: '#c084fc', name: 'Darkana XV: Fome do Simbionte', desc: '+8% Lifesteal, +35% Carga de Ult e ÍMÃ gigante que puxa orbes de longe!', apply: m => { m.lifesteal += 0.08; m.ultMult += 0.35; m.magnetMult = (m.magnetMult || 1) + 1.5; } },
  { id: 'arcana_haste', tag: 'ARCANA: QUÂNTICA', color: '#22d3ee', name: 'Arcana IV: Aceleração Quântica', desc: '-18% Tempo de Recarga em todas as habilidades e +15% Velocidade.', apply: m => { m.cdMult = Math.max(0.45, m.cdMult - 0.18); m.spdMult += 0.15; } },
  { id: 'hp', tag: 'ARMADURA URU', color: '#4ade80', name: 'Armadura de Uru & Vibranium', desc: '+65 HP Máximo, cura 65 HP e +50 Escudo regenerado a cada onda.', apply: m => { m.bonusHp += 65; m.bonusShield += 50; } }
];

// ==================== SECRET DEVELOPER CODE ====================
const DEV_SECRET_CODE = 'devdoomsday616';

// ==================== SECRET MARVEL SPELLS (ADAPTED FROM VAMPIRE SURVIVORS SPELLS) ====================
const MARVEL_SPELLS = [
  { code: 'victorvondoom', vsRef: 'ablasphemousmockery', title: 'Doutor Destino Jogável', desc: 'Desbloqueia o próprio DOUTOR DESTINO (Deus Imperador) na seleção de heróis!', kind: 'unlock_doom' },
  { code: 'emjupiter', vsRef: 'onjupiter', title: 'Gravidade de Júpiter', desc: '+25% Velocidade de Movimento, 2x alcance de Ímã, projéteis mais lentos e gravidade puxando para baixo.', kind: 'toggle_jupiter' },
  { code: 'emmarte', vsRef: 'andmars', title: 'Gravidade de Marte', desc: '+25% Velocidade de Movimento, 2x alcance de Ímã e partículas/orbes flutuando para cima!', kind: 'toggle_mars' },
  { code: 'giraomultiverso', vsRef: 'spinnn', title: 'Incursão Giratória', desc: 'Aplica um efeito giratório/psicodélico sutil na arena e no HUD!', kind: 'toggle_spin' },
  { code: 'halloweenmarvel', vsRef: 'spoopyseason', title: 'Temporada Sombria', desc: 'Ativa estética Halloween/Sombria com partículas abóbora e névoa mística!', kind: 'toggle_spoopy' },
  { code: 'poderinfinito', vsRef: 'everything', title: 'Joias do Infinito', desc: 'Comece com 100% de Ultimate e ganhe +60% de recarga de Ultimate em toda a run!', kind: 'toggle_infult' },
  { code: 'modogigante', vsRef: 'kamiki', title: 'Partículas Pym Permanentes', desc: 'Seu herói fica em tamanho GIGANTE com pisões sísmicos o tempo inteiro!', kind: 'toggle_giant' },
  { code: 'arsenalcompleto', vsRef: 'allatonce', title: 'Arsenal dos Vingadores', desc: 'Comece a partida já equipado com Campo Repulsor, Anéis Orbitais e Raio Asgardiano!', kind: 'toggle_arsenal' }
];

// Secret Unlockable Hero: Doctor Doom!
const SECRET_DOOM_HERO = {
  id: 'doom', name: 'DR. DESTINO', title: 'Deus Imperador (Secreto)', team: 'Multiverso', partnerId: 'magneto',
  style: 'Ciência & Magia', color: '#10b981', hp: 310, speed: 245, dmg: 38, range: 380, cdAtk: 0.28, crit: 0.22,
  atkType: 'metalShard', atkName: 'Raio Latveriano',
  qName: 'Mandalas de Destino', qDesc: 'Conjura 5 escudos arcanos verdes orbitando ao seu redor!', qType: 'orbitals', qCd: 5.5,
  eName: 'Legião de Doombots', eDesc: 'Invoca 2 Doombots aliados que disparam nos inimigos!', eType: 'summonClones', eCd: 7.5,
  rName: 'VONTADE DE DESTINO!', rDesc: 'Chuva de raios esmeralda/dourados + explosão imperial!', rType: 'bifrost',
  look: { skin: '#94a3b8', hair: '#047857', primary: '#64748b', secondary: '#1e293b', trim: '#facc15', cape: '#059669', glow: '#10b981' }
};

// ==================== DIFFICULTY PRESETS ====================
const DIFFICULTIES = {
  normal: { label: 'Normal', hpMult: 1.0, dmgMult: 1.0, spdMult: 1.0, scoreMult: 1.0 },
  heroic: { label: 'Heróico', hpMult: 1.35, dmgMult: 1.25, spdMult: 1.1, scoreMult: 1.5 },
  doomsday: { label: 'Doomsday', hpMult: 1.75, dmgMult: 1.55, spdMult: 1.18, scoreMult: 2.0 }
};

// ==================== TEAM-UP SYNERGIES (WHEN AI ALLY IS ON) ====================
const TEAM_SYNERGIES = {
  'Vingadores': { label: 'SINERGIA VINGADORES (+10% DANO)', dmgBonus: 0.10, critBonus: 0, spdBonus: 0, shieldBonus: 0, ultBonus: 0.10 },
  'Guardiões': { label: 'SINERGIA GUARDIÕES (+12% CRÍT & VEL)', dmgBonus: 0, critBonus: 0.12, spdBonus: 0.12, shieldBonus: 0, ultBonus: 0 },
  'Quarteto Fantástico': { label: 'SINERGIA QUARTETO (+40 ESCUDO)', dmgBonus: 0.05, critBonus: 0, spdBonus: 0, shieldBonus: 40, ultBonus: 0 },
  'X-Men': { label: 'SINERGIA X-MEN (+10% CRÍTICO)', dmgBonus: 0, critBonus: 0.10, spdBonus: 0.05, shieldBonus: 0, ultBonus: 0 },
  'Thunderbolts': { label: 'SINERGIA THUNDERBOLTS (+10% VEL)', dmgBonus: 0.06, critBonus: 0, spdBonus: 0.10, shieldBonus: 0, ultBonus: 0 },
  'Multiverso': { label: 'SINERGIA MULTIVERSO (+20% ULT)', dmgBonus: 0.05, critBonus: 0.05, spdBonus: 0, shieldBonus: 0, ultBonus: 0.20 }
};

// ==================== ACHIEVEMENTS (PERSISTED IN LOCALSTORAGE) ====================
const ACHIEVEMENTS = [
  { id: 'first_blood', title: 'Primeiro Sangue', desc: 'Derrote 25 inimigos em uma única partida.' },
  { id: 'combo_s', title: 'Mestre do Combo', desc: 'Alcance Rank S (25x Combo ou mais).' },
  { id: 'boss_slayer', title: 'Caçador de Chefes', desc: 'Derrote qualquer Chefe em batalha.' },
  { id: 'archmage', title: 'Build Imparável', desc: 'Acumule 3 poderes automáticos Vampire Survivors na mesma run.' },
  { id: 'level_5', title: 'Evolução Máxima', desc: 'Alcance o Nível 5 coletando gemas de XP.' },
  { id: 'survivor_5', title: 'Sobrevivente', desc: 'Chegue à Onda 5 na Arena Infinita.' },
  { id: 'multiverse_savior', title: 'Salvador do Multiverso', desc: 'Derrote o Doutor Destino no Capítulo Final do Modo História.' },
  { id: 'secret_doom', title: 'Acesso Imperial', desc: 'Desbloqueie o Doutor Destino jogável via Spell secreto.' },
  { id: 'boss_rush_win', title: 'Lenda dos Vingadores', desc: 'Complete o modo BOSS RUSH derrotando todos os 6 Chefes!' },
  { id: 'mythic_evo', title: 'Evolução Mítica', desc: 'Evolua qualquer poder automático Vampire Survivors ao Nível 3!' }
];

// ==================== MYTHIC WEAPON EVOLUTIONS (LV 3+) ====================
const VS_EVOLUTIONS = {
  garlic: { name: 'REATOR ARC SUPREMO', color: '#38bdf8' },
  bible: { name: 'ANÉIS DE TA LO ETERNOS', color: '#facc15' },
  lightning: { name: 'TEMPESTADE DE ODIN', color: '#60a5fa' },
  wand: { name: 'LEGIÃO DE FERRO', color: '#ef4444' },
  water: { name: 'CHAMAS DE SURTUR', color: '#f97316' },
  axe: { name: 'STORMBREAKER INFINITO', color: '#34d399' }
};

// ==================== BOSS RUSH GAUNTLET ====================
const BOSS_RUSH_ORDER = [
  { boss: 'sentinel', arena: 'nyc', title: 'ROUND 1/6: SENTINELA PRIME' },
  { boss: 'ultron', arena: 'nyc', title: 'ROUND 2/6: ULTRON SUPREMO' },
  { boss: 'malcora', arena: 'wakanda', title: 'ROUND 3/6: MALCORA' },
  { boss: 'vespera', arena: 'void', title: 'ROUND 4/6: VESPERA & MORRIGA', extra: 'morriga' },
  { boss: 'thanos', arena: 'titan', title: 'ROUND 5/6: THANOS (MANOPLA)' },
  { boss: 'doom', arena: 'latveria', title: 'ROUND FINAL: DOUTOR DESTINO' }
];

// ==================== STARK LAB PERMANENT META-UPGRADES ====================
const STARK_LAB_UPGRADES = [
  { id: 'hp', name: 'Reator de Vitalidade', desc: '+15 HP Máximo permanente em todos os heróis.', baseCost: 120, maxLv: 5 },
  { id: 'dmg', name: 'Núcleo de Vibranium', desc: '+6% de Dano Base permanente.', baseCost: 140, maxLv: 5 },
  { id: 'spd', name: 'Propulsores Mark', desc: '+4% de Velocidade Base permanente.', baseCost: 110, maxLv: 5 },
  { id: 'ult', name: 'Joia da Energia', desc: '+10% de Carga de Ultimate permanente.', baseCost: 130, maxLv: 5 },
  { id: 'magnet', name: 'Ímã Quântico', desc: '+25% de Alcance de Coleta de XP permanente.', baseCost: 100, maxLv: 5 },
  { id: 'crit', name: 'Mira dos Vingadores', desc: '+3% de Chance de Crítico permanente.', baseCost: 150, maxLv: 5 }
];

// ==================== ALTERNATE HERO SKINS ====================
const ALT_SKINS = {
  ironman: { name: 'Mark 85 Stealth / Patriota', look: { skin: '#1e3a8a', hair: '#1d4ed8', primary: '#1e3a8a', secondary: '#0f172a', trim: '#ef4444', glow: '#38bdf8' } },
  tobey: { name: 'Traje Simbionte Preto', look: { skin: '#0f172a', hair: '#0f172a', primary: '#0f172a', secondary: '#1e293b', trim: '#f8fafc', glow: '#e2e8f0' } },
  wolverine: { name: 'X-Force Preto & Prata', look: { skin: '#f1c27d', hair: '#0f172a', primary: '#334155', secondary: '#0f172a', trim: '#cbd5e1', glow: '#ef4444' } },
  deadpool: { name: 'X-Force Cinza & Preto', look: { skin: '#475569', hair: '#475569', primary: '#475569', secondary: '#0f172a', trim: '#0f172a', glow: '#ef4444' } },
  thor: { name: 'Rei de Asgard Dourado', look: { skin: '#f1c27d', hair: '#fde047', primary: '#0f172a', secondary: '#1e293b', trim: '#facc15', cape: '#b91c1c', glow: '#facc15' } },
  sam: { name: 'Furtivo Noturno', look: { skin: '#8d5524', hair: '#0f172a', primary: '#1e293b', secondary: '#0f172a', trim: '#38bdf8', glow: '#38bdf8' } },
  doom: { name: 'Deus Imperador Branco', look: { skin: '#cbd5e1', hair: '#f8fafc', primary: '#e2e8f0', secondary: '#94a3b8', trim: '#facc15', cape: '#f8fafc', glow: '#facc15' } }
};
