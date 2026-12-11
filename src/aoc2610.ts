import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';
import type { Dir } from 'fs';

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {

    // ###################
    // #@#...#@....#@....#
    // #.#.#.#.###.#.#####
    // #...#.#.#.#.#.#...#
    // #.#####.#.#.#.#.#.#
    // #....S#...#S#...#S#
    // ###################

    // #########################
    // #@..#.#@....#@..#.#@....#
    // #.###.#.#####.#.#.#####.#
    // #.....#.#...#.#.#.#.#...#
    // #####.#.#.###.###.#.#.###
    // #....S#....S#....S#....S#
    // #########################

    // #########################
    // #@..#...#@....#.#@......#
    // #.#.#.#.#.#####.#.#.#####
    // #.#...#.#.#.....#.#.....#
    // #.#######.#.###.#.#####.#
    // #...#...#.#...#.#.#...#.#
    // #.#.#.###.###.#.#.###.#.#
    // #.#....S#.....#S#...#..S#
    // #########################

    const regions = inputs.join("\n").split("\n\n").map(region => region.split("\n").map(row => row.split("")));
    type Coordinate = { x: number, y: number };
    let answer = 1;
    regions.forEach(region => {
        const robots: Coordinate[] = [];
        const shelters: Coordinate[] = [];
        region.forEach((row, y) => row.forEach((cell, x) => {
            if (cell === "@") {
                robots.push({ x, y });
            } else if (cell === "S") {
                shelters.push({ x, y });
            }
        }));
        
        const possibilities: { robot: Coordinate, shelter: Coordinate, path: string }[] = [];
        robots.forEach(robot => {
            const unvisited: [string, number, number][] = [["", robot.x, robot.y]];
            const visiteds: Set<string> = new Set();
            while (unvisited.length > 0) {
                const [path, x, y] = unvisited.pop()!;
                visiteds.add(`${x},${y}`);
                const shelter = shelters.find(({ x: sx, y: sy }) => sx === x && sy === y);
                if (shelter) {
                    possibilities.push({ robot, shelter, path });
                }
                for (let [nd, nx, ny] of [["R", x + 1, y], ["D", x, y + 1], ["L", x - 1, y], ["U", x, y - 1]] as [string, number, number][]) {
                    if (nx >= 0 && ny >= 0 && ny < region.length && nx < region[ny]!.length && region[ny]![nx] !== "#" && !visiteds.has(`${nx},${ny}`)) {
                        unvisited.push([path + nd, nx, ny]);
                    }
                }
            }
        });

        answer *= possibilities.reduce((sum, { path }) => sum + path.length, 0);
    });

    return answer;

}

run(fileURLToPath(import.meta.url), solve);