import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(inputs: string[], part: number): Promise<number | bigint | string> {

    const program = (inputs[0] ?? "").split("");
    if (part === 2) { // Reorder the program instructions to produce the longest distance
        program.sort((a, b) => "rvbgyo".indexOf(a) - "rvbgyo".indexOf(b));
    }

    return (program.reduce((context, color) => {
        const nextPosition = "roygbvroygbv".indexOf(color, context.currentPosition + 1);
        context.distance += nextPosition - context.currentPosition;
        context.currentPosition = nextPosition % 6;
        return context;
    }, { distance: 0, currentPosition: 0 })).distance;

}

run(fileURLToPath(import.meta.url), solve);