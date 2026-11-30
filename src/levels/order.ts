import { ORDER_W1 } from './plus/w1';
import { ORDER_W2 } from './plus/w2';
import { ORDER_W3 } from './plus/w3';
import { ORDER_W4 } from './plus/w4';
import { ORDER_W5 } from './plus/w5';
import { ORDER_W6 } from './plus/w6';
import { ORDER_W7 } from './plus/w7';
import { ORDER_W8 } from './plus/w8';
import { ORDER_W9 } from './plus/w9';
import { ORDER_W10 } from './plus/w10';

/** Play order inside each world; each world's list lives in its src/levels/plus/wN.ts file. */
export const ORDER: Record<number, string[]> = { 1: ORDER_W1, 2: ORDER_W2, 3: ORDER_W3, 4: ORDER_W4, 5: ORDER_W5, 6: ORDER_W6, 7: ORDER_W7, 8: ORDER_W8, 9: ORDER_W9, 10: ORDER_W10 };
