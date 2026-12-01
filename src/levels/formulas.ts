import type { LStr } from '../core/types';

/**
 * The physics behind each level, written as a formula. Only adult profiles see it, under the
 * experiment card (see storage.isAdult). `f` is the formula itself (the same in every language);
 * `say` reads it in words. Levels whose idea is not a single law (design, systems) have none.
 */
export interface Formula { f: string; say: LStr }

const F = (f: string, es: string, en: string, pt: string): Formula => ({ f, say: { es, en, pt } });

const conserve = F('E inicial = E final + pérdidas', 'la energía no aparece ni desaparece: pasa de una forma a otra y una parte se pierde como calor y sonido', 'energy is neither created nor destroyed: it changes form, and some is lost as heat and sound', 'a energia não aparece nem desaparece: ela passa de uma forma para outra, e uma parte se perde como calor e som');
const elastic = F('E = ½·k·x²', 'energía del resorte = ½ × rigidez × estiramiento²: el doble de compresión guarda cuatro veces más energía', 'spring energy = ½ × stiffness × stretch²: twice the squeeze stores four times the energy', 'energia da mola = ½ × rigidez × deformação²: com o dobro de compressão, ela guarda quatro vezes mais energia');
const restitution = F('h₂ = e²·h₁', 'altura del rebote = (coeficiente de restitución)² × altura de caída; e depende del material (0 = no rebota, 1 = rebote perfecto)', 'bounce height = (coefficient of restitution)² × drop height; e depends on the material (0 = no bounce, 1 = perfect bounce)', 'altura do quique = (coeficiente de restituição)² × altura da queda; e depende do material (0 = não quica, 1 = quique perfeito)');
const speedFromHeight = F('v = √(2·g·h)', 'la rapidez al llegar abajo depende solo de la altura, no del camino ni de la masa (sin rozamiento)', 'the speed at the bottom depends only on the height, not on the path or the mass (without friction)', 'a rapidez lá embaixo depende só da altura, não do caminho nem da massa (sem atrito)');
const ohm = F('I = V / R', 'corriente = voltaje ÷ resistencia: sin circuito cerrado no hay corriente', 'current = voltage ÷ resistance: without a closed circuit there is no current', 'corrente = tensão ÷ resistência: sem circuito fechado não tem corrente');
const power = F('E = P·t', 'energía eléctrica = potencia × tiempo: el generador entrega energía solo mientras gira', 'electrical energy = power × time: the generator only delivers energy while it spins', 'energia elétrica = potência × tempo: o gerador só entrega energia enquanto gira');
const wind = F('P = ½·ρ·A·v³', 'potencia del viento = ½ × densidad del aire × área de las aspas × velocidad³: con el doble de viento, ocho veces más potencia', 'wind power = ½ × air density × blade area × speed³: twice the wind gives eight times the power', 'potência do vento = ½ × densidade do ar × área das pás × velocidade³: com o dobro de vento, oito vezes mais potência');
const solar = F('P = η·I·A', 'potencia del panel = eficiencia × intensidad de la luz × área del panel', 'panel power = efficiency × light intensity × panel area', 'potência do painel = eficiência × intensidade da luz × área do painel');
const reflection = F('θᵢ = θᵣ', 'el ángulo con que llega la luz es igual al ángulo con que sale del espejo', 'the angle at which light arrives equals the angle at which it leaves the mirror', 'o ângulo com que a luz chega é igual ao ângulo com que ela sai do espelho');
const inverseSquare = F('F ∝ 1 / d²', 'la fuerza del imán cae muy rápido con la distancia: al doble de distancia, cuatro veces menos fuerza', 'magnetic force drops fast with distance: at twice the distance, a quarter of the force', 'a força do ímã cai muito rápido com a distância: com o dobro da distância, a força fica quatro vezes menor');
const pendulum = F('T = 2π·√(L / g)', 'el tiempo de ida y vuelta depende del largo de la cuerda y de la gravedad, no del peso', 'the time to swing back and forth depends on the string length and gravity, not on the weight', 'o tempo de ida e volta depende do comprimento da corda e da gravidade, não do peso');
const lever = F('F₁·d₁ = F₂·d₂', 'fuerza × distancia al punto de apoyo es igual de los dos lados de la palanca', 'force × distance to the pivot is equal on both sides of the lever', 'força × distância até o ponto de apoio é igual nos dois lados da alavanca');
const gears = F('ω₁·z₁ = ω₂·z₂', 'velocidad de giro × cantidad de dientes es igual en los dos engranajes; además giran en sentidos contrarios', 'spin speed × number of teeth is equal on both gears; they also turn in opposite directions', 'velocidade de giro × número de dentes é igual nas duas engrenagens; além disso, elas giram em sentidos contrários');
const buoyancy = F('E = ρ_agua·V·g', 'empuje = densidad del agua × volumen sumergido × gravedad: flota lo que es menos denso que el agua', 'buoyancy = water density × submerged volume × gravity: whatever is less dense than water floats', 'empuxo = densidade da água × volume submerso × gravidade: flutua o que é menos denso que a água');
const newton2 = F('a = F / m', 'aceleración = fuerza ÷ masa: la misma fuerza acelera más a lo liviano', 'acceleration = force ÷ mass: the same force speeds up light things more', 'aceleração = força ÷ massa: a mesma força acelera mais o que é leve');
const action = F('F₁₂ = −F₂₁', 'si un cuerpo empuja a otro, el otro lo empuja con la misma fuerza en sentido contrario', 'if one body pushes another, the other pushes back with the same force in the opposite direction', 'se um corpo empurra outro, o outro empurra de volta com a mesma força no sentido contrário');
const weight = F('P = m·g', 'peso = masa × gravedad (g ≈ 9,8 m/s² en la Tierra, 3,7 en Marte, 1,6 en la Luna)', 'weight = mass × gravity (g ≈ 9.8 m/s² on Earth, 3.7 on Mars, 1.6 on the Moon)', 'peso = massa × gravidade (g ≈ 9,8 m/s² na Terra, 3,7 em Marte, 1,6 na Lua)');
const potential = F('E = m·g·h', 'energía de altura = masa × gravedad × altura', 'height energy = mass × gravity × height', 'energia de altura = massa × gravidade × altura');
const toSpeed = F('m·g·h = ½·m·v²', 'la energía de altura se vuelve energía de movimiento (la masa se cancela)', 'height energy turns into motion energy (the mass cancels out)', 'a energia de altura vira energia de movimento (a massa se cancela)');
const electromagnet = F('B ∝ N·I', 'la fuerza del electroimán crece con las vueltas de alambre y con la corriente; sin corriente, no hay imán', 'an electromagnet gets stronger with more turns of wire and more current; no current, no magnet', 'a força do eletroímã cresce com o número de voltas de fio e com a corrente; sem corrente, não tem ímã');
const friction = F('F_r = μ·N', 'rozamiento = coeficiente del material × fuerza con que el objeto aprieta la superficie', 'friction = material coefficient × how hard the object presses on the surface', 'atrito = coeficiente do material × força com que o objeto aperta a superfície');
const momentum = F('p = m·v', 'cantidad de movimiento = masa × velocidad: a igual velocidad, el más pesado empuja más fuerte', 'momentum = mass × velocity: at the same speed, the heavier one hits harder', 'quantidade de movimento = massa × velocidade: na mesma velocidade, o mais pesado empurra mais forte');
const drag = F('F = ½·ρ·C·A·v²', 'la fuerza del aire crece con su densidad, el tamaño del objeto y la velocidad al cuadrado; sin aire (ρ = 0) no hay fuerza', 'air force grows with air density, object size and speed squared; with no air (ρ = 0) there is no force', 'a força do ar cresce com a densidade dele, o tamanho do objeto e a velocidade ao quadrado; sem ar (ρ = 0) não tem força');

