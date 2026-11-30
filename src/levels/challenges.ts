import type { Challenge } from '../core/challenge';

/**
 * "Desafíos extra" of every level (they open once the level is won): rule + a reference
 * solution that proves it can be done (tests/challenges.test.ts runs every one of them).
 * Found with scripts/challenge-search.ts. Gravity: 0.17 = Moon, 2.5 = Jupiter, 1 = Earth.
 */
export const CHALLENGES: Record<string, Challenge[]> = {
  'w1-1': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 390, y: 340, a: 30, w: 320}] },
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'plank', x: 290, y: 270, a: 30, w: 280}] },
  ],
  'w1-4': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 280, y: 340, a: 15, w: 360}] },
  ],
  'w1-6': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 620, y: 572, a: 30, w: 480}] },
  ],
  'w1-5': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 360, y: 340, a: 30, w: 360},{t: 'plank', x: 610, y: 560, a: 60, w: 240}] },
    { id: 'fast', rule: {kind: 'fast', sec: 4}, solution: [{t: 'plank', x: 370, y: 310, a: 45, w: 360},{t: 'plank', x: 590, y: 600, a: 30, w: 120}] },
  ],
  'w1-7': [
    { id: 'fast', rule: {kind: 'fast', sec: 6}, solution: [{t: 'plank', x: 370, y: 240, a: 15, w: 480}] },
  ],
  'w1-8': [
    { id: 'fast', rule: {kind: 'fast', sec: 3}, solution: [{t: 'plank', x: 230, y: 530, a: 45, w: 400}] },
  ],
  'w1-2': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 1200, y: 270, a: 300, w: 240},{t: 'plank', x: 820, y: 560, a: 15, w: 320}] },
  ],
  'w1-3': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 180, y: 380, a: 15, w: 280},{t: 'plank', x: 1080, y: 540, a: 330, w: 240}] },
  ],
  'w2-1': [
    { id: 'fast', rule: {kind: 'fast', sec: 3}, solution: [{t: 'trampoline', x: 210, y: 590, a: 30}] },
  ],
  'w2-6': [
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'spring', x: 590, y: 590, a: 180}] },
  ],
  'w2-7': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 400, y: 340, a: 15, w: 480}] },
    { id: 'fast', rule: {kind: 'fast', sec: 4}, solution: [{t: 'plank', x: 100, y: 580, a: 345, w: 200}] },
  ],
  'w2-8': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'trampoline', x: 880, y: 740, a: 15}] },
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'trampoline', x: 840, y: 680}] },
  ],
  'w2-2': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'trampoline', x: 200, y: 700, a: 15}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'trampoline', x: 200, y: 720, a: 15},{t: 'plank', x: 980, y: 600, a: 90, w: 120}] },
  ],
  'w2-4': [
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'trampoline', x: 180, y: 510, a: 15}] },
  ],
  'w2-3': [
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'plank', x: 230, y: 510, a: 45, w: 400},{t: 'plank', x: 780, y: 700, a: 345, w: 400}] },
  ],
  'w2-5': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'trampoline', x: 150, y: 590, a: 15},{t: 'trampoline', x: 490, y: 700, a: 30}] },
  ],
  'w3-1': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'cactus', x: 700, y: 370, a: 0}] },
    { id: 'fast', rule: {kind: 'fast', sec: 5}, solution: [{t: 'cactus', x: 880, y: 320, a: 90}] },
  ],
  'w3-3': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'conveyor', x: 340, y: 460, w: 360}] },
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'conveyor', x: 440, y: 360, w: 480}] },
  ],
  'w3-2': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'fan', x: 280, y: 270}] },
  ],
  'w3-4': [
    { id: 'no-magnet', rule: {kind: 'without', part: 'magnet'}, solution: [{t: 'plank', x: 390, y: 380, a: 30, w: 120}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 200, y: 510, a: 75, w: 200},{t: 'magnet', x: 610, y: 310, a: 0}] },
    { id: 'budget', rule: {kind: 'budget', max: 1}, solution: [{t: 'magnet', x: 470, y: 130, a: 270, f: true}] },
  ],
  'w3-5': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'trampoline', x: 90, y: 400, a: 225}] },
    { id: 'budget', rule: {kind: 'budget', max: 1}, solution: [{t: 'plank', x: 210, y: 300, a: 45, w: 360}] },
  ],
  'w3-6': [
    { id: 'no-fan', rule: {kind: 'without', part: 'fan'}, solution: [{t: 'belt', x: 570, y: 654, x2: 820, y2: 720},{t: 'magnet', x: 580, y: 680, a: 270, f: false}] },
  ],
  'w3-7': [
    { id: 'no-fan', rule: {kind: 'without', part: 'fan'}, solution: [{t: 'trampoline', x: 320, y: 270, a: 135}] },
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'fan', x: 200, y: 280},{t: 'trampoline', x: 340, y: 110, a: 285}] },
  ],
  'w3-8': [
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'magnet', x: 620, y: 340, a: 90, f: true},{t: 'cable', x: 788, y: 755, x2: 582, y2: 370},{t: 'cable', x: 582, y: 370, x2: 980, y2: 760},{t: 'fan', x: 1100, y: 720, a: 270}] },
  ],
  'w4-1': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 360, y: 290, a: 15, w: 440}] },
    { id: 'sparks', rule: {kind: 'sparks'}, solution: [{t: 'plank', x: 240, y: 520, a: 75, w: 440}] },
  ],
  'w4-6': [
    { id: 'no-motor', rule: {kind: 'without', part: 'motor'}, solution: [{t: 'gear', x: 800, y: 700, w: 50}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'motor', x: 530, y: 600},{t: 'belt', x: 530, y: 600, x2: 253, y2: 560},{t: 'fan', x: 650, y: 380, a: 270, f: true}] },
    { id: 'fast', rule: {kind: 'fast', sec: 3}, solution: [{t: 'motor', x: 850, y: 690},{t: 'belt', x: 850, y: 690, x2: 253, y2: 560},{t: 'gear', x: 800, y: 220, w: 70},{t: 'fan', x: 1000, y: 140, a: 135}] },
  ],
  'w4-3': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'ball', x: 560, y: 180}] },
    { id: 'budget', rule: {kind: 'budget', max: 1}, solution: [{t: 'ball', x: 550, y: 310}] },
    { id: 'sparks', rule: {kind: 'sparks'}, solution: [{t: 'ball', x: 220, y: 120},{t: 'plank', x: 230, y: 580, a: 30, w: 440}] },
  ],
  'w4-2': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'steelball', x: 510, y: 30}] },
  ],
  'w4-4': [
    { id: 'fast', rule: {kind: 'fast', sec: 3}, solution: [{t: 'seesaw', x: 480, y: 630},{t: 'ball', x: 590, y: 240}] },
  ],
  'w4-7': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'generator', x: 890, y: 470},{t: 'cable', x: 912, y: 510, x2: 1180, y2: 768},{t: 'gear', x: 510, y: 320, w: 40}] },
    { id: 'fast', rule: {kind: 'fast', sec: 2}, solution: [{t: 'generator', x: 1110, y: 400},{t: 'cable', x: 1132, y: 440, x2: 1180, y2: 768},{t: 'gear', x: 1120, y: 370, w: 50}] },
  ],
  'w4-8': [
    { id: 'no-wheel', rule: {kind: 'without', part: 'wheel'}, solution: [{t: 'gear', x: 140, y: 340, w: 90}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'wheel', x: 1060, y: 700, w: 20},{t: 'belt', x: 1060, y: 700, x2: 403, y2: 620},{t: 'wheel', x: 390, y: 590, w: 60}] },
    { id: 'fast', rule: {kind: 'fast', sec: 2}, solution: [{t: 'wheel', x: 70, y: 560, w: 50},{t: 'belt', x: 70, y: 560, x2: 373, y2: 600},{t: 'gear', x: 140, y: 340, w: 80},{t: 'wheel', x: 110, y: 160, w: 40}] },
  ],
  'w4-5': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'trampoline', x: 130, y: 160, a: 45}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 290, y: 280, a: 15, w: 480},{t: 'plank', x: 120, y: 400, a: 15, w: 200}] },
  ],
  'w5-1': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'scissors', x: 570, y: 320, a: 225, f: true}] },
  ],
  'w5-3': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'rocket', x: 400, y: 340, a: 75}] },
  ],
  'w5-2': [
    { id: 'no-steelball', rule: {kind: 'without', part: 'steelball'}, solution: [{t: 'feather', x: 530, y: 440},{t: 'ball', x: 560, y: 300}] },
  ],
  'w5-6': [
    { id: 'no-ball', rule: {kind: 'without', part: 'ball'}, solution: [{t: 'balloon', x: 590, y: 510}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'ball', x: 100, y: 100},{t: 'cord', x: 100, y: 100, x2: 420, y2: 147}] },
  ],
  'w5-7': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'steelball', x: 680, y: 380},{t: 'cord', x: 600, y: 744, px: 640, py: 180, x2: 680, y2: 380}] },
  ],
  'w5-8': [
    { id: 'no-cactus', rule: {kind: 'without', part: 'cactus'}, solution: [{t: 'belt', x: 820, y: 650, x2: 1060, y2: 680},{t: 'wheel', x: 190, y: 100, w: 80}] },
    { id: 'fast', rule: {kind: 'fast', sec: 2}, solution: [{t: 'cactus', x: 500, y: 600, a: 270},{t: 'belt', x: 820, y: 650, x2: 1060, y2: 680}] },
  ],
  'w5-4': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 400, y: 480, a: 45, w: 480},{t: 'cactus', x: 890, y: 600, a: 270},{t: 'fan', x: 460, y: 230, a: 270}] },
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'plank', x: 370, y: 530, a: 30, w: 480},{t: 'cactus', x: 900, y: 630, a: 90},{t: 'fan', x: 230, y: 350, a: 0}] },
  ],
  'w5-5': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'scissors', x: 370, y: 280, a: 315, f: true},{t: 'plank', x: 960, y: 330, a: 60, w: 400}] },
    { id: 'sparks', rule: {kind: 'sparks'}, solution: [{t: 'scissors', x: 440, y: 170, a: 315, f: true},{t: 'plank', x: 920, y: 360, a: 60, w: 440},{t: 'plank', x: 640, y: 90, a: 135, w: 160}] },
  ],
  'w6-1': [
    { id: 'no-steelball', rule: {kind: 'without', part: 'steelball'}, solution: [{t: 'ball', x: 710, y: 210},{t: 'crate', x: 740, y: 410}] },
  ],
  'w6-3': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'magnet', x: 480, y: 240, a: 0, f: true}] },
  ],
  'w6-2': [
    { id: 'fast', rule: {kind: 'fast', sec: 2}, solution: [{t: 'gear', x: 610, y: 370, w: 90}] },
  ],
  'w6-6': [
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'pipe', x: 417, y: 360, a: 15, w: 400}] },
  ],
  'w6-8': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'cable', x: 480, y: 764, x2: 396, y2: 180},{t: 'pipe', x: 590, y: 510, a: 30, w: 400}] },
  ],
  'w6-4': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'mirror', x: 400, y: 300, a: 315},{t: 'mirror', x: 400, y: 80, a: 315}] },
  ],
  'w6-7': [
    { id: 'fast', rule: {kind: 'fast', sec: 4}, solution: [{t: 'mirror', x: 110, y: 250, a: 315},{t: 'lens', x: 740, y: 250},{t: 'fan', x: 270, y: 700, a: 0}] },
  ],
  'w6-5': [
    { id: 'no-gear', rule: {kind: 'without', part: 'gear'}, solution: [{t: 'mirror', x: 420, y: 170, a: 315},{t: 'mirror', x: 400, y: 90, a: 315},{t: 'plank', x: 450, y: 650, a: 135, w: 200}] },
    { id: 'fast', rule: {kind: 'fast', sec: 2}, solution: [{t: 'mirror', x: 430, y: 170, a: 315},{t: 'mirror', x: 410, y: 80, a: 315},{t: 'gear', x: 630, y: 430, w: 60},{t: 'plank', x: 450, y: 330, a: 15, w: 200}] },
  ],
  'w7-7': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'belt', x: 340, y: 690, x2: 620, y2: 690},{t: 'cable', x: 642, y: 730, x2: 900, y2: 768}] },
  ],
  'w7-1': [
    { id: 'earth', rule: {kind: 'gravity', g: 1}, solution: [{t: 'trampoline', x: 130, y: 290, a: 60}] },
    { id: 'fast', rule: {kind: 'fast', sec: 8}, solution: [{t: 'trampoline', x: 90, y: 320, a: 45},{t: 'plank', x: 760, y: 590, a: 0, w: 200},{t: 'fan', x: 620, y: 220, a: 0},{t: 'plank', x: 270, y: 170, a: 180, w: 200}] },
  ],
  'w7-8': [
    { id: 'no-spring', rule: {kind: 'without', part: 'spring'}, solution: [{t: 'magnet', x: 750, y: 370, a: 180, f: false},{t: 'trampoline', x: 860, y: 370, a: 150}] },
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'magnet', x: 470, y: 290, a: 180, f: true},{t: 'trampoline', x: 710, y: 620, a: 195}] },
    { id: 'earth', rule: {kind: 'gravity', g: 1}, solution: [{t: 'magnet', x: 520, y: 310, a: 0, f: false},{t: 'spring', x: 290, y: 500, a: 270}] },
  ],
  'w7-6': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'fan', x: 200, y: 150, a: 135}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 300, y: 460, a: 30, w: 300},{t: 'fan', x: 770, y: 280, a: 0},{t: 'plank', x: 670, y: 550, a: 0, w: 160}] },
  ],
  'w7-5': [
    { id: 'no-trampoline', rule: {kind: 'without', part: 'trampoline'}, solution: [{t: 'plank', x: 190, y: 230, a: 30, w: 240},{t: 'conveyor', x: 290, y: 350, w: 240}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'trampoline', x: 80, y: 730, a: 30}] },
  ],
  'w7-4': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'trampoline', x: 70, y: 470, a: 45},{t: 'trampoline', x: 660, y: 390, a: 30}] },
    { id: 'earth', rule: {kind: 'gravity', g: 1}, solution: [{t: 'trampoline', x: 80, y: 480, a: 15},{t: 'trampoline', x: 640, y: 370, a: 0}] },
  ],
  'w7-3': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'cable', x: 980, y: 764, x2: 400, y2: 262},{t: 'trampoline', x: 160, y: 590, a: 45}] },
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'cable', x: 980, y: 764, x2: 420, y2: 282},{t: 'trampoline', x: 150, y: 470, a: 45},{t: 'conveyor', x: 570, y: 220, w: 160},{t: 'plank', x: 140, y: 610, a: 45, w: 60}] },
    { id: 'fast', rule: {kind: 'fast', sec: 5}, solution: [{t: 'conveyor', x: 340, y: 410, w: 480},{t: 'plank', x: 690, y: 640, a: 45, w: 240},{t: 'cable', x: 980, y: 764, x2: 420, y2: 282},{t: 'trampoline', x: 150, y: 330, a: 60}] },
  ],
  'w7-2': [
    { id: 'no-magnet', rule: {kind: 'without', part: 'magnet'}, solution: [{t: 'plank', x: 390, y: 400, a: 15, w: 240},{t: 'trampoline', x: 970, y: 320, a: 330},{t: 'fan', x: 220, y: 480, a: 180, f: true}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'plank', x: 320, y: 410, a: 15, w: 240},{t: 'magnet', x: 690, y: 490, a: 180, f: false},{t: 'trampoline', x: 980, y: 360, a: 285},{t: 'plank', x: 320, y: 540, a: 195, w: 200}] },
    { id: 'budget', rule: {kind: 'budget', max: 2}, solution: [{t: 'plank', x: 400, y: 420, a: 15, w: 240},{t: 'trampoline', x: 970, y: 300, a: 330}] },
  ],
  'w8-1': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'trampoline', x: 90, y: 730, a: 15}] },
  ],
  'w8-3': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'scissors', x: 300, y: 270, a: 90},{t: 'trampoline', x: 480, y: 470, a: 45}] },
    { id: 'budget', rule: {kind: 'budget', max: 1}, solution: [{t: 'scissors', x: 380, y: 240, a: 0, f: false}] },
  ],
  'w8-8': [
    { id: 'fast', rule: {kind: 'fast', sec: 4}, solution: [{t: 'bell', x: 510, y: 340},{t: 'belt', x: 870, y: 560, x2: 833, y2: 260},{t: 'ball', x: 540, y: 120},{t: 'plank', x: 680, y: 410, a: 15, w: 200}] },
  ],
  'w8-2': [
    { id: 'fast', rule: {kind: 'fast', sec: 6}, solution: [{t: 'steelball', x: 290, y: 80},{t: 'cord', x: 240, y: 744, px: 280, py: 100, x2: 290, y2: 80},{t: 'plank', x: 930, y: 460, a: 315, w: 400}] },
  ],
  'w8-4': [
    { id: 'fast', rule: {kind: 'fast', sec: 6}, solution: [{t: 'scissors', x: 410, y: 90, a: 45, f: true},{t: 'plank', x: 1150, y: 410, a: 300, w: 280},{t: 'plank', x: 1030, y: 650, a: 270, w: 120},{t: 'fan', x: 370, y: 460, a: 135}] },
  ],
  'w8-6': [
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'ball', x: 450, y: 420},{t: 'belt', x: 250, y: 703, x2: 560, y2: 720},{t: 'cable', x: 582, y: 760, x2: 760, y2: 768},{t: 'cable', x: 760, y: 768, x2: 860, y2: 304},{t: 'magnet', x: 340, y: 340, a: 0, f: false},{t: 'fan', x: 990, y: 380, a: 135}] },
  ],
  'w8-7': [
    { id: 'no-pipe', rule: {kind: 'without', part: 'pipe'}, solution: [{t: 'belt', x: 330, y: 200, x2: 520, y2: 730},{t: 'cable', x: 542, y: 770, x2: 616, y2: 160},{t: 'plank', x: 950, y: 290, a: 225, w: 280},{t: 'wheel', x: 660, y: 210, w: 50}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'belt', x: 330, y: 200, x2: 560, y2: 720},{t: 'cable', x: 582, y: 760, x2: 616, y2: 160},{t: 'pipe', x: 730, y: 400, a: 345, w: 120},{t: 'pipe', x: 1000, y: 410, a: 330, w: 200},{t: 'plank', x: 750, y: 570, a: 135, w: 80}] },
    { id: 'fast', rule: {kind: 'fast', sec: 3}, solution: [{t: 'belt', x: 330, y: 200, x2: 560, y2: 720},{t: 'cable', x: 582, y: 760, x2: 616, y2: 160},{t: 'pipe', x: 761, y: 420, a: 15, w: 160},{t: 'wheel', x: 950, y: 400, w: 30},{t: 'plank', x: 500, y: 660, a: 30, w: 200}] },
  ],
  'w8-5': [
    { id: 'no-scissors', rule: {kind: 'without', part: 'scissors'}, solution: [{t: 'magnet', x: 720, y: 70, a: 0, f: false},{t: 'plank', x: 380, y: 460, a: 30, w: 160}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'scissors', x: 110, y: 250, a: 0, f: true},{t: 'trampoline', x: 120, y: 690, a: 15},{t: 'plank', x: 1200, y: 480, a: 315, w: 160},{t: 'magnet', x: 660, y: 650, a: 270, f: true}] },
    { id: 'fast', rule: {kind: 'fast', sec: 8}, solution: [{t: 'scissors', x: 110, y: 220, a: 180, f: false},{t: 'trampoline', x: 80, y: 720, a: 15},{t: 'plank', x: 1150, y: 500, a: 345, w: 240},{t: 'magnet', x: 1150, y: 350, a: 270}] },
  ],
  'w9-2': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'mirror', x: 1120, y: 100, a: 315},{t: 'mirror', x: 1080, y: 690, a: 315},{t: 'fan', x: 440, y: 300, a: 90, f: true}] },
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'mirror', x: 1070, y: 150, a: 315},{t: 'mirror', x: 1110, y: 630, a: 315},{t: 'fan', x: 410, y: 490, a: 225, f: true}] },
  ],
  'w9-8': [
    { id: 'no-mirror', rule: {kind: 'without', part: 'mirror'}, solution: [{t: 'cable', x: 860, y: 706, x2: 1150, y2: 436},{t: 'barmagnet', x: 610, y: 190},{t: 'lens', x: 630, y: 500, a: 285}] },
  ],
  'w9-1': [
    { id: 'jupiter', rule: {kind: 'gravity', g: 2.5}, solution: [{t: 'mirror', x: 400, y: 700, a: 315},{t: 'mirror', x: 400, y: 150, a: 315},{t: 'mirror', x: 640, y: 150, a: 45}] },
  ],
  'w9-3': [
    { id: 'no-barmagnet', rule: {kind: 'without', part: 'barmagnet'}, solution: [{t: 'mirror', x: 1150, y: 110, a: 45},{t: 'mirror', x: 1150, y: 280, a: 315},{t: 'cable', x: 996, y: 300, x2: 380, y2: 515},{t: 'steelball', x: 1120, y: 160}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'barmagnet', x: 450, y: 450, f: true},{t: 'mirror', x: 1130, y: 80, a: 45},{t: 'mirror', x: 1150, y: 280, a: 315},{t: 'cable', x: 996, y: 300, x2: 380, y2: 515},{t: 'steelball', x: 950, y: 150}] },
    { id: 'budget', rule: {kind: 'budget', max: 3}, solution: [{t: 'barmagnet', x: 990, y: 470, f: true},{t: 'mirror', x: 1170, y: 100, a: 45},{t: 'mirror', x: 1160, y: 300, a: 315}] },
  ],
  'w9-4': [
    { id: 'budget', rule: {kind: 'budget', max: 2}, solution: [{t: 'rocket', x: 640, y: 40, a: 180},{t: 'mirror', x: 570, y: 330, a: 285}] },
  ],
  'w9-6': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'mirror', x: 90, y: 300, a: 45},{t: 'lens', x: 400, y: 300},{t: 'belt', x: 500, y: 703, x2: 820, y2: 720},{t: 'cable', x: 842, y: 760, x2: 1150, y2: 336}] },
  ],
  'w9-5': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'barmagnet', x: 360, y: 180, f: true},{t: 'mirror', x: 910, y: 90, a: 45},{t: 'mirror', x: 920, y: 380, a: 45},{t: 'fan', x: 290, y: 330, a: 315}] },
    { id: 'earth', rule: {kind: 'gravity', g: 1}, solution: [{t: 'barmagnet', x: 290, y: 390, f: true},{t: 'mirror', x: 900, y: 120, a: 45},{t: 'mirror', x: 880, y: 390, a: 45},{t: 'fan', x: 130, y: 500, a: 45, f: false},{t: 'plank', x: 410, y: 710, a: 345, w: 200}] },
    { id: 'budget', rule: {kind: 'budget', max: 3}, solution: [{t: 'barmagnet', x: 470, y: 220, f: true},{t: 'mirror', x: 880, y: 130, a: 45},{t: 'mirror', x: 870, y: 390, a: 45}] },
  ],
  'w9-7': [
    { id: 'earth', rule: {kind: 'gravity', g: 1}, solution: [{t: 'mirror', x: 420, y: 710, a: 15},{t: 'cable', x: 146, y: 560, x2: 640, y2: 768},{t: 'cable', x: 640, y: 768, x2: 99, y2: 321},{t: 'fan', x: 380, y: 130, a: 45, f: true},{t: 'mirror', x: 660, y: 440, a: 165},{t: 'plank', x: 90, y: 570, a: 270, w: 200}] },
  ],
  'w10-4': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'steelball', x: 40, y: 200},{t: 'ball', x: 480, y: 170},{t: 'balloon', x: 490, y: 600}] },
    { id: 'budget', rule: {kind: 'budget', max: 2}, solution: [{t: 'steelball', x: 20, y: 210},{t: 'ball', x: 820, y: 590}] },
    { id: 'fast', rule: {kind: 'fast', sec: 2}, solution: [{t: 'steelball', x: 40, y: 210},{t: 'ball', x: 1020, y: 380},{t: 'plank', x: 1020, y: 540, a: 330, w: 280},{t: 'balloon', x: 130, y: 190}] },
  ],
  'w10-6': [
    { id: 'fast', rule: {kind: 'fast', sec: 3}, solution: [{t: 'bone', x: 390, y: 660},{t: 'belt', x: 1170, y: 703, x2: 960, y2: 720},{t: 'cable', x: 982, y: 760, x2: 800, y2: 768}] },
  ],
  'w10-2': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'scissors', x: 280, y: 290, a: 45},{t: 'cable', x: 1200, y: 768, x2: 940, y2: 652},{t: 'trampoline', x: 450, y: 670, a: 75}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'scissors', x: 320, y: 150, f: false, a: 0},{t: 'plank', x: 530, y: 590, a: 105, w: 200},{t: 'cable', x: 1200, y: 768, x2: 940, y2: 652},{t: 'trampoline', x: 230, y: 230, a: 225}] },
  ],
  'w10-7': [
    { id: 'no-steelball', rule: {kind: 'without', part: 'steelball'}, solution: [{t: 'belt', x: 600, y: 120, x2: 900, y2: 720},{t: 'cable', x: 922, y: 760, x2: 1060, y2: 768},{t: 'balloon', x: 640, y: 530},{t: 'spring', x: 580, y: 90, a: 0}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'steelball', x: 700, y: 190},{t: 'cord', x: 700, y: 190, px: 600, py: 120, x2: 640, y2: 750},{t: 'belt', x: 600, y: 120, x2: 900, y2: 720},{t: 'cable', x: 922, y: 760, x2: 1060, y2: 768}] },
  ],
  'w10-1': [
    { id: 'no-gear', rule: {kind: 'without', part: 'gear'}, solution: [{t: 'ball', x: 710, y: 200},{t: 'domino', x: 730, y: 120}] },
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'gear', x: 390, y: 310, w: 30},{t: 'gear', x: 450, y: 310, w: 70},{t: 'domino', x: 760, y: 210},{t: 'ball', x: 660, y: 420}] },
    { id: 'budget', rule: {kind: 'budget', max: 2}, solution: [{t: 'gear', x: 590, y: 280, w: 60},{t: 'domino', x: 340, y: 310}] },
  ],
  'w10-3': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'scissors', x: 350, y: 400},{t: 'mirror', x: 600, y: 300, a: 45},{t: 'mirror', x: 600, y: 640, a: 45}] },
  ],
  'w10-5': [
    { id: 'no-plank', rule: {kind: 'without', part: 'plank'}, solution: [{t: 'mirror', x: 770, y: 90, a: 45},{t: 'gear', x: 250, y: 460, w: 50},{t: 'gear', x: 350, y: 460, w: 40},{t: 'cactus', x: 1200, y: 220, a: 270},{t: 'gear', x: 450, y: 480, w: 90}] },
    { id: 'budget', rule: {kind: 'budget', max: 4}, solution: [{t: 'mirror', x: 750, y: 80, a: 45},{t: 'gear', x: 190, y: 240, w: 70},{t: 'cactus', x: 1200, y: 220, a: 0},{t: 'plank', x: 390, y: 550, a: 285, w: 200}] },
    { id: 'fast', rule: {kind: 'fast', sec: 2}, solution: [{t: 'mirror', x: 790, y: 100, a: 45},{t: 'cactus', x: 1140, y: 220, a: 90},{t: 'plank', x: 800, y: 590, a: 15, w: 240},{t: 'gear', x: 450, y: 450, w: 50}] },
  ],
  'w10-8': [
    { id: 'moon', rule: {kind: 'gravity', g: 0.17}, solution: [{t: 'belt', x: 960, y: 703, x2: 1180, y2: 720},{t: 'bell', x: 1090, y: 440},{t: 'wheel', x: 1070, y: 230, w: 60}] },
    { id: 'fast', rule: {kind: 'fast', sec: 6}, solution: [{t: 'plank', x: 530, y: 360, w: 200, a: 30},{t: 'belt', x: 960, y: 703, x2: 1180, y2: 720},{t: 'wheel', x: 1050, y: 660, w: 60}] },
  ],
};
