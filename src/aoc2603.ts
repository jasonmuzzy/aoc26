import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {

    let squares = 0;
    const forest: string[][] = inputs.map(row => row.split("")) ?? [];
    for (let [y1, row] of forest.entries()) {
        for (let [x1, plot] of row.entries()) {
            if (plot === "#") {
                if (part === 1) {
                    for (let x2 = x1 + 1, y2 = y1 + 1; x2 < row.length && y2 < forest.length; x2++, y2++) {
                        if (row[x2] === "#" && forest[y2]![x1] === "#" && forest[y2]![x2] === "#") {
                            squares++;
                        }
                    }
                } else {
                    for (let y2 = y1; y2 < forest.length; y2++) {
                        for (let x2 = x1 + 1; x2 < row.length; x2++) {
                            if (forest[y2]![x2] === "#") {
                                const y3 = y2 + x2 - x1;
                                const x3 = x2 - y2 + y1;
                                const y4 = y1 + x2 - x1;
                                const x4 = x1 - y2 + y1;
                                if (y3 >= 0 && y3 < forest.length && y4 >= 0 && y4 < forest.length && x3 >= 0 && x3 < row.length && x4 >= 0 && x4 < row.length && forest[y3]![x3] === "#" && forest[y4]![x4] === "#") {
                                    squares++;
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    return squares;

}

run(fileURLToPath(import.meta.url), solve);