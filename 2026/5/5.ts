import * as tk from "jsr:@es-toolkit/es-toolkit";
import { exists } from "jsr:@std/fs/exists";

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Config ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
const PROD = Deno.args.some((arg) => arg === "prod");
const TWO = Deno.args.some((arg) => arg === "two");
const DEBUG = Deno.args.some((arg) => arg === "debug");
const inputFile = PROD ? "input.txt" : "input-test.txt";
console.log(`Using ${inputFile} (${PROD ? "PROD" : "TEST"})`);

console.debug = (...args: any[]) => PROD ? null : console.log(...args);

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Setup ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
if (!await exists(inputFile)) {
    console.error(`Where the fuck is ${inputFile}???`);
    Deno.exit(1);
}

const input = await Deno.readTextFile(inputFile);
const inputLines = input.trim().split(/\r?\n/g).map((l) => l.trim());
console.log(`Input lines: ${inputLines.length}`);

console.time("time");
// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Here be Dragons ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

enum Op {
    Append = '',
    Mult = '*',
    Div = '/',
    Replace = '->',
    Oct = 'oct',
    Backspace = 'bksp',
}

function act(state: number, val: number, op: Op, val2: number | null = null): number {
    switch (op) {
        case Op.Append:
            return state === 0 ? val : state * 10 + val;
        case Op.Mult:
            return state * val;
        case Op.Div:
            return Math.floor(state / val);
        case Op.Replace:
            // naive approach for now instead of looping throw log10
            return +(state.toString().replaceAll(val.toString(), val2!.toString()));
        case Op.Oct:
            return +state.toString(8);
        case Op.Backspace:
            return Math.floor(state / 10);
    }
}

// Parsing, e.g.
// [9] [*9] [/2] [1->9] [oct] [bksp]
type Button = { val: number, op: Op, val2: number | null };
const buttons: Array<Button> = [];

const parser = /\[(?<preop>[*\/])?(?<val>\d+)?(?<midop>->|oct|bksp)?(?<val2>\d+)?\]/g;

const matches = inputLines[0].matchAll(parser);
for (const seg of matches) {
    const { val, val2, preop, midop } = seg.groups as any;
    buttons.push({
        val: +val || 0,
        op: preop || midop || '',
        val2: +val2 || null
    });
}

console.dir(buttons);


function pressButton(state: number, button: Button): number {
    return act(state, button.val, button.op, button.val2);
}

function one() {
    const numbers = new Set<number>();
    const maxDepth = 3;

    function iteration(state: number, depth: number) {
        for (const button of buttons) {
            const nextState = pressButton(state, button);
            numbers.add(nextState);

            if (depth < maxDepth) {
                iteration(nextState, depth + 1);
            }
        }
    }

    iteration(0, 1);
    const sum = tk.sum([...numbers]);
    console.log(sum);

    //console.dir(numbers);
}

function two() {
    const numbers = new Set<number>();

    function iteration(state: number) {
        for (const button of buttons) {
            const nextState = pressButton(state, button);

            if (numbers.has(nextState) || nextState > 9999) {
                continue;
            }

            numbers.add(nextState);
            iteration(nextState);
        }
    }

    iteration(0);
    const sum = tk.sum([...numbers]);
    console.log(sum);

    //console.dir(numbers);
}

TWO ? two() : one();

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Here were Dragons ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
console.timeEnd("time");

