import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(inputs: string[], part: number): Promise<number | bigint | string> {

    return [...inputs
        .map(id => Number(id))              // Convert string inputs to numbers
        .reduce((counts, id) => {           // Count the number of occurrences of each ID
            counts.set(id, (counts.get(id) ?? 0) + 1);
            return counts;
        }, new Map<number, number>())]
        .toSorted(([, a], [, b]) => a < b
            ? (part === 1 ? 1 : -1)         // Sort descending for part 1
            : (part === 1 ? -1 : 1))        // ...and ascending for part 2
        .slice(0, 3)                        // Keep the three highest/lowest
        .reduce((a, [id]) => a * id, 1);    // Multiply the IDs to get the answer
    
}

run(fileURLToPath(import.meta.url), solve);