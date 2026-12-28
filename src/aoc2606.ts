import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {


    class Node {

        id: string;
        neighbors: Set<Node>;

        constructor(id: string, neighbors: Set<Node>) {
            this.id = id;
            this.neighbors = neighbors;
        }
    }

    const nodes: Node[] = [];

    // Turn the inputs into a graph (map of sets)
    const graph: Map<string, Set<string>> = new Map();
    for (let line of inputs) {

        const [id, ...neighborIds] = line.match(/\d+/g)!;

        let node = nodes.find(node => node.id === id);
        if (node === undefined) {
            node = new Node(id, new Set());
            nodes.push(node);
        }

        for (let neighborId of neighborIds) {
            let neighborNode = nodes.find(node => node.id === neighborId);
            if (neighborNode === undefined) {
                neighborNode = new Node(neighborId, new Set());
                nodes.push(neighborNode);
            }
            neighborNode.neighbors.add(node);
            node.neighbors.add(neighborNode);
        }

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

    if (part === 1) {

        // Iteratively remove nodes that don't have at least 4 neighbors
        // This works from outside-in until the last node is the one that was in the "middle"
        while (graph.size > 1) {
            const toRemove: string[] = [];
            for (let [id, neighborIds] of graph) {
                if (neighborIds.size < 4 || [...neighborIds].some(id => !graph.has(id))) {
                    toRemove.push(id);
                }
            }
            toRemove.forEach(id => graph.delete(id));
        }

    } else { // Part 2

        class Node {
            id: string;
            neighbors: Set<Node>;
            constructor(id: string) {
                this.id = id;
                this.neighbors = new Set();
            }
        }

        const nodes = [...graph.keys()].map(id => new Node(id));
        graph.forEach((neighbors, id) => {
            const node = nodes.find(node => node.id === id);
            if (node) {
                neighbors.forEach(nid => {
                    const neighbor = nodes.find(node => node.id === nid);
                    if (neighbor) {
                        node.neighbors.add(neighbor);
                        neighbor.neighbors.add(node);
                    }
                });
            }
        });

        class Grid {

            nodes: Node[];
            row: Node[] = [];
            grid = [this.row];
            sideLen: number;

            constructor(nodes: Node[]) {
                this.nodes = nodes;
                this.sideLen = Math.sqrt(nodes.length);
            }

            fill(x?: 0, y?: 0): void;
            fill(x: number, y: number, prev: Node): void;
            fill(x = 0, y = 0, prev?: Node) {
                let next: Node | undefined;
                if (y === 0) {
                    if (x === 0) {
                        next = nodes.find(node => node.neighbors.size === 2); // Pick any corner to start with
                    } else if (x === 1) {
                        next = [...prev!.neighbors].find(() => true); // Continue with either neighbor of the corner
                    } else if (x < this.sideLen - 1) {
                        next = [...prev!.neighbors].find(node => node !== this.grid[0]![0] && node.neighbors.size == 3); // Continue with the next edge
                    } else {
                        next = [...prev!.neighbors].find(node => node !== this.grid[0]![0] && node.neighbors.size === 2); // Finish with the opposite corner
                    }
                } else {
                    
                }

                if (next) {
                    this.row.push(next);
                } else {
                    throw new Error("Next node not found");
                }

                if (!this.isFull()) {
                    if (this.row.length === this.sideLen) {
                        this.row = [];
                        this.grid.push(this.row);
                        this.fill(0, y + 1, next);
                    } else {
                        this.fill(x + 1, y, next);
                    }
                }
            }

            isFull() {
                return this.grid.length === this.sideLen && this.grid.every(row => row.length === this.sideLen);
            }

        }

        const grid = new Grid(nodes);
        grid.fill();

    }

    let [answer] = [...graph][0] ?? ["0"];
    return answer;

}

run(fileURLToPath(import.meta.url), solve, true);