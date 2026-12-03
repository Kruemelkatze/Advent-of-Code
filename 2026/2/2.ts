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
// Waypoints
// roygbv
const waypoints = "roygbv";

const moveMap = {} as any;
const indices = {} as any;
for (let i = 0; i < waypoints.length; i++) {
    const wp = waypoints[i];
    indices[wp] = i;

    const moveMapTo = {} as any;
    moveMap[wp] = moveMapTo;
    for (let j = 0; j < waypoints.length; j++) {
        const wpTo = waypoints[j];
        moveMapTo[wpTo] = j > i ? j - i : waypoints.length - (i - j);
    }
}

console.dir(moveMap);

// 1
const ONE = Deno.args.some((arg) => arg === "1");

function performCommands(l: string): number {
    console.log(l);

    const commands = [...l.trim()]
    let state = waypoints[0];

    const steps = commands.map(c => {
        const cnt = moveMap[state][c];
        state = c;
        return cnt;
    });


    const stepCount = tk.sum(steps);
    //console.dir(steps)
    //console.log(stepCount)

    return stepCount;
}

if (ONE) {
    for (const l of inputLines) {
        console.log(performCommands(l));
    }
} else {
    for (const l of inputLines) {
        const commands = [...l.trim()];
        console.log("\n"+commands);
        let grouped: any = tk.groupBy(commands, c => c);
        grouped = [...Object.values(grouped)];
        grouped = grouped.sort((arr, brr) => {
            if (arr[0] === waypoints[0]) {
                return -1
            }
            if (brr[0] === waypoints[0]) {
                return 1;
            }
            
            return indices[arr[0]] > indices[brr[0]] ? -1 : 1;
        });

        const flat = tk.flatten(grouped).join('');
        console.log(performCommands(flat));

    }
}


// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Here were Dragons ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
console.timeEnd("time");