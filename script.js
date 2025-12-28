let game;

let gameOptions = {};

var questionImage;
var answerButtons = [];
var progressBar;
var progressValue = 0;
var correctFeedbackImage;
var visualImage;
var visualText;
var textContainer; // Контейнер для текста и рамки

var questionData;
var visualImageData;
var currentQuestionIndex = 0;
var currentVisualIndex = 0;

window.onload = function() {
    let gameConfig = {
        type: Phaser.CANVAS,
        backgroundColor: 0x444444,
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            parent: "thegame",
            width: 800,
            height: 1200
        },
        scene: playGame
    }
    game = new Phaser.Game(gameConfig);
    window.focus();
}

class playGame extends Phaser.Scene {
    constructor() {
        super("PlayGame");
    }

    preload() {
        this.load.image('button', 'assets/button.png');
        this.load.json('questions', 'questions.json');
        this.load.image('correct', 'assets/correct.png');
        this.load.image('incorrect', 'assets/incorrect.png');
        this.load.json('visualimg', 'visualimg.json');
    }

    create() {
        questionImage = this.add.image(400, 200, 'questionImage').setScale(1);

        answerButtons[0] = createAnswerButton(this, 400, 450, '', 0);
        answerButtons[1] = createAnswerButton(this, 400, 500, '', 1);
        answerButtons[2] = createAnswerButton(this, 400, 550, '', 2);

        progressBar = this.add.graphics();
        updateProgressBar(this);

        correctFeedbackImage = this.add.image(400, 800, 'correct').setScale(0.5).setVisible(false);

        visualImage = this.add.image(400, 1100 - 150, 'visualImage').setScale(1);

        // Настраиваем текст
        visualText = this.add.text(0, 0, '', {
            font: '16px Arial',
            fill: '#ffffff',
            align: 'center',
            wordWrap: { width: 500 } // added word wrap to make long text fit; adjust width as needed
        });
        visualText.setOrigin(0.5); // Центрируем текст относительно контейнера

        // Создаем графику для рамки
        const framePadding = 20; // Adjust as needed
        const frame = this.add.graphics();
        frame.lineStyle(4, 0xff0000, 1); // Красная рамка
        frame.fillStyle(0x000000, 0.5); // Semi-transparent background

        // Создаем контейнер для текста и рамки
        textContainer = this.add.container(400, 1100 - 150 + visualImage.displayHeight/2 + 150); // Опускаем на 150px
        textContainer.add(frame);
        textContainer.add(visualText);

        questionData = this.cache.json.get('questions');
        visualImageData = this.cache.json.get('visualimg');
        currentQuestionIndex = 0;
        currentVisualIndex = 0;
        loadQuestion(this);
        loadVisualImage(this);
    }

    update() {}
}

function createAnswerButton(scene, x, y, text, answerIndex) {
    const button = scene.add.image(x, y, 'button').setInteractive().setScale(0.8);

    //  Задаем смещение для текста
    const textOffsetX = 0; // Смещение по горизонтали (вправо)
    const textOffsetY = 25; // Смещение по вертикали (вверх)

    const buttonText = scene.add.text(x + textOffsetX, y + textOffsetY, text, {
        font: '16px Arial',
        fill: '#ffffffff'
    }).setOrigin(0.5); // Центрируем текст относительно его позиции

    button.on('pointerdown', function() {
        checkAnswer(scene, answerIndex);
    });

    return {
        button: button,
        text: buttonText,
        index: answerIndex
    };
}


function loadQuestion(scene) {
    if (currentQuestionIndex >= questionData.length) {
        console.log("Игра закончена!");
        return;
    }

    let currentQuestionData = questionData[currentQuestionIndex];

    scene.load.image('questionImage' + currentQuestionIndex, currentQuestionData.image);
    scene.load.once('complete', function() {
        questionImage.setTexture('questionImage' + currentQuestionIndex);
    });
    scene.load.start();

    for (let i = 0; i < answerButtons.length; i++) {
        answerButtons[i].text.setText(currentQuestionData.answers[i].text);
    }

    correctFeedbackImage.setVisible(false);
}

function loadVisualImage(scene) {
    if (currentVisualIndex >= visualImageData.length) {
        console.log("Visual images закончены! Начинаем с начала.");
        currentVisualIndex = 0;
    }

    let currentVisualData = visualImageData[currentVisualIndex];

    scene.load.image('visualImage' + currentVisualIndex, currentVisualData.img);
    scene.load.once('complete', function() {
        visualImage.setTexture('visualImage' + currentVisualIndex);
        visualText.setText(currentVisualData.text);
        updateTextContainer(scene);
    });
    scene.load.start();
}

function checkAnswer(scene, selectedAnswerIndex) {
    let currentQuestionData = questionData[currentQuestionIndex];
    let selectedAnswer = currentQuestionData.answers[selectedAnswerIndex];

    if (selectedAnswer.right) {
        progressValue += 10;
        progressValue = Math.min(progressValue, 100);
        updateProgressBar(scene);

        correctFeedbackImage.setTexture('correct');
        correctFeedbackImage.setVisible(true);

        currentVisualIndex++;
        loadVisualImage(scene);
    } else {
        console.log("Неправильный ответ");
        correctFeedbackImage.setTexture('incorrect');
        correctFeedbackImage.setVisible(true);
    }

    scene.time.delayedCall(1000, function() {
        correctFeedbackImage.setVisible(false);
        currentQuestionIndex++;
        loadQuestion(scene);
    }, [], scene);
}

function updateProgressBar(scene) {
    progressBar.clear();
    progressBar.fillStyle(0x00ff00, 1);
    progressBar.fillRect(100, 600, 600 * (progressValue / 100), 20);
    progressBar.lineStyle(2, 0x000000, 1);
    progressBar.strokeRect(100, 600, 600, 20);
}


function updateTextContainer(scene) {
    const framePadding = 20;
    const cornerRadius = 15;
    const textWidth = visualText.width;
    const textHeight = visualText.height;

    const frameWidth = textWidth + 2 * framePadding;
    const frameHeight = textHeight + 2 * framePadding;

    const frame = textContainer.first; // Get the frame graphics object
    frame.clear(); // Clear the previous frame

    // Draw rounded rectangle
    frame.fillStyle(0x000000, 0.5);
    frame.fillRoundedRect(-frameWidth / 2, -frameHeight / 2, frameWidth, frameHeight, cornerRadius);
    frame.lineStyle(4, 0xff0000, 1);
    frame.strokeRoundedRect(-frameWidth / 2, -frameHeight / 2, frameWidth, frameHeight, cornerRadius);
}
