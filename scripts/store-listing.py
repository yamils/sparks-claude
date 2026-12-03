#!/usr/bin/env python3
"""Builds docs/store/FICHA.md from the texts below, checking Google Play's length limits.
Run: python3 scripts/store-listing.py docs/store/FICHA.md"""
import sys

LIM = {'title': 30, 'short': 80, 'full': 4000, 'news': 500, 'iap_title': 55, 'iap_desc': 200}

T = {
 'es': {
  'name': 'Español (Latinoamérica) · es-419',
  'title': 'El Taller de Yamil: Física',
  'short': 'Armá inventos en cadena y aprendé física jugando. 3 mundos gratis, sin anuncios.',
  'full': """¡Ayudá a Chispa a terminar el Gran Invento del Abuelo Yamil! En cada nivel armás un invento en cadena con rampas, pelotas, trampolines, ventiladores, imanes, poleas, engranajes, espejos y mucho más, apretás «¡Arrancar!» y mirás qué pasa. Sin darte cuenta, aprendés física de verdad: gravedad, energía, fuerzas, palancas, flotación y luz.

🔧 UN JUEGO DE INVENTOS DE VERDAD
• 80 niveles en 10 mundos, más un tutorial guiado, con dificultad que crece de a poco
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
• Desafío de la semana y desafíos extra en la Luna o en Júpiter
• Taller libre con todas las piezas y creador de niveles para compartir con códigos
• Tienda de estrellas: colores y accesorios para Chispa (con las estrellas que ganás, sin plata de verdad)
• Varios jugadores en el mismo dispositivo, cada uno con su progreso

👪 PENSADO PARA FAMILIAS
• Sin anuncios, sin cuentas y sin recolección de datos: todo queda en el dispositivo
• Funciona sin conexión
• Pausas sugeridas y límite diario opcional
• Panel «Lo que aprendió» para los grandes
• Perfil para chicos o para grandes: el juego se adapta (los grandes ven además las fórmulas)

💳 GRATIS PARA EMPEZAR, UN SOLO PAGO PARA TODO
El tutorial, los primeros 3 mundos (24 niveles), el taller libre, el creador de niveles y el desafío de la semana son gratis. «El taller completo» abre los otros 7 mundos (56 niveles) y el resto de la historia con una única compra opcional, para siempre y para todos los jugadores del dispositivo. Sin suscripción y sin monedas pagas. Solo un adulto puede hacer la compra.

Se disfruta más desde los 7 años, y con ayuda de un grande desde antes. Los últimos mundos son un desafío también para adultos.""",
  'news': 'Primera versión de El Taller de Yamil: 80 niveles en 10 mundos, historia narrada, cuaderno de experimentos para hacer en casa y desafío de la semana. Los primeros 3 mundos son gratis; «El taller completo» abre el resto con un único pago opcional.',
  'iap_title': 'El taller completo',
  'iap_desc': 'Abre los mundos 4 a 10 (56 niveles) y el resto de la historia. Un solo pago, para siempre, para todos los jugadores del dispositivo.',
 },
 'en': {
  'name': 'English (United States) · en-US',
  'title': 'Yamil’s Workshop: Physics',
  'short': 'Build chain-reaction inventions and learn real physics. 3 free worlds, no ads.',
  'full': """Help Spark finish Grandpa Yamil’s Great Invention! In every level you build a chain-reaction machine with ramps, balls, trampolines, fans, magnets, pulleys, gears, mirrors and much more, press “Go!” and watch what happens. Without noticing, you learn real physics: gravity, energy, forces, levers, buoyancy and light.

🔧 A REAL INVENTION GAME
• 80 levels in 10 worlds plus a guided tutorial, with difficulty that grows step by step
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
• Challenge of the week, plus extra challenges on the Moon or on Jupiter
• Free workshop with every part, and a level creator to share with codes
• Star shop: colours and accessories for Spark (with the stars you earn, no real money)
• Several players on the same device, each with their own progress

👪 MADE FOR FAMILIES
• No ads, no accounts and no data collection: everything stays on the device
• Works offline
• Suggested breaks and an optional daily limit
• A “What they learned” panel for grown-ups
• Kid or grown-up profiles: the game adapts (grown-ups also see the formulas)

💳 FREE TO START, ONE PAYMENT FOR EVERYTHING
The tutorial, the first 3 worlds (24 levels), the free workshop, the level creator and the challenge of the week are free. “The full workshop” opens the other 7 worlds (56 levels) and the rest of the story with a single optional purchase, forever and for every player on the device. No subscription and no paid coins. Only a grown-up can make the purchase.

Best from age 7, and earlier with a grown-up’s help. The last worlds are a challenge for adults too.""",
  'news': 'First release of Yamil’s Workshop: 80 levels in 10 worlds, a narrated story, a notebook of experiments to try at home and a challenge of the week. The first 3 worlds are free; “The full workshop” opens the rest with a single optional payment.',
  'iap_title': 'The full workshop',
  'iap_desc': 'Opens worlds 4 to 10 (56 levels) and the rest of the story. One payment, forever, for every player on the device.',
 },
 'pt': {
  'name': 'Português (Brasil) · pt-BR',
  'title': 'A Oficina do Yamil: Física',
  'short': 'Monte invenções em cadeia e aprenda física. 3 mundos grátis, sem anúncios.',
  'full': """Ajude a Faísca a terminar a Grande Invenção do Vovô Yamil! Em cada fase você monta uma invenção em cadeia com rampas, bolas, trampolins, ventiladores, ímãs, polias, engrenagens, espelhos e muito mais, aperta «Começar!» e vê o que acontece. Sem perceber, você aprende física de verdade: gravidade, energia, forças, alavancas, flutuação e luz.

🔧 UM JOGO DE INVENÇÕES DE VERDADE
• 80 fases em 10 mundos, mais um tutorial guiado, com dificuldade que cresce aos poucos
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
• Desafio da semana e desafios extras na Lua ou em Júpiter
• Oficina livre com todas as peças e criador de fases para compartilhar com códigos
• Loja de estrelas: cores e acessórios para a Faísca (com as estrelas que você ganha, sem dinheiro de verdade)
• Vários jogadores no mesmo aparelho, cada um com seu progresso

👪 FEITO PARA FAMÍLIAS
• Sem anúncios, sem contas e sem coleta de dados: tudo fica no aparelho
• Funciona sem internet
• Pausas sugeridas e limite diário opcional
• Painel «O que aprendeu» para os adultos
• Perfil de criança ou de adulto: o jogo se adapta (os adultos também veem as fórmulas)

💳 GRÁTIS PARA COMEÇAR, UM SÓ PAGAMENTO PARA TUDO
O tutorial, os 3 primeiros mundos (24 fases), a oficina livre, o criador de fases e o desafio da semana são grátis. «A oficina completa» abre os outros 7 mundos (56 fases) e o resto da história com uma única compra opcional, para sempre e para todos os jogadores do aparelho. Sem assinatura e sem moedas pagas. Só um adulto pode fazer a compra.

Mais divertido a partir dos 7 anos, e antes com a ajuda de um adulto. Os últimos mundos são um desafio também para adultos.""",
  'news': 'Primeira versão de A Oficina do Yamil: 80 fases em 10 mundos, história narrada, caderno de experimentos para fazer em casa e desafio da semana. Os 3 primeiros mundos são grátis; «A oficina completa» abre o resto com um único pagamento opcional.',
  'iap_title': 'A oficina completa',
  'iap_desc': 'Abre os mundos 4 a 10 (56 fases) e o resto da história. Um só pagamento, para sempre, para todos os jogadores do aparelho.',
 },
}

