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

        /*
        First I tried a BFS but the queue got too big too fast.
        Then I tried a DFS with recursion, but the call stack got too deep.
        Then I tried a DFS with a "stack" array and a head pointer (to avoid having to shift the array) but the array got too big
        Then I modified it to make it more efficient:
        - Reduced data structures that effectively tracked the same thing (stack + unique values)
        - Converted to using ranges of values instead of discrete values
        - Revised the "reverse" logic to flip the start/end values when the operation was "-"
        It ran, but took 893 seconds (with breakpoints set periodically and some single step debugging)
        And the answer was correct!
        I could continue to make it more efficient by popping the accs array eac time I decrement "i". That would save some memory,
        but not much until maybe the lowest few index values.
        I'll profile the run. I have a feeling that the addRange function is taking most of the time, but let's see what the numbers say.
        */

        type Range = { start: number, end: number };

        const reverse = (range: Range, op: string, opval: number): Range => ({
            start: op === "-" ? opval - range.end : range.start - opval,
            end: op === "-" ? opval - range.start : range.end - opval
        });

        // Add a new range into existing ranges by extending, merging or creating a new interval
        const addRange = (newRange: Range, existingRanges: Range[]) => {
            const overlaps = existingRanges.map((range, i) => ({ range, i })).filter(r => newRange.start <= r.range.end + 1 && newRange.end >= r.range.start - 1);
            if (overlaps.length === 0) { // Doesn't overlap existing ranges: add it
                existingRanges.push(newRange);
            } else { // Overlaps one or more existing ranges: extend/merge
                // Update the first existing range with the new start/end
                overlaps[0]!.range.start = Math.min(...overlaps.map(o => o.range.start), newRange.start);
                overlaps[0]!.range.end = Math.max(...overlaps.map(o => o.range.end), newRange.end);
                if (overlaps[0]!.range.start > overlaps[0]!.range.end) {
                    if (1 == 1) { }
                }
                // Remove any additional ranges that were merged
                if (overlaps.length > 1) {
                    existingRanges.splice(overlaps[1]!.i, overlaps.at(-1)!.i - overlaps[1]!.i + 1);
                }
            }
        }

        const locRanges: Range[] = [];
        const accs: Range[][] = [...Array(inputs.length).keys()].map(k => k === inputs.length - 1 ? [{ start: 2026, end: 2026 }] : []);
        for (let i = accs.length - 1; i >= 0; i--) {
            const [, , lhs, op, rhs, , , compop, comprhs] = inputs[i]?.split(" ") ?? [];
            const opval = Number(op === "-" ? lhs : rhs);
            const compval = Number(comprhs);

            const ranges = accs[i];
            if (Array.isArray(ranges)) {
                for (let range of ranges) {
                    if (op) {

                        // acc = acc + -359
                        // acc = 4769 - acc if acc < 2385
                        // acc = acc + -1 if acc < 2384

                        const reversed = reverse(range, op, opval);
                        if (reversed.start > reversed.end) {
                            if (1 == 1) { }
                        }
                        const reversedMeets = !compop ? reversed
                            : compop === "<" && reversed.start < compval ? { start: reversed.start, end: Math.min(reversed.end, compval - 1) }
                                : compop === ">" && reversed.end > compval ? { start: Math.max(compval + 1, reversed.start), end: reversed.end }
                                    : undefined;
                        if (reversedMeets) addRange(reversedMeets, i === 0 ? locRanges : accs[i - 1]!);

                        const rangeUnmet = !compop ? undefined
                            : compop === "<" && range.end >= compval ? { start: Math.max(compval, range.start), end: range.end }
                                : compop === ">" && range.start <= compval ? { start: range.start, end: Math.min(compval, range.end) }
                                    : undefined;
                        if (rangeUnmet) addRange(rangeUnmet, i === 0 ? locRanges : accs[i - 1]!);

                    }
                }
            }
        }

        answer = locRanges.reduce((sum, range) => sum + range.end - range.start + 1, 0);
    }

    return answer;

}

run(fileURLToPath(import.meta.url), solve);