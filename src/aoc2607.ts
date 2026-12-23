import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {

    type BasicLoc = {
        id: string;
        kind: "at" | "between" | "from" | "opposite";
    }

    type At = BasicLoc & {
        kind: "at";
        x: number;
        y: number;
    }

    type Between = BasicLoc & {
        kind: "between";
        between: string;
        and: string;
    }

    type From = BasicLoc & {
        kind: "from";
        dx: number;
        dy: number;
        refId: string;
    }

    type Opposite = BasicLoc & {
        kind: "opposite";
        middle: string;
        far: string;
    }

    type Location = At | Between | From | Opposite;

    function getOrInsert<K, V>(map: Map<K, V>, key: K, defaultValue: V): V {
        const value = map.get(key);
        if (value) {
            return value;
        } else {
            map.set(key, defaultValue);
            return defaultValue;
        }
    }

    // Build a cross-reference of location IDs and their definitions (some have multiple)
    const xrefs: Map<string, Location[]> = new Map();
    inputs.forEach(input => {

        const [id = "", a = "", b = "", c = "", d = ""] = input.split(/ is \+?| and |,\+?|\s/);

        const idLocs = getOrInsert(xrefs, id, []);

        if (a === "at") {
            idLocs.push({ id, kind: "at", x: Number(b), y: Number(c) });
        } else if (a === "between") {
            idLocs.push({ id, kind: "between", between: b, and: c });
            const bLocs = getOrInsert(xrefs, b, []);
            bLocs.push({ id: b, kind: "opposite", middle: id, far: c });
            const cLocs = getOrInsert(xrefs, c, []);
            cLocs.push({ id: c, kind: "opposite", middle: id, far: b });
        } else if (c === "from") {
            idLocs.push({ id, kind: "from", dx: Number(a), dy: Number(b), refId: d });
            const refLocs = getOrInsert(xrefs, d, []);
            refLocs.push({ id: d, kind: "from", dx: -Number(a), dy: -Number(b), refId: id });
        }

    });

    // When a location has multiple "between" definitions that share one reference
    // point then the other two must be at the same coordinates
    function fromify(idA: string, idB: string) {
        const locsA = xrefs.get(idA)!;
        if (!locsA.some(loc => loc.id === idA && loc.kind === "from" && loc.dx === 0 && loc.dy === 0 && loc.refId === idB)) {
            locsA.push({ id: idA, kind: "from", dx: 0, dy: 0, refId: idB });
        }
        const locsB = xrefs.get(idB)!;
        if (!locsB.some(loc => loc.id === idB && loc.kind === "from" && loc.dx === 0 && loc.dy === 0 && loc.refId === idA)) {
            locsB.push({ id: idB, kind: "from", dx: 0, dy: 0, refId: idA });
        }
    }

    xrefs.forEach(locs => {
        locs.sort((a, b) => a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0);
        const originalLength = locs.length;
        for (let i = 0; i < originalLength; i++) {
            for (let j = i + 1; j < originalLength && locs[j]!.id === locs[i]!.id; j++) {
                const loci = locs[i]!;
                const locj = locs[j]!;
                if (loci.kind === "between" && locj.kind === "between") {
                    if (loci.between === locj.between) fromify(loci.and, locj.and);
                    else if (loci.between === locj.and) fromify(loci.and, locj.between);
                    else if (loci.and === locj.between) fromify(loci.between, locj.and);
                    else if (loci.and === locj.and) fromify(loci.between, locj.between);
                }
            }
        }
    });

    function find(id: string, history: string[]): [number, number] {
        for (let loc of xrefs.get(id)!) {
            if (!history.includes(loc.id)) {
                if (loc.kind === "at") return [loc.x, loc.y];
                else if (loc.kind === "between") {
                    try {
                        const [ax, ay] = find(loc.between, history.concat(id));
                        const [bx, by] = find(loc.and, history.concat(id));
                        return [ax + (bx - ax) / 2, ay + (by - ay) / 2];
                    } catch (error) { }
                } else if (loc.kind === "from") {
                    try {
                        const [rx, ry] = find(loc.refId, history.concat(id));
                        return [rx + loc.dx, ry + loc.dy];
                    } catch (error) { }
                } else if (loc.kind === "opposite") {
                    try {
                        const [ax, ay] = find(loc.middle, history.concat(id));
                        const [bx, by] = find(loc.far, history.concat(id));
                        return [2 * ax - bx, 2 * ay - by];
                    } catch (error) { }
                }
            }
        }
        throw new Error(`Can't find location with ID ${id}`);
    }


    const [x, y] = find(part === 1 ? "SHOVEL" : "X", []);
    return `${x},${y}`;

}

run(fileURLToPath(import.meta.url), solve);