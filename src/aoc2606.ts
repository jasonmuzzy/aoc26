import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {

    // 7-8
    // 6-9,8
    // 1-4,6
    // 5-7,6,2
    // 9-2,4
    // 3-1
    // 8-3

    // 4--9--2
    // |  |  |
    // 1--6--5
    // |  |  |
    // 3--8--7

    // Turn the inputs into a graph (map of sets)
    const graph: Map<string, Set<string>> = new Map();
    for (let line of inputs) {

        const [id, ...neighborIds] = line.match(/\d+/g)!;

        if (graph.has(id)) {
            const neighbors = graph.get(id)!;
            for (let neighborId of neighborIds) {
                neighbors.add(neighborId);
            }
        } else {
            graph.set(id, new Set(neighborIds));
        }

        for (let neighborId of neighborIds) {
            if (graph.has(neighborId)) {
                graph.get(neighborId)!.add(id);
            } else {
                graph.set(neighborId, new Set([id]));
            }
        }

    }

    // Iteratively remove nodes that don't have at least 4 neighbors
    // This works from outside-in until the last node is the one that was in the "middle"
    while (graph.size > 1) {
        const toDelete: string[] = [];
        for (let [id, neighborIds] of graph) {
            if (neighborIds.size < 4 || [...neighborIds].some(id => !graph.has(id))) {
                toDelete.push(id);
            }
        }
        toDelete.forEach(id => graph.delete(id));
    }

    // Now reconstruct the grid from inside-out
    // We know what its four neighbors are, and we should be able to place the others around it
    // in an order based on their common neighbor. When we get near the perimiter we'll stop having
    // common neighbors and will have to adopt a different strategy.
    // Then, we can rotate and flip (and shift?) the grid until nodes 1, 2 and 3 wind up at (47,30), (29,59), (56,35), respectively.
    // For the examples it will be at (11,20), (10,22) and (12,20), This will also place ID 7 at (12,22).
    if (part === 2) {

    }

    let [answer] = [...graph][0] ?? ["0"];
    return answer;

}

run(fileURLToPath(import.meta.url), solve);