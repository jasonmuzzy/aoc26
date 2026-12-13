import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {

    let seed = inputs[0]?.slice(6) ?? "";
    const password = { start: Number(inputs[1]?.slice(16)) + part === 1 ? 0 : 100000000000000, length: Number(inputs[2]?.slice(17)) };
    for (let step = 0; seed.length < password.start + password.length; step++) {
        seed += seed.slice(step, step * 2 + 1).split("").toReversed().join("");
    }

    return seed.slice(password.start - 1, password.start + password.length - 1);
    
}

run(fileURLToPath(import.meta.url), solve);