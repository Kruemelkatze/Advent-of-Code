import * as tk from "jsr:@es-toolkit/es-toolkit";
import { exists } from "jsr:@std/fs/exists";

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Config ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
const PROD = Deno.args.some((arg) => arg === "prod");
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
const checkDiagonal = true;

const width = inputLines[0].length ?? 0;
const height = inputLines.length;

const map = new Map<number, boolean>();
function get(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < width && y < height && map.get(y * width + x) === true;
}

function set(x: number, y: number): void {
    map.set(y * width + x, true);
}

for (let y = 0; y < inputLines.length; y++) {
    for (let x = 0; x < inputLines[y].length; x++) {
        if (inputLines[y][x] === '#') {
            set(x, y);
        }
    }
}

function checkSquare(x: number, y: number, x2: number, y2: number): boolean {
    const dx = x2 - x, dy = y2 - y;

    if (!checkDiagonal && dx != 0 && dy != 0) {
        return false;
    }



    if (get(x + dx, y + dy) && (y + dx > y) && get(x - dy, y + dx) && get(x + dx - dy, y + dy + dx)) {
        //console.log("\n\t" + (x) + "," + (y))
        //console.log("\t" + (x + dx) + "," + (y + dy))
        //console.log("\t" + (x - dy) + "," + (y + dx))
        //console.log("\t" + (x + dx - dy) + "," + (y + dy + dx))
        return true;
    }

    return false;
}

//[...map.keys()].map(k => console.log(k % width+ "," + Math.floor(k / width)));


const squares = [];
const keys = [...map.keys()];
for (let i = 0; i < keys.length; i++) {
    const current = keys[i];
    const x = current % width;
    const y = Math.floor(current / width);

    for (let c = i + 1; c < keys.length; c++) {
        const candidate = keys[c];
        const cx = candidate % width;
        const cy = Math.floor(candidate / width);

        if (checkSquare(x, y, cx, cy)) {
            squares.push([x, y, cx, cy]);
        }
    }

}

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Here were Dragons ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
console.timeEnd("time");


console.log(squares);
console.log(squares.length)