export const FORMULAS: Record<string, Formula> = {
  'w1-1': weight,
  'w1-4': F('x = v·t ;  y = ½·g·t²', 'hacia adelante avanza parejo (inercia) mientras cae cada vez más rápido: por eso dibuja una curva', 'it moves forward steadily (inertia) while falling faster and faster: that is why it draws a curve', 'para a frente, ele avança constante (inércia) enquanto cai cada vez mais rápido: por isso desenha uma curva'),
  'w1-6': F('F = m·g·sen θ', 'la fuerza que la empuja rampa abajo crece con la inclinación θ', 'the force pushing it down the ramp grows with the slope θ', 'a força que empurra rampa abaixo cresce com a inclinação θ'),
  'w1-5': friction,
  'w1-7': potential,
  'w1-8': F('μ rodar ≪ μ arrastrar', 'rodar roza decenas de veces menos que arrastrar: por eso se inventó la rueda', 'rolling has tens of times less friction than sliding: that is why the wheel was invented', 'rolar tem dezenas de vezes menos atrito que arrastar: por isso a roda foi inventada'),
  'w1-2': speedFromHeight,
  'w1-3': F('t = √(2·h / g)', 'el tiempo de caída depende de la altura y la gravedad, no de la masa (si el aire no frena)', 'fall time depends on height and gravity, not on mass (if the air does not slow it down)', 'o tempo de queda depende da altura e da gravidade, não da massa (se o ar não frear)'),
  'w2-1': elastic,
  'w2-6': F('F = k·x', 'ley de Hooke: cuanto más lo comprimís, más fuerza hace el resorte', 'Hooke’s law: the more you squeeze it, the harder the spring pushes', 'lei de Hooke: quanto mais você comprime a mola, mais força ela faz'),
  'w2-7': restitution,
  'w2-8': conserve,
  'w2-2': reflection,
  'w2-4': toSpeed,
  'w2-3': toSpeed,
  'w2-5': F('e = v_después / v_antes', 'coeficiente de restitución: 1 es un choque elástico (rebota todo), 0 es inelástico (no rebota)', 'coefficient of restitution: 1 is an elastic collision (full bounce), 0 is inelastic (no bounce)', 'coeficiente de restituição: 1 é uma colisão elástica (quica tudo), 0 é inelástica (não quica)'),
  'w3-1': F('E = ρ_aire·V·g > P', 'el empuje del aire es mayor que el peso del globo con helio, así que sube', 'the air’s buoyant push is bigger than the helium balloon’s weight, so it rises', 'o empuxo do ar é maior que o peso do balão de hélio, então ele sobe'),
  'w3-3': friction,
  'w3-2': newton2,
  'w3-4': inverseSquare,
  'w3-8': inverseSquare,
  'w3-5': F('P = V·I', 'potencia = voltaje × corriente: la pila da la energía, el interruptor decide si pasa', 'power = voltage × current: the battery gives the energy, the switch decides whether it flows', 'potência = tensão × corrente: a pilha dá a energia, o interruptor decide se ela passa'),
  'w3-6': wind,
  'w3-7': newton2,
  'w4-1': potential,
  'w4-6': F('ω₁·r₁ = ω₂·r₂', 'la correa mueve igual de rápido el borde de las dos ruedas: la rueda chica gira más rápido', 'the belt moves both rims at the same speed: the small wheel spins faster', 'a correia move a borda das duas rodas na mesma velocidade: a roda pequena gira mais rápido'),
  'w4-2': lever,
  'w4-4': F('F·d = ½·m·v²', 'trabajo = fuerza × distancia, y se convierte en energía de movimiento', 'work = force × distance, and it becomes motion energy', 'trabalho = força × distância, e ele se transforma em energia de movimento'),
  'w4-7': power,
  'w4-8': F('ω₂ = −ω₁·(z₁ / z₂)', 'dos engranajes que se tocan giran en sentidos contrarios (el signo menos)', 'two meshing gears turn in opposite directions (the minus sign)', 'duas engrenagens que se tocam giram em sentidos contrários (o sinal de menos)'),
  'w5-1': pendulum,
  'w5-6': pendulum,
  'w5-3': action,
  'w5-2': F('F = P / n', 'con poleas, la fuerza necesaria es el peso dividido por los tramos de cuerda que lo sostienen', 'with pulleys, the force needed is the weight divided by the rope sections holding it', 'com polias, a força necessária é o peso dividido pelos trechos de corda que o sustentam'),
  'w5-7': F('a = (m₁ − m₂)·g / (m₁ + m₂)', 'gana el lado más pesado, y cuanto más parecidas las masas, más despacio se mueve', 'the heavier side wins, and the closer the masses, the slower it moves', 'ganha o lado mais pesado, e quanto mais parecidas as massas, mais devagar ele se move'),
  'w5-8': power,
  'w5-4': drag,
  'w5-5': conserve,
  'w6-1': buoyancy,
  'w6-3': F('N–S atrae · N–N y S–S repelen', 'polos distintos se atraen, iguales se rechazan; la fuerza cae con la distancia (F ∝ 1/d²)', 'opposite poles attract, like poles repel; the force drops with distance (F ∝ 1/d²)', 'polos diferentes se atraem, iguais se repelem; a força cai com a distância (F ∝ 1/d²)'),
  'w6-2': gears,
  'w6-6': F('p = ρ·g·h', 'la presión del agua crece con la profundidad: por eso el agua siempre busca bajar', 'water pressure grows with depth: that is why water always flows downhill', 'a pressão da água cresce com a profundidade: por isso a água sempre procura descer'),
  'w6-8': ohm,
  'w6-4': reflection,
  'w6-7': F('1/f = 1/d₀ + 1/dᵢ', 'ecuación de las lentes: la lente junta la luz en su punto focal f', 'lens equation: the lens gathers light at its focal point f', 'equação das lentes: a lente junta a luz no seu ponto focal f'),
  'w6-5': solar,
  'w7-7': conserve,
  'w7-1': F('g = G·M / r²', 'la gravedad de un planeta depende de su masa M y de su radio r', 'a planet’s gravity depends on its mass M and radius r', 'a gravidade de um planeta depende da massa M e do raio r dele'),
  'w7-8': elastic,
  'w7-6': restitution,
  'w7-4': weight,
  'w7-3': conserve,
  'w7-2': F('ΣF = m·a', 'lo que cuenta es la suma de todas las fuerzas: elegí la que empuje para el lado que hace falta', 'what counts is the sum of all forces: pick the one that pushes the way you need', 'o que conta é a soma de todas as forças: escolha a que empurra para o lado que você precisa'),
  'w8-1': conserve,
  'w8-3': speedFromHeight,
  'w8-8': ohm,
  'w8-2': lever,
  'w8-4': F('VM total = VM₁ × VM₂', 'las ventajas mecánicas de las palancas en cadena se multiplican', 'the mechanical advantages of chained levers multiply', 'as vantagens mecânicas das alavancas em cadeia se multiplicam'),
  'w8-6': power,
  'w8-7': wind,
  'w8-5': conserve,
  'w9-2': drag,
  'w9-8': electromagnet,
  'w9-1': reflection,
  'w9-3': electromagnet,
  'w9-4': F('m_gas·v_gas = m_cohete·v_cohete', 'el gas que sale para atrás lleva la misma cantidad de movimiento que gana el cohete hacia adelante', 'the gas thrown backwards carries the same momentum the rocket gains forwards', 'o gás que sai para trás leva a mesma quantidade de movimento que o foguete ganha para a frente'),
  'w9-6': F('I = P / A', 'la lupa junta la misma luz en un área chiquita: la intensidad sube muchísimo', 'the lens packs the same light into a tiny area: the intensity shoots up', 'a lupa junta a mesma luz numa área pequenininha: a intensidade sobe muito'),
  'w9-5': solar,
  'w9-7': F('y = ½·g·t²', 'en el mismo tiempo, con g seis veces menor (1,6 m/s²), cae seis veces menos', 'in the same time, with g six times smaller (1.6 m/s²), it falls six times less', 'no mesmo tempo, com g seis vezes menor (1,6 m/s²), cai seis vezes menos'),
  'w10-4': momentum,
  'w10-6': conserve,
  'w10-2': F('ρ = m / V', 'densidad = masa ÷ volumen: se hunde lo que es más denso que el agua (1 g/cm³), como el acero (7,8 g/cm³)', 'density = mass ÷ volume: things denser than water (1 g/cm³) sink, like steel (7.8 g/cm³)', 'densidade = massa ÷ volume: afunda o que é mais denso que a água (1 g/cm³), como o aço (7,8 g/cm³)'),
  'w10-7': potential,
  'w10-1': F('sentido del último = (−1)ⁿ⁻¹', 'en un tren de n engranajes el sentido se alterna: con un número impar, el último gira como el primero', 'in a train of n gears the direction alternates: with an odd number, the last turns like the first', 'num trem de n engrenagens o sentido se alterna: com um número ímpar, a última gira como a primeira'),
  'w10-3': reflection,
  'w10-8': conserve,
};
