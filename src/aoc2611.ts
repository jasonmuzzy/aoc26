import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {

    let answer = 0;
    
    if (part === 1) {
        
        let acc = 2026;
        for (let line of inputs) {

            // Tokenize the input
            const tokens = line.split(/\s+/);

            // Check the optional conditional
            if (tokens.length > 5) {
                const op = tokens[7];
                const op1 = Number(tokens[8]);
                if (part === 1 && (
                    (op === ">" && acc <= op1) ||
                    (op === "<" && acc >= op1)
                )) {
                    continue;
                }
            }

            // Perform the operation
            const op = tokens[3];
            if (op === "+") {
                acc += Number(tokens[4]);
            } else {
                acc = Number(tokens[2]) - acc;
            }

        }
        answer = acc;

    } else {

        const locations: number[] = [];
        const stack: [number, number][] = [[2026, inputs.length - 1]];
        let head = 0;
        const uniques: number[][] = [...inputs.keys()].map(() => []);

        function recurse(acc: number, i: number) {
            if (i === 0) {
                locations.push(acc);
            } else {
                stack.push([acc, i - 1]);
            }
        }

        while (stack.length > head) {

            let [acc, i] = stack[head++]!;
            uniques[i]!.push(acc);

            const tokens = inputs[i]?.split(" ") ?? [];

            if (tokens.length > 5) { // Conditional

                const compop = tokens[7];
                const compval = Number(tokens[8]);
                if ((compop === "<" && !(acc < compval)) || (compop === ">" && !(acc > compval))) {
                    recurse(acc, i);
                }
                
                // acc = 4769 - acc if acc < 2385
                // acc = acc + -1 if acc < 2384
                const op = tokens[3];
                const val = Number(op === "-" ? tokens[2] : tokens[4]);
                acc = op === "-" ? val - acc : acc - val;
                if ((compop === "<" && acc < compval) || (compop === ">" && acc > compval)) {
                    recurse(acc, i);
                }

            } else { // Unconditional

                // acc = acc + -359
                const op = tokens[3];
                const val = Number(op === "-" ? tokens[2] : tokens[4]);
                acc = op === "-" ? val - acc : acc - val;
                recurse(acc, i);

            }

        }

        answer = locations.length;

        uniques.forEach((v, i) => {
            v = v.filter((v, i, a) => a.indexOf(v) === i);
            v.sort((a, b) => a - b);
            const j = v.join(", ");
            console.log(i, j);
        });

    }

    return answer;

}

run(fileURLToPath(import.meta.url), solve);