LABEL = {'title': 'Nombre de la app', 'short': 'Descripción breve', 'full': 'Descripción completa', 'news': 'Novedades de esta versión', 'iap_title': 'Producto integrado: nombre', 'iap_desc': 'Producto integrado: descripción'}

bad = []
out = ["# Ficha de Google Play (textos listos para copiar)", "",
       "Generado por un script que controla los límites de Google Play (entre paréntesis, los caracteres usados y el máximo).",
       "Se cargan en Play Console › *Presencia en Google Play* › *Ficha de Play Store principal* (y una ficha traducida por idioma).",
       "", "## Datos generales", "",
       "- **Categoría**: Educación (etiquetas sugeridas: Física, Rompecabezas, Ciencia).",
       "- **Público**: mixto (chicos y adultos) → programa *Diseñado para familias*. Edades: 6–8, 9–12, 13–15, 16–17 y 18+.",
       "- **Precio de la app**: gratis. **Producto integrado** (único, no consumible): id `taller_completo`, **US$ 3,99**, con precios locales automáticos.",
       "- **Correo de contacto**: *(completar antes de publicar; el mismo va en la política de privacidad)*.",
       "- **Política de privacidad**: https://yamils.github.io/sparks-claude/privacidad.html",
       "- **Gráficos**: `docs/store/play/` (ícono, imagen destacada, capturas y portada del video).", ""]
for lang, d in T.items():
    out += [f"## {d['name']}", ""]
    for k in ['title', 'short', 'full', 'news', 'iap_title', 'iap_desc']:
        n = len(d[k])
        if n > LIM[k]: bad.append((lang, k, n))
        out += [f"**{LABEL[k]}** ({n}/{LIM[k]})", "", "```", d[k], "```", ""]
open(sys.argv[1], 'w').write('\n'.join(out))
for b in bad: print('TOO LONG', b)
print('ok' if not bad else 'fix')
