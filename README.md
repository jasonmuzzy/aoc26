# Advent of Code 2026 Journal
My goal this year is to dust-off my TypeScript skills. I haven't had many opportunities to do hands-on coding work this year, and when I did I leaned heavily on AI. So, I disabled all the AI features in my development environment, and am using the opportunity to refresh my memory and exercise my coding skills.

## Day 1: Dusty Shed
The supply planes have all been grounded due to bad weather and the elves are preparing to put an old Christmas train into service to go round up the most critical supplies. They just need to load it with the last six parts before it can depart.

### Part 1
They have a bunch of parts in crates labeled with their corresponding IDs, but the inventory management system records have been lost so they can't locate what they need. They do remember that three of the parts they need are the most common, so they need me to count up the crates and find the three IDs that appear the most often and calculate the product of their IDs.

### Part 2
The other three parts they need are the least common.

### Solution
I used a map to count occurrences of each ID and a sort to identify the IDs with the highest/lowest counts. For part 2 I just reversed the sort direction. My main challenge was remembering whether returning a positive or negative number to the sort function caused it to sort ascending or descending!

## Day 2: Fulminating Farmland
The train arrived at a thunder collection farm, and I wandered off - as you do when Christmas is on the line - and found some elves tinkering with a robot that follows a program like `obbvb` where each letter is an instruction to move along to the next matching waypoint along the path marked with lights in a repeating `roygbv` pattern.

### Part 1
The elves want to know how far the train travels given a long program.

### Part 2
The elves want to know the maximum distance the robot could travel if the program instructions were rearranged.

### Solution
I didn't want to have to construct a string of "roygbv" repeating too many times, so I just listed it twice and used remainder division (%) to set it back to the first occurrence of that waypoint before moving to the next instruction.

For part 2 I just used a custom sort to rearrange the program instructions so it started with all the "r"'s then all the "v"'s and so on.