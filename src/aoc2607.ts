import { fileURLToPath } from 'url';
import { writeFile } from 'node:fs/promises';
import { run } from 'aoc-copilot';

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {

    const instructions = new Map(inputs.map(line => line.split(" is ") as [string, string]));

    const cache: Map<string, [number, number]> = new Map();
    function locationOf(id: string): [number, number] {
        let hit = cache.get(id);
        if (!hit) {
            const loc = instructions.get(id);
            if (!loc) throw new Error("No instructions");
            if (loc.includes("between")) {
                const { a, b } = loc.match(/between (?<a>.+) and (?<b>.+)/)!.groups! as { a: string, b: string };
                const [ax, ay] = locationOf(a);
                const [bx, by] = locationOf(b);
                hit = [Math.min(ax, bx) + Math.abs(ax - bx) / 2, Math.min(ay, by) + Math.abs(ay - by) / 2];
            } else {
                const [x, y] = loc.match(/-?\d+/g)!.map(v => Number(v)) as [number, number];
                if (loc.includes("at")) {
                    hit = [x, y];
                } else {
                    const refId = loc.slice(loc.indexOf("from") + 5);
                    const [rx, ry] = locationOf(refId);
                    hit = [x + rx, y + ry];
                }
            }
            cache.set(id, hit);
        }
        return hit;
    }

    if (part === 2) {
        instructions.forEach((v, id) => {
            try {
                locationOf(id);
            } catch (err) { }
        });
        // 1. Tried sorting them all by Y then X values to see if they formed a giant "X" shape and took the middle
        // from the list but that was wrong (and the list had an even number).
        // 2. Tried finding the ID with the greatest X value but that wasn't it either.
        const giantX = cache.values().reduce((max, [x, y]) => x > max[0] ? [x, y] : max, [-Infinity, -Infinity]);
        // const sorted = [...cache.values()].sort(([ax, ay], [bx, by]) => ay === by ? ax - bx : ay - by);
        // const X = sorted[Math.floor(sorted.length / 2)]!;
        return giantX.join(",");
    }

    let answer = locationOf("SHOVEL").join(",");
    return answer;

}

run(fileURLToPath(import.meta.url), solve);