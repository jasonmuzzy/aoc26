import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {

    const traces = {
        "|": 2,
        "-": 3,
        F: 5,
        "7": 7,
        L: 11,
        J: 13
    }

    type Cell = {
        x: number;
        y: number;
        trace: string;
        row: Cell[];
        pcb: Cell[][];
        left?: Cell;
        right?: Cell;
        up?: Cell;
        down?: Cell;
        connectsUp: () => boolean;
        connectsDown: () => boolean;
        connectsLeft: () => boolean;
        connectsRight: () => boolean;
        isDamaged: () => boolean;
        isBlocked: () => boolean;
    };
    function createCell(x: number, y: number, trace: string, row: Cell[], pcb: Cell[][]) {
        const cell: Cell = {
            x,
            y,
            get trace() { return trace; },
            set trace(value: string) { trace = value; },
            get row() { return row; },
            get pcb() { return pcb; },
            connectsUp: () => trace === "L" || trace === "J" || trace === "|",
            connectsDown: () => trace === "F" || trace === "7" || trace === "|",
            connectsLeft: () => trace === "7" || trace === "J" || trace === "-",
            connectsRight: () => trace === "F" || trace === "L" || trace === "-",
            isDamaged: () => trace === ".",
            isBlocked: () => trace === "#"
        }
        if (cell.x > 0) {
            pcb[y]![x - 1]!.right = cell;
            cell.left = pcb[y]![x - 1]!;
        }
        if (cell.y > 0) {
            pcb[y - 1]![x]!.down = cell;
            cell.up = pcb[y - 1]![x]!;
        }
        return cell;
    }
    const pcb: Cell[][] = [];
    inputs.forEach((line, y) => {
        const row: Cell[] = [];
        pcb.push(row);
        line.split("").forEach((trace, x) => row.push(createCell(x, y, trace, row, pcb)));
    });

    // Deduce damaged traces
    // console.log("\n" + pcb.map(line => line.map(cell => cell.trace).join("")).join("\n"));
    for (let deducedSomething = true; deducedSomething;) {
        deducedSomething = false; // Default to false until we actually deduce something (deduce the actual trace for a damaged trace)
        for (let line of pcb) {
            for (let cell of line) {
                if (cell.isDamaged()) {
                    // Corners
                    if (cell.x === 0 && cell.y === 0) cell.trace = "F";
                    else if (cell.x === cell.row.length - 1 && cell.y === 0) cell.trace = "7";
                    else if (cell.x === 0 && cell.y === cell.pcb.length - 1) cell.trace = "L";
                    else if (cell.x === cell.row.length - 1 && cell.y === cell.pcb.length - 1) cell.trace = "J";
                    // Required connections
                    else if (cell.up?.connectsDown() && cell.down?.connectsUp()) cell.trace = "|";
                    else if (cell.left?.connectsRight() && cell.right?.connectsLeft()) cell.trace = "-";
                    else if (cell.up?.connectsDown() && cell.left?.connectsRight()) cell.trace = "J";
                    else if (cell.up?.connectsDown() && cell.right?.connectsLeft()) cell.trace = "L";
                    else if (cell.down?.connectsUp() && cell.left?.connectsRight()) cell.trace = "7";
                    else if (cell.down?.connectsUp() && cell.right?.connectsLeft()) cell.trace = "F";
                    // Others
                    else {
                        const neighbors = ((cell.up?.connectsDown() || cell.up?.isDamaged()) ? "u" : "") +
                            ((cell.down?.connectsUp() || cell.down?.isDamaged()) ? "d" : "") +
                            ((cell.left?.connectsRight() || cell.left?.isDamaged()) ? "l" : "") +
                            ((cell.right?.connectsLeft() || cell.right?.isDamaged()) ? "r" : "");
                        if (neighbors.length === 2) {
                            if (neighbors === "ud") cell.trace = "|";
                            else if (neighbors === "lr") cell.trace = "-";
                            else if (neighbors === "ul") cell.trace = "J";
                            else if (neighbors === "ur") cell.trace = "L";
                            else if (neighbors === "dl") cell.trace = "7";
                            else if (neighbors === "dr") cell.trace = "F";
                        }
                    }
                    if (!cell.isDamaged()) deducedSomething = true;
                }
            }
        }
    }
    // console.log("\n" + pcb.map(row => row.map(cell => cell.trace).join("")).join("\n"));

    function isTrace(trace: string): trace is keyof typeof traces {
        return Object.hasOwn(traces, trace);
    }

    // microseconds, Greek mu, alt + 0181 on num keypad
    let µs = pcb.reduce(
        (µs, line) => µs + line.reduce(
            (µs, cell) => µs + (isTrace(cell.trace) ? (1 + cell.y + cell.x * 1000) * traces[cell.trace] : 0)
            , 0
        )
        , 0
    );

    return µs;

}

run(fileURLToPath(import.meta.url), solve);