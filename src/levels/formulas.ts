import type { LStr } from '../core/types';

/**
 * The physics behind each level, written as a formula. Only adult profiles see it, under the
 * experiment card (see storage.isAdult). `f` is the formula itself (the same in every language);
 * `say` reads it in words. Levels whose idea is not a single law (design, systems) have none.
 */
export interface Formula { f: string; say: LStr }

const F = (f: string, es: string, en: string): Formula => ({ f, say: { es, en } });

const conserve = F('E inicial = E final + pérdidas', 'la energía no aparece ni desaparece: pasa de una forma a otra y una parte se pierde como calor y sonido', 'energy is neither created nor destroyed: it changes form, and some is lost as heat and sound');
const elastic = F('E = ½·k·x²', 'energía del resorte = ½ × rigidez × estiramiento²: el doble de compresión guarda cuatro veces más energía', 'spring energy = ½ × stiffness × stretch²: twice the squeeze stores four times the energy');
const restitution = F('h₂ = e²·h₁', 'altura del rebote = (coeficiente de restitución)² × altura de caída; e depende del material (0 = no rebota, 1 = rebote perfecto)', 'bounce height = (coefficient of restitution)² × drop height; e depends on the material (0 = no bounce, 1 = perfect bounce)');
const speedFromHeight = F('v = √(2·g·h)', 'la rapidez al llegar abajo depende solo de la altura, no del camino ni de la masa (sin rozamiento)', 'the speed at the bottom depends only on the height, not on the path or the mass (without friction)');
const ohm = F('I = V / R', 'corriente = voltaje ÷ resistencia: sin circuito cerrado no hay corriente', 'current = voltage ÷ resistance: without a closed circuit there is no current');
const power = F('E = P·t', 'energía eléctrica = potencia × tiempo: el generador entrega energía solo mientras gira', 'electrical energy = power × time: the generator only delivers energy while it spins');
const wind = F('P = ½·ρ·A·v³', 'potencia del viento = ½ × densidad del aire × área de las aspas × velocidad³: con el doble de viento, ocho veces más potencia', 'wind power = ½ × air density × blade area × speed³: twice the wind gives eight times the power');
const solar = F('P = η·I·A', 'potencia del panel = eficiencia × intensidad de la luz × área del panel', 'panel power = efficiency × light intensity × panel area');
const reflection = F('θᵢ = θᵣ', 'el ángulo con que llega la luz es igual al ángulo con que sale del espejo', 'the angle at which light arrives equals the angle at which it leaves the mirror');
const inverseSquare = F('F ∝ 1 / d²', 'la fuerza del imán cae muy rápido con la distancia: al doble de distancia, cuatro veces menos fuerza', 'magnetic force drops fast with distance: at twice the distance, a quarter of the force');
const pendulum = F('T = 2π·√(L / g)', 'el tiempo de ida y vuelta depende del largo de la cuerda y de la gravedad, no del peso', 'the time to swing back and forth depends on the string length and gravity, not on the weight');
const lever = F('F₁·d₁ = F₂·d₂', 'fuerza × distancia al punto de apoyo es igual de los dos lados de la palanca', 'force × distance to the pivot is equal on both sides of the lever');
const gears = F('ω₁·z₁ = ω₂·z₂', 'velocidad de giro × cantidad de dientes es igual en los dos engranajes; además giran en sentidos contrarios', 'spin speed × number of teeth is equal on both gears; they also turn in opposite directions');
const buoyancy = F('E = ρ_agua·V·g', 'empuje = densidad del agua × volumen sumergido × gravedad: flota lo que es menos denso que el agua', 'buoyancy = water density × submerged volume × gravity: whatever is less dense than water floats');
const newton2 = F('a = F / m', 'aceleración = fuerza ÷ masa: la misma fuerza acelera más a lo liviano', 'acceleration = force ÷ mass: the same force speeds up light things more');
const action = F('F₁₂ = −F₂₁', 'si un cuerpo empuja a otro, el otro lo empuja con la misma fuerza en sentido contrario', 'if one body pushes another, the other pushes back with the same force in the opposite direction');
const weight = F('P = m·g', 'peso = masa × gravedad (g ≈ 9,8 m/s² en la Tierra, 3,7 en Marte, 1,6 en la Luna)', 'weight = mass × gravity (g ≈ 9.8 m/s² on Earth, 3.7 on Mars, 1.6 on the Moon)');
const potential = F('E = m·g·h', 'energía de altura = masa × gravedad × altura', 'height energy = mass × gravity × height');
const toSpeed = F('m·g·h = ½·m·v²', 'la energía de altura se vuelve energía de movimiento (la masa se cancela)', 'height energy turns into motion energy (the mass cancels out)');
const electromagnet = F('B ∝ N·I', 'la fuerza del electroimán crece con las vueltas de alambre y con la corriente; sin corriente, no hay imán', 'an electromagnet gets stronger with more turns of wire and more current; no current, no magnet');
const friction = F('F_r = μ·N', 'rozamiento = coeficiente del material × fuerza con que el objeto aprieta la superficie', 'friction = material coefficient × how hard the object presses on the surface');
const momentum = F('p = m·v', 'cantidad de movimiento = masa × velocidad: a igual velocidad, el más pesado empuja más fuerte', 'momentum = mass × velocity: at the same speed, the heavier one hits harder');
const drag = F('F = ½·ρ·C·A·v²', 'la fuerza del aire crece con su densidad, el tamaño del objeto y la velocidad al cuadrado; sin aire (ρ = 0) no hay fuerza', 'air force grows with air density, object size and speed squared; with no air (ρ = 0) there is no force');

