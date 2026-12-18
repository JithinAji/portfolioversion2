# Friday 4th December

Today we start initial refactoring of AI code.

The createTag function in /Users/jithinaji/Developer/portfolioRevamp/utils/domGenerator.js uses element.innerHTML = String(content). The textContent should be preferred as it has few advantages.

- Security: The content inside innerHTML may execute 
- Corrctness: The innerHTML may interpret special characters as broken html tags
- performance: innerHTML invokes html parser which uses resources.

HTML parser is what converts text to live dom elements.

The domGenerator.js had minor change replace innerHTML with textContent

For main.js it has major change

document.createElementNS?

# Sunday 6th December

Added a til for createElementNS

addAttribute will not work for value less call
I need to be able to add attributes without values Let boolean value handling stay the same

Changed it so that 
element.setAttribute(key, val)
to
element.setAttribute(key, val ?? "")
instead of null/undefined the value will be ""

Also even when value == undefined it works now

removeClass in domGenerator.js is not used hence removed
remove toggleClass as it is also not used anywhere
removed removeAttribute function.

Note: A good application is not the one which has no more shit to add.
Th good one is the one in which there is no more things to remove.

photoOverlay.js

This file should use domGenerator.js
Why redo things if it already exists.

Rewrote photoOverlay.js with domGenerator

Added removeClass function
Ypu should be adaptable enough to scrap what you did 5 minutes before when the time comes.

settingsManager.js

Keep themes in a separate json file.
use functions from domGenerator.js for settingsManager

# 8 December 2026

In typeAsync file typeSegments() reduced the number of arguments.
Understand the code for git diff.

# 9 December 2026

Added a bio section.

# 10 December 2026

Add step 5.

# 11 December 2026

Added a vim style help menu and command support.
Added themes integration in settings menu and help menu
Did minor theme modification.

Add step 6 as connect the dots and write about the terminal vim thing.

# 12 December 2026

Add my existing project.


# 19 December 2026

Worked on adding step 7
The Neo theme from matrix is added
