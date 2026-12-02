# AI Log

## Entry 1: November 30, 2026

- User story: Feature 3 – Filtered Quizzes and Practice

- What I asked: I asked to randomize the multiple-choice answers so the correct answers would not always appear in the same positions. I also 
wanted Practice and Quiz to be available under one navigation tab, with a choice of activity, and simple statistics on the Home page.

- What the AI suggested: The AI suggested shuffling a copy of the answer array whenever a question is displayed, while keeping a stable answer ID to identify the correct answer. It also suggested placing Practice and Quiz inside one Questions section and showing basic activity statistics on 
Home.

- What I changed or rejected, and why: I kept Practice and Quiz under one navigation section because it makes the app easier to navigate. I kept the answer IDs separate from their displayed positions so that changing the answer order would not affect scoring.

- How I tested it: The question data was checked for answer choices and correct-answer markers. The JavaScript was checked for syntax errors. The actual answer-order behavior should also be tried in a browser using Live Server.

- What I learned: I learned that the order of answer choices can be shuffled without changing which answer is correct, as long as the program 

checks a stable answer ID instead of assuming the correct answer is always A, B, C, or D.

## Entry 2: December 1, 2026

- User story: Feature 1 – Timed Quiz Examination

- What I asked: I asked for a timer for each quiz difficulty: 10 minutes for Beginner, 20 minutes for Intermediate, and 30 minutes for Advanced. 
I also wanted the quiz to submit automatically when time runs out.

- What the AI suggested: The AI suggested setting a time limit for each difficulty, displaying the remaining time in minutes and seconds, and automatically calculating the result when the deadline is reached.

- What I changed or rejected, and why: I kept the exact time limits I requested. I also wanted the countdown to keep its correct remaining time even when the browser delays background timer updates, so the implementation uses an end-time/deadline calculation instead of relying only on counting timer ticks.

- How I tested it: I checked the difficulty-to-time settings and reviewed the countdown and automatic-submission code. Full timer behavior still needs to be tested in a real browser by starting each difficulty and allowing the timer to run or expire.

- What I learned: I learned that a countdown can compare the current time with a saved deadline. This is more reliable than assuming a timer callback runs at an exact interval.

## Entry 3: December 1, 2026

- User story: Feature 2 – Quiz Examination Lockdown

- What I asked: I asked the quiz to use fullscreen and to prevent access to other website buttons while the examination is active. I also said that switching away with Alt+Tab should not be allowed.

- What the AI suggested: The AI suggested requesting fullscreen when the user starts the examination, disabling the app's navigation during the attempt, and listening for browser events such as fullscreen changes, page visibility changes, and focus loss.

- What I changed or rejected, and why: I wanted switching away to count as an examination violation. A normal website cannot physically disable the Windows Alt+Tab shortcut, so the implementation does not claim to block the operating system. Instead, it ends the attempt when the browser reports a supported focus, visibility, or fullscreen interruption.

- How I tested it: The quiz JavaScript was checked for syntax errors and the interruption-handling code was reviewed. Actual fullscreen entry, tab switching, Alt+Tab detection, and interruption behavior still need manual testing in the target browser.

- What I learned: I learned the difference between disabling a button inside a website and controlling an operating-system shortcut. A browser page can respond to some focus and visibility events, but it cannot guarantee that Alt+Tab is blocked.

## Entry 4: December 1, 2026

- User story: Feature 4 – Interactive Code Syntax Explanations

- What I asked: I explained that clicking a syntax item such as String should open an explanation card instead of scrolling down the Library page. I also wanted to click another code element inside that card and see its explanation.

- What the AI suggested: The AI suggested using one explanation panel that can change its contents when another token is selected. It also suggested Back navigation and breadcrumbs so the user can return to the previous explanation.

- What I changed or rejected, and why: I rejected the old scroll-down explanation behavior. I chose a popup/card approach where examples inside the explanation remain clickable, because I want learners to explore code without losing their place in the topic.


- How I tested it: The Library files and syntax-handling JavaScript were checked, including the presence of topic cards and token metadata. The complete click, Back, and Close interaction still needs to be checked in a browser.

- What I learned: I learned that a single reusable explanation panel can show different code explanations and keep a navigation history, instead of opening many separate popups.

## Entry 5: December 1, 2026

- User story: Feature 4 – Interactive Code Syntax Explanations

- What I asked: I asked for the explanations of tags, syntax, code, and variables to be more specific and easier to understand because some different items had explanations that sounded the same.

- What the AI suggested: The AI suggested reviewing the 270 Library topic cards across C, C++, Java, JavaScript, Python, HTML, CSS, SQL, and PHP. It also suggested explaining each token according to its language and role, such as a data type, variable identifier, attribute, CSS property, SQL clause, or operator.

- What I changed or rejected, and why: I asked for explanations that describe what the selected item actually is and what it does. I did not want one generic definition reused for unrelated code elements. The explanation should also distinguish similar items, such as an HTML tag and attribute or a CSS property and value.

- How I tested it: The topic files and examples were reviewed and the token-recognition code was checked with sample syntax. The explanations should still be reviewed while using the Library to confirm that each popup is clear and appropriate for its example.

- What I learned: I learned that a code word cannot always be explained by its spelling alone. Its programming language and its position in the surrounding code help determine what it means.

## Entry 6: December 2, 2026

- User story: Feature 5 – Username Entry and Code Documentation

- What I asked: I first asked for a more interesting username screen that was not centered. After reviewing the design direction, I clarified that I only wanted a simple first screen with the CDKNOW logo, username input, and Enter button. I also asked for comments in the code to explain what the sections and important code do.

- What the AI suggested: The AI suggested simplifying the welcome screen and adding comments that explain the purpose of HTML sections, CSS sections, JavaScript files, functions, and important data structures. It also added a short code guide for the project.

- What I changed or rejected, and why: I rejected the extra headline, decorative graphics, and feature cards. I chose the simple logo-and-username layout instead. I also wanted comments to use easy words so I can understand the code while editing it.

- How I tested it: The welcome-page markup and username-saving code were reviewed. Static checks were run on the JavaScript, HTML, and CSS files. The actual appearance and username submission should still be checked in the browser using Live Server.

- What I learned: I learned that HTML describes the page structure, CSS controls its appearance, and JavaScript handles actions such as saving the username. Comments help explain the purpose of each important section.