export const FORMULAS: Record<string, Formula> = {
  'w1-1': weight,
  'w1-4': F('x = v·t ;  y = ½·g·t²', 'hacia adelante avanza parejo (inercia) mientras cae cada vez más rápido: por eso dibuja una curva', 'it moves forward steadily (inertia) while falling faster and faster: that is why it draws a curve'),
  'w1-6': F('F = m·g·sen θ', 'la fuerza que la empuja rampa abajo crece con la inclinación θ', 'the force pushing it down the ramp grows with the slope θ'),
  'w1-5': friction,
  'w1-7': potential,
  'w1-8': F('μ rodar ≪ μ arrastrar', 'rodar roza decenas de veces menos que arrastrar: por eso se inventó la rueda', 'rolling has tens of times less friction than sliding: that is why the wheel was invented'),
  'w1-2': speedFromHeight,
  'w1-3': F('t = √(2·h / g)', 'el tiempo de caída depende de la altura y la gravedad, no de la masa (si el aire no frena)', 'fall time depends on height and gravity, not on mass (if the air does not slow it down)'),
  'w2-1': elastic,
  'w2-6': F('F = k·x', 'ley de Hooke: cuanto más lo comprimís, más fuerza hace el resorte', 'Hooke’s law: the more you squeeze it, the harder the spring pushes'),
  'w2-7': restitution,
  'w2-8': conserve,
  'w2-2': reflection,
  'w2-4': toSpeed,
  'w2-3': toSpeed,
  'w2-5': F('e = v_después / v_antes', 'coeficiente de restitución: 1 es un choque elástico (rebota todo), 0 es inelástico (no rebota)', 'coefficient of restitution: 1 is an elastic collision (full bounce), 0 is inelastic (no bounce)'),
  'w3-1': F('E = ρ_aire·V·g > P', 'el empuje del aire es mayor que el peso del globo con helio, así que sube', 'the air’s buoyant push is bigger than the helium balloon’s weight, so it rises'),
  'w3-3': friction,
  'w3-2': newton2,
  'w3-4': inverseSquare,
  'w3-8': inverseSquare,
  'w3-5': F('P = V·I', 'potencia = voltaje × corriente: la pila da la energía, el interruptor decide si pasa', 'power = voltage × current: the battery gives the energy, the switch decides whether it flows'),
  'w3-6': wind,
  'w3-7': newton2,
  'w4-1': potential,
  'w4-6': F('ω₁·r₁ = ω₂·r₂', 'la correa mueve igual de rápido el borde de las dos ruedas: la rueda chica gira más rápido', 'the belt moves both rims at the same speed: the small wheel spins faster'),
  'w4-2': lever,
  'w4-4': F('F·d = ½·m·v²', 'trabajo = fuerza × distancia, y se convierte en energía de movimiento', 'work = force × distance, and it becomes motion energy'),
  'w4-7': power,
  'w4-8': F('ω₂ = −ω₁·(z₁ / z₂)', 'dos engranajes que se tocan giran en sentidos contrarios (el signo menos)', 'two meshing gears turn in opposite directions (the minus sign)'),
  'w5-1': pendulum,
  'w5-6': pendulum,
  'w5-3': action,
  'w5-2': F('F = P / n', 'con poleas, la fuerza necesaria es el peso dividido por los tramos de cuerda que lo sostienen', 'with pulleys, the force needed is the weight divided by the rope sections holding it'),
  'w5-7': F('a = (m₁ − m₂)·g / (m₁ + m₂)', 'gana el lado más pesado, y cuanto más parecidas las masas, más despacio se mueve', 'the heavier side wins, and the closer the masses, the slower it moves'),
  'w5-8': power,
  'w5-4': drag,
  'w5-5': conserve,
  'w6-1': buoyancy,
  'w6-3': F('N–S atrae · N–N y S–S repelen', 'polos distintos se atraen, iguales se rechazan; la fuerza cae con la distancia (F ∝ 1/d²)', 'opposite poles attract, like poles repel; the force drops with distance (F ∝ 1/d²)'),
  'w6-2': gears,
  'w6-6': F('p = ρ·g·h', 'la presión del agua crece con la profundidad: por eso el agua siempre busca bajar', 'water pressure grows with depth: that is why water always flows downhill'),
  'w6-8': ohm,
  'w6-4': reflection,
  'w6-7': F('1/f = 1/d₀ + 1/dᵢ', 'ecuación de las lentes: la lente junta la luz en su punto focal f', 'lens equation: the lens gathers light at its focal point f'),
  'w6-5': solar,
  'w7-7': conserve,
  'w7-1': F('g = G·M / r²', 'la gravedad de un planeta depende de su masa M y de su radio r', 'a planet’s gravity depends on its mass M and radius r'),
  'w7-8': elastic,
  'w7-6': restitution,
  'w7-4': weight,
  'w7-3': conserve,
  'w7-2': F('ΣF = m·a', 'lo que cuenta es la suma de todas las fuerzas: elegí la que empuje para el lado que hace falta', 'what counts is the sum of all forces: pick the one that pushes the way you need'),
  'w8-1': conserve,
  'w8-3': speedFromHeight,
  'w8-8': ohm,
  'w8-2': lever,
  'w8-4': F('VM total = VM₁ × VM₂', 'las ventajas mecánicas de las palancas en cadena se multiplican', 'the mechanical advantages of chained levers multiply'),
  'w8-6': power,
  'w8-7': wind,
  'w8-5': conserve,
  'w9-2': drag,
  'w9-8': electromagnet,
  'w9-1': reflection,
  'w9-3': electromagnet,
  'w9-4': F('m_gas·v_gas = m_cohete·v_cohete', 'el gas que sale para atrás lleva la misma cantidad de movimiento que gana el cohete hacia adelante', 'the gas thrown backwards carries the same momentum the rocket gains forwards'),
  'w9-6': F('I = P / A', 'la lupa junta la misma luz en un área chiquita: la intensidad sube muchísimo', 'the lens packs the same light into a tiny area: the intensity shoots up'),
  'w9-5': solar,
  'w9-7': F('y = ½·g·t²', 'en el mismo tiempo, con g seis veces menor (1,6 m/s²), cae seis veces menos', 'in the same time, with g six times smaller (1.6 m/s²), it falls six times less'),
  'w10-4': momentum,
  'w10-6': conserve,
  'w10-2': F('ρ = m / V', 'densidad = masa ÷ volumen: se hunde lo que es más denso que el agua (1 g/cm³), como el acero (7,8 g/cm³)', 'density = mass ÷ volume: things denser than water (1 g/cm³) sink, like steel (7.8 g/cm³)'),
  'w10-7': potential,
  'w10-1': F('sentido del último = (−1)ⁿ⁻¹', 'en un tren de n engranajes el sentido se alterna: con un número impar, el último gira como el primero', 'in a train of n gears the direction alternates: with an odd number, the last turns like the first'),
  'w10-3': reflection,
  'w10-8': conserve,
};
