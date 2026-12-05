#!/usr/bin/env python3
"""Builds docs/store/FICHA.md from the texts below, checking Google Play's length limits.
Run: python3 scripts/store-listing.py docs/store/FICHA.md"""
import sys

LIM = {'title': 30, 'short': 80, 'full': 4000, 'news': 500}

T = {
 'es': {
  'name': 'Español (Latinoamérica) · es-419',
  'title': 'El Taller de Yamil: Física',
  'short': 'Armá inventos en cadena y aprendé física jugando. Gratis y sin anuncios.',
  'full': """¡Ayudá a Chispa a terminar el Gran Invento del Abuelo Yamil! En cada nivel armás un invento en cadena con rampas, pelotas, trampolines, ventiladores, imanes, poleas, engranajes, espejos y mucho más, apretás «¡Arrancar!» y mirás qué pasa. Sin darte cuenta, aprendés física de verdad: gravedad, energía, fuerzas, palancas, flotación y luz.

🔧 UN JUEGO DE INVENTOS DE VERDAD
• 110 niveles: 80 en 10 mundos, 20 niveles relámpago de una sola pieza y un gran final gigante en cada mundo
• Un tutorial guiado y dificultad que crece de a poco
• Correas, cuerdas y cables que armás vos, electricidad, agua, luz y tres personajes con vida propia: Tornillo, Rulo y Pipa
• Niveles de «¡Arreglá el invento!»: máquinas casi listas a las que les falta una pieza
• Cada nivel se puede resolver de muchas maneras: la tuya también vale
• Mirá tus inventos en cámara lenta o a velocidad ×2

💡 APRENDER SIN DARSE CUENTA
• Antes de cada nivel, una ficha con la idea clave y una pregunta para predecir qué va a pasar
• Chispa da pistas que hacen pensar, sin decir la respuesta
• Cuaderno de inventos: cada nivel ganado trae un experimento para hacer en casa
• Una historia narrada por Chispa, con su voz

⭐ PARA JUGAR UN RATO O UNA TARDE ENTERA
• Desafío de la semana y desafíos extra en la Luna, en Marte o en Júpiter, con Chispa astronauta
• Modo ingeniero para los grandes: la máquina viene desarmada y la armás vos
• Taller libre con todas las piezas y creador de niveles para compartir con códigos
• Tienda de estrellas: colores y accesorios para Chispa (con las estrellas que ganás, sin plata de verdad)
• Varios jugadores en el mismo dispositivo, cada uno con su progreso

👪 PENSADO PARA FAMILIAS
• Gratis de verdad: sin anuncios, sin compras y sin cuentas obligatorias; el avance queda en el dispositivo
• Opcional para los grandes: guardar el avance en Google Play Juegos
• Funciona sin conexión
• Pausas sugeridas y límite diario opcional
• Panel «Lo que aprendió» para los grandes
• Perfil para chicos o para grandes: el juego se adapta (los grandes ven además las fórmulas)

Se disfruta más desde los 7 años, y con ayuda de un grande desde antes. Los últimos mundos son un desafío también para adultos.""",
  'news': 'Primera versión de El Taller de Yamil: 110 niveles (80 en 10 mundos, 20 relámpago y 10 grandes finales), historia narrada, cuaderno de experimentos para hacer en casa y desafío de la semana. Gratis, sin anuncios y sin compras.',
 },
 'en': {
  'name': 'English (United States) · en-US',
  'title': 'Yamil’s Workshop: Physics',
  'short': 'Build chain-reaction inventions and learn real physics. Free, with no ads.',
  'full': """Help Spark finish Grandpa Yamil’s Great Invention! In every level you build a chain-reaction machine with ramps, balls, trampolines, fans, magnets, pulleys, gears, mirrors and much more, press “Go!” and watch what happens. Without noticing, you learn real physics: gravity, energy, forces, levers, buoyancy and light.

🔧 A REAL INVENTION GAME
• 110 levels: 80 in 10 worlds, 20 one-part lightning levels and a giant grand finale in every world
• A guided tutorial and difficulty that grows step by step
• Belts, ropes and wires you connect yourself, electricity, water, light and three characters with a mind of their own: Tornillo, Rulo and Pipa
• “Fix the invention!” levels: machines that are almost ready but miss one part
• Every level can be solved in many ways: yours counts too
• Watch your inventions in slow motion or at ×2 speed

💡 LEARNING WITHOUT NOTICING
• Before each level, a card with the key idea and a question to predict what will happen
• Spark gives hints that make you think, without giving the answer away
• Invention notebook: every level you win brings an experiment to try at home
• A story told by Spark, with a voice

⭐ FOR A QUICK GAME OR A WHOLE AFTERNOON
• Challenge of the week, plus extra challenges on the Moon, Mars or Jupiter, with astronaut Spark
• Engineer mode for grown-ups: the machine comes apart and you build it
• Free workshop with every part, and a level creator to share with codes
• Star shop: colours and accessories for Spark (with the stars you earn, no real money)
• Several players on the same device, each with their own progress

👪 MADE FOR FAMILIES
• Truly free: no ads, no purchases and no required accounts; progress stays on the device
• Optional for grown-ups: save progress to Google Play Games
• Works offline
• Suggested breaks and an optional daily limit
• A “What they learned” panel for grown-ups
• Kid or grown-up profiles: the game adapts (grown-ups also see the formulas)

Best from age 7, and earlier with a grown-up’s help. The last worlds are a challenge for adults too.""",
  'news': 'First release of Yamil’s Workshop: 110 levels (80 in 10 worlds, 20 lightning levels and 10 grand finales), a narrated story, a notebook of experiments to try at home and a challenge of the week. Free, with no ads and no purchases.',
 },
 'pt': {
  'name': 'Português (Brasil) · pt-BR',
  'title': 'A Oficina do Yamil: Física',
  'short': 'Monte invenções em cadeia e aprenda física brincando. Grátis e sem anúncios.',
  'full': """Ajude a Faísca a terminar a Grande Invenção do Vovô Yamil! Em cada fase você monta uma invenção em cadeia com rampas, bolas, trampolins, ventiladores, ímãs, polias, engrenagens, espelhos e muito mais, aperta «Começar!» e vê o que acontece. Sem perceber, você aprende física de verdade: gravidade, energia, forças, alavancas, flutuação e luz.

🔧 UM JOGO DE INVENÇÕES DE VERDADE
• 110 fases: 80 em 10 mundos, 20 fases relâmpago de uma peça só e um grande final gigante em cada mundo
• Um tutorial guiado e dificuldade que cresce aos poucos
• Correias, cordas e cabos que você mesmo liga, eletricidade, água, luz e três personagens com vida própria: Tornillo, Rulo e Pipa
• Fases de «Conserte a invenção!»: máquinas quase prontas que precisam de uma peça
• Cada fase pode ser resolvida de muitos jeitos: o seu também vale
• Veja suas invenções em câmera lenta ou na velocidade ×2

💡 APRENDER SEM PERCEBER
• Antes de cada fase, uma ficha com a ideia principal e uma pergunta para prever o que vai acontecer
• A Faísca dá dicas que fazem pensar, sem contar a resposta
• Caderno de invenções: cada fase vencida traz um experimento para fazer em casa
• Uma história narrada pela Faísca, com voz

⭐ PARA JOGAR UM POUQUINHO OU A TARDE INTEIRA
• Desafio da semana e desafios extras na Lua, em Marte ou em Júpiter, com a Faísca astronauta
• Modo engenheiro para os adultos: a máquina vem desmontada e você monta
• Oficina livre com todas as peças e criador de fases para compartilhar com códigos
• Loja de estrelas: cores e acessórios para a Faísca (com as estrelas que você ganha, sem dinheiro de verdade)
• Vários jogadores no mesmo aparelho, cada um com seu progresso

👪 FEITO PARA FAMÍLIAS
• Grátis de verdade: sem anúncios, sem compras e sem contas obrigatórias; o progresso fica no aparelho
• Opcional para os adultos: salvar o progresso no Google Play Games
• Funciona sem internet
• Pausas sugeridas e limite diário opcional
• Painel «O que aprendeu» para os adultos
• Perfil de criança ou de adulto: o jogo se adapta (os adultos também veem as fórmulas)

Mais divertido a partir dos 7 anos, e antes com a ajuda de um adulto. Os últimos mundos são um desafio também para adultos.""",
  'news': 'Primeira versão de A Oficina do Yamil: 110 fases (80 em 10 mundos, 20 relâmpago e 10 grandes finais), história narrada, caderno de experimentos para fazer em casa e desafio da semana. Grátis, sem anúncios e sem compras.',
 },
}

