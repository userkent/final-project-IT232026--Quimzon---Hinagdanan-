# Acceptance Criteria

## Feature 1: Timed Quiz Examination

User Story 1: As a user, I want to take a quiz with a time limit based on my difficulty level, so that I can test my programming knowledge within a specific period.

- AC1.1: Selecting Beginner, Intermediate, or Advanced starts a quiz with 10, 20, or 30 questions and a corresponding time limit of 10, 20, or 30 minutes.

- AC1.2: When the timer reaches zero, the system automatically submits the quiz, calculates the score, and counts unanswered questions as incorrect.

## Feature 2: Quiz Examination Lockdown

User Story 2: As a user, I want the quiz to restrict access to other application features while I am taking an examination, so that I can focus on answering the questions.

- AC2.1: Starting an examination requires fullscreen mode and disables other application navigation and buttons, allowing users to select answers, scroll through questions, and submit the quiz.

- AC2.2: When the system detects that the user switches tabs, leaves the examination, or exits fullscreen, the attempt is interrupted and recorded as an interrupted examination.

## Feature 3: Filtered Quizzes

User Story 3: As a user, I want to take quizzes filtered by programming language and difficulty level, so that I can test my knowledge of specific programming topics.

- AC3.1: Selecting a programming language and difficulty level loads the corresponding randomized quiz questions and multiple-choice answers without repeating questions within the same attempt.

- AC3.2: Submitting a completed quiz displays the total score and correct/incorrect answers, while the result is saved in the user's History.

## Feature 4: Interactive Code Syntax Explanations

User Story 4: As a user, I want to click on any part of a code example to see a detailed explanation, so that I can understand the purpose and function of each code element.

- AC4.1: Clicking a code element, such as a keyword, variable, data type, value, operator, tag, attribute, or symbol, opens a pop-up displaying its specific definition, purpose, and example.

- AC4.2: Clicking another code element inside the pop-up updates the explanation to the selected element, while providing Back and Close controls 
for explanation navigation.

## Feature 5: Improved Welcome Screen and Code Documentation

User Story 5: As a user, I want a simple username entry screen and understandable code comments, so that I can easily enter the application and understand how its source code works.

- AC5.1: The welcome screen displays the CDKNOW logo, a username input field, and an Enter button using a simple, left-aligned layout while 
preserving username validation and storage.

- AC5.2: The project's HTML, CSS, and JavaScript files contain clear and beginner-friendly comments explaining the purpose of important sections, functions, variables, and code operations.