import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';
import { Matrix, SingularValueDecomposition } from 'ml-matrix';

function solveWithMatrix(inputs: string[], solveFor: string): string {
    type Equation = {
        terms: [name: string, coefficient: number][];
        x: number;
        y: number;
    };

    const equations: Equation[] = inputs
        .filter(line => line.trim().length > 0)
        .map(line => {
            let match = /^([A-Z]+) is at ([+-]?\d+),([+-]?\d+)$/.exec(line);
            if (match) {
                return {
                    terms: [[match[1]!, 1]],
                    x: Number(match[2]),
                    y: Number(match[3]),
                };
            }

            match = /^([A-Z]+) is ([+-]?\d+),([+-]?\d+) from ([A-Z]+)$/.exec(line);
            if (match) {
                return {
                    terms: [[match[1]!, 1], [match[4]!, -1]],
                    x: Number(match[2]),
                    y: Number(match[3]),
                };
            }

            match = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/.exec(line);
            if (match) {
                return {
                    terms: [[match[1]!, 2], [match[2]!, -1], [match[3]!, -1]],
                    x: 0,
                    y: 0,
                };
            }

            throw new Error(`Unrecognized instruction: ${line}`);
        });

    // Each name gets a column; each instruction gets a row.
    const names = [...new Set(
        equations.flatMap(eq => eq.terms.map(([name]) => name))
    )];
    const column = new Map(names.map((name, i) => [name, i]));

    const a = Matrix.zeros(equations.length, names.length);
    const b = Matrix.zeros(equations.length, 2);

    for (const [row, equation] of equations.entries()) {
        for (const [name, coefficient] of equation.terms) {
            const col = column.get(name)!;
            a.set(row, col, a.get(row, col) + coefficient);
        }
        b.set(row, 0, equation.x);
        b.set(row, 1, equation.y);
    }

    const xColumn = column.get(solveFor);
    if (xColumn === undefined) throw new Error(`No location named ${solveFor}`);

    // Find a combination of equations that isolates X.
    const transposed = a.transpose();
    const target = Matrix.zeros(names.length, 1);
    target.set(xColumn, 0, 1);

    const svd = new SingularValueDecomposition(transposed);
    const weights = svd.solve(target);

    const isolationError = Matrix.sub(
        transposed.mmul(weights),
        target
    ).abs().max();

    if (isolationError > 1e-8) {
        throw new Error('Could not establish a unique X coordinate');
    }

    // Check that the original equations can be satisfied.
    const candidate = svd.inverse().transpose().mmul(b);
    const equationError = Matrix.sub(a.mmul(candidate), b).abs().max();

    if (equationError > 1e-6) {
        throw new Error(`Equations could not be satisfied: ${equationError}`);
    }

    const result = weights.transpose().mmul(b);
    const x = result.get(0, 0);
    const y = result.get(0, 1);

    // This input's answer is very close to integer coordinates.
    if (Math.abs(x - Math.round(x)) > 1e-5 ||
        Math.abs(y - Math.round(y)) > 1e-5) {
        throw new Error(`Result is not close to integer coordinates: ${x},${y}`);
    }

    return `${Math.round(x)},${Math.round(y)}`;
}

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {

    const answer = solveWithMatrix(inputs, part === 1 ? "SHOVEL" : "X");
    return answer;

}

run(fileURLToPath(import.meta.url), solve);