LABEL = {'title': 'Nombre de la app', 'short': 'Descripción breve', 'full': 'Descripción completa', 'news': 'Novedades de esta versión'}

bad = []
out = ["# Ficha de Google Play (textos listos para copiar)", "",
       "Generado por un script que controla los límites de Google Play (entre paréntesis, los caracteres usados y el máximo).",
       "Se cargan en Play Console › *Presencia en Google Play* › *Ficha de Play Store principal* (y una ficha traducida por idioma).",
       "", "## Datos generales", "",
       "- **Tipo y categoría**: Juego › Educativos (etiquetas sugeridas: Física, Rompecabezas, Ciencia). Tiene que ser «Juego» para poder usar Google Play Juegos.",
       "- **Público**: mixto (chicos y adultos) → programa *Diseñado para familias*. Edades: 6–8, 9–12, 13–15, 16–17 y 18+.",
       "- **Precio**: gratis, sin compras dentro de la app y sin anuncios.",
       "- **Correo de contacto**: hola@yamilsantoro.com (el mismo de la política de privacidad).",
       "- **Política de privacidad**: https://yamils.github.io/sparks-claude/privacidad.html",
       "- **Gráficos**: `docs/store/play/` (ícono, imagen destacada, capturas y portada del video).", ""]
for lang, d in T.items():
    out += [f"## {d['name']}", ""]
    for k in ['title', 'short', 'full', 'news']:
        n = len(d[k])
        if n > LIM[k]: bad.append((lang, k, n))
        out += [f"**{LABEL[k]}** ({n}/{LIM[k]})", "", "```", d[k], "```", ""]
open(sys.argv[1], 'w').write('\n'.join(out))
for b in bad: print('TOO LONG', b)
print('ok' if not bad else 'fix')
