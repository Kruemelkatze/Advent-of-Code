import * as tk from "jsr:@es-toolkit/es-toolkit";
import { exists } from "jsr:@std/fs/exists";

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Config ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
const PROD = Deno.args.some((arg) => arg === "prod");
const TWO = Deno.args.some((arg) => arg === "two");
const inputFile = PROD ? "input.txt" : "input-test.txt";
console.log(`Using ${inputFile} (${PROD ? "PROD" : "TEST"})`);

console.debug = (...args: any[]) => PROD ? null : console.log(...args);

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Setup ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
if (!await exists(inputFile)) {
    console.error(`Where the fuck is ${inputFile}???`);
    Deno.exit(1);
}

const input = await Deno.readTextFile(inputFile);
let inputLines = input.trim().split(/\r?\n/g).map((l) => l.trim());
console.log(`Input lines: ${inputLines.length}`);

inputLines = TWO ? [inputLines.join('')] : inputLines;

console.time("time");
// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Here be Dragons ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

const lengths = [];

function doesPatternMatch(line: string, length: number): boolean {
    length = Math.max(length, 1); //thaha

    for (let offset = 0; offset < length; offset++) {
        let trackedChar: string | null = null;

        for (let p = offset; p < line.length; p += length) {
            const c = line[p];
            if (c === '?') {
                continue;
            }
            if (trackedChar === null) {
                trackedChar = c;
                continue;
            }
            if (trackedChar === c) {
                continue
            }

            return false;
        }
    }

    return true;
}

function findShortestPattern(line: string): number {
    for (let l = 1; l < line.length; l++) {
        if (doesPatternMatch(line, l)) {
            return l;
        }
    }
    return line.length; // Fallback
}

for (const line of inputLines) {
    const length = findShortestPattern(line);
    lengths.push(length);
    //console.log(line + " - " + length);
}


// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Here were Dragons ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
console.timeEnd("time");

console.log(tk.sum(lengths))