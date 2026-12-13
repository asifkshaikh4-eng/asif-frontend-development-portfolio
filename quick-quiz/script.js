const questions = [
  {
    question: "What does HTML stand for?",
    options: [
      "High Text Machine Language",
      "HyperText Markup Language",
      "Home Tool Markup Language",
      "Hyper Transfer Main Language"
    ],
    answer: 1,
    explanation: "HTML stands for HyperText Markup Language. It gives a web page its structure."
  },
  {
    question: "Which CSS property changes the text color?",
    options: ["background-color", "font-size", "color", "text-align"],
    answer: 2,
    explanation: "The color property controls the color of text."
  },
  {
    question: "Which HTML tag is used to create a hyperlink?",
    options: ["<a>", "<p>", "<img>", "<h1>"],
    answer: 0,
    explanation: "The anchor tag <a> creates a link to another page or location."
  },
  {
    question: "Which JavaScript keyword declares a variable that can be reassigned?",
    options: ["function", "return", "const", "let"],
    answer: 3,
    explanation: "A variable declared with let can be assigned a new value."
  },
  {
    question: "Which method selects an HTML element by its ID?",
    options: [
      "document.createElement()",
      "document.getElementById()",
      "document.write()",
      "console.log()"
    ],
    answer: 1,
    explanation: "getElementById() finds the element with the matching id attribute."
  }
];

let currentQuestion = 0;
let score = 0;

const quiz = document.getElementById("quiz");
const result = document.getElementById("result");
const questionText = document.getElementById("question");
const questionNumber = document.getElementById("question-number");
const scoreText = document.getElementById("score");
const progressBar = document.getElementById("progress-bar");
const options = document.querySelectorAll(".option");
const feedback = document.getElementById("feedback");
const nextButton = document.getElementById("next");

// Display the current question and its four choices.
function showQuestion() {
  const question = questions[currentQuestion];

  questionText.textContent = question.question;
  questionNumber.textContent = "Question " + (currentQuestion + 1) + " of " + questions.length;
  progressBar.style.width = ((currentQuestion + 1) / questions.length * 100) + "%";
  feedback.textContent = "Select one answer to continue.";
  nextButton.disabled = true;

  for (let i = 0; i < options.length; i++) {
    options[i].textContent = question.options[i];
    options[i].className = "option";
    options[i].disabled = false;
  }

  if (currentQuestion === questions.length - 1) {
    nextButton.textContent = "View results";
  } else {
    nextButton.textContent = "Next question";
  }
}

function checkAnswer(selectedIndex) {
  const question = questions[currentQuestion];

  if (selectedIndex === question.answer) {
    score++;
    feedback.textContent = "Correct! " + question.explanation;
  } else {
    options[selectedIndex].classList.add("incorrect");
    feedback.textContent = "Not quite. " + question.explanation;
  }

  options[question.answer].classList.add("correct");
  scoreText.textContent = score;

  // Disable the choices so each question can be answered only once.
  for (let i = 0; i < options.length; i++) {
    options[i].disabled = true;
  }

  nextButton.disabled = false;
}

function nextQuestion() {
  currentQuestion++;

  if (currentQuestion < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
}

function showResult() {
  quiz.hidden = true;
  result.hidden = false;

  document.getElementById("final-score").textContent = score + " / " + questions.length;
  document.getElementById("correct-count").textContent = score;
  document.getElementById("wrong-count").textContent = questions.length - score;

  if (score === questions.length) {
    document.getElementById("result-message").textContent = "Excellent! You got every question right.";
  } else if (score >= 3) {
    document.getElementById("result-message").textContent = "Good work! Keep practicing.";
  } else {
    document.getElementById("result-message").textContent = "Keep learning and try again.";
  }

  document.getElementById("try-again").focus();
}

function restartQuiz() {
  currentQuestion = 0;
  score = 0;
  scoreText.textContent = score;
  result.hidden = true;
  quiz.hidden = false;
  showQuestion();
}

for (let i = 0; i < options.length; i++) {
  options[i].addEventListener("click", function () {
    checkAnswer(i);
  });
}

nextButton.addEventListener("click", nextQuestion);
document.getElementById("restart").addEventListener("click", restartQuiz);
document.getElementById("try-again").addEventListener("click", restartQuiz);

showQuestion();
