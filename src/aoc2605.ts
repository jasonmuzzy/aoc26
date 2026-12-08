import { fileURLToPath } from 'url';
import { run } from 'aoc-copilot';

async function solve(
    inputs: string[], // Contents of the example or actual inputs
    part: number,     // Indicates whether the solver is being called for part 1 or 2 of the puzzle
    test: boolean,    // Indicates whether the solver is being run for an example or actual input
    additionalInfo?: { [key: string]: string } // Additional info for some puzzles with multiple examples
): Promise<number | bigint | string> {

    const buttons = inputs.reduce((buttons, row) => {
        row.match(/(?<=\[).+?(?=\])/g)?.forEach(button => buttons.push(button));
        return buttons;
    }, [] as string[]);

    function updateDisplay(oldDisplay: string, button: string) {
        let newDisplay = oldDisplay;
        if (button.length === 1) {
            if (oldDisplay === "0") {
                newDisplay = button;
            } else {
                newDisplay = `${oldDisplay}${button}`;
            }
        } else if (button[0] === "*") {
            newDisplay = (Number(oldDisplay) * Number(button[1])).toString();
        } else if (button[0] === "/") {
            newDisplay = (Math.trunc(Number(oldDisplay) / Number(button[1]))).toString();
        } else if (button === "oct") {
            newDisplay = Number(oldDisplay).toString(8);
        } else if (button === "bksp") {
            newDisplay = oldDisplay.slice(0, -1);
            if (newDisplay === "") newDisplay = "0";
        } else { // 1-> 9
            newDisplay = oldDisplay.replaceAll(button[0] ?? "", button[3] ?? "");
        }
        if (newDisplay.length > 4) {
            throw new Error("Too long");
        }
        return newDisplay;
    }

    // [9] [*9] [/2] [1->9] [oct] [bksp]
    // [bksp] [9] [oct] [*6] [8] [/2] [*7] [1->9] [0->5]
    const numbers = ["0"];
    function recurse(display: string, presses: number, button: string, prevButton: string) {
        try {
            display = updateDisplay(display, button);
            // if (part === 2) console.log(display);
            if (!numbers.includes(display)) {
                numbers.push(display);
            }
            if (presses < 3 || part === 2) {
                for (let nextButton of buttons) {
                    recurse(display, presses + 1, nextButton, button);
                }
            }
        } catch (err) { }
    }

    for (let button of buttons) {
        recurse("0", 1, button, "");
    }

    return numbers.reduce((sum, val) => sum + Number(val), 0);

}

run(fileURLToPath(import.meta.url), solve, { onlyPart: 2, skipTests: true });