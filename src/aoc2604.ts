import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(inputs: string[], part: number): Promise<number | bigint | string> {

    // Break a string up into segments of length `len` and return them as an array, padding the last one with "?" if necessary
    function chunked(str: string, len: number): string[] {
        const result: string[] = [];
        for (let offset = 0; offset < str.length; offset += len) {
            result.push(str.slice(offset, offset + len).padEnd(len, "?"));
        }
        return result;
    }

    return (part === 1
        ? inputs            // Part 1: each line contains a separate barcode
        : [inputs.join("")] // Part 2: join all the lines into one long barcode
    ).reduce((instructions, barcode) => {
        const lengths = Array(barcode.length).keys().map(key => key + 1); // Build an array of all the lengths to try, e.g. [1, 2, 3, 4]
        return instructions + (lengths.find(len => { // Find the first and shortest length that works
            if (len === barcode.length) return true; // If we've reached full length then no need to test it, just add the full length
            const segments = chunked(barcode, len);  // Divide the barcode into chunks of length `len`
            const columns = Array(len).keys();       // Build an array of column indexes
            return columns.every(col => {            // Test every column of every chunk
                return segments
                    .map(seg => seg[col])            // Consider only the character in the column of the chunk
                    .filter((v, i, a) => v !== "?" && a.indexOf(v) === i).length <= 1; // Is there only 1 character in the column (and optionally a "?")?
            });
        }) ?? barcode.length);
    }, 0);

}

run(fileURLToPath(import.meta.url), solve);