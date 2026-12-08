
// The Lost Explorer - game JavaScript

// --------------------------------------------------
// 1. Connect JavaScript to the HTML elements
// --------------------------------------------------
let storyImage = document.getElementById("story-image");
let paragraph1 = document.getElementById("paragraph1");
let paragraph2 = document.getElementById("paragraph2");
let paragraph3 = document.getElementById("paragraph3");

let choice1Button = document.getElementById("choice1-button");
let choice2Button = document.getElementById("choice2-button");
let choice3Button = document.getElementById("choice3-button");
let restartButton = document.getElementById("restart-button");

// --------------------------------------------------
// 2. Game state
// --------------------------------------------------
let health = 100;
let sanity = 100;
let score = 0;
let inventory = [];
let currentScene = "start";
let doorIsOpen = false;
let gameOver = false;
let timeLeft = 120;
let timerInterval;
let templeMessageTimer;

// --------------------------------------------------
// 3. Create extra page elements with JavaScript
// --------------------------------------------------
let gameStats = document.createElement("div");
let inventoryDisplay = document.createElement("div");
let healthLabel = document.createElement("p");
let healthBar = document.createElement("progress");
let journalDisplay = document.createElement("div");
let timerDisplay = document.createElement("div");
let tooltip = document.createElement("div");

let codeInput = document.createElement("input");
let codeButton = document.createElement("button");
let codeMessage = document.createElement("p");

healthBar.max = 100;
healthBar.value = 100;
healthLabel.textContent = "Bentley's Health: 100/100";

codeInput.type = "text";
codeInput.placeholder = "Enter the four-digit code";
codeInput.maxLength = 4;
codeInput.style.display = "none";

codeButton.textContent = "Submit Code";
codeButton.style.display = "none";
codeMessage.style.display = "none";

tooltip.style.display = "none";
tooltip.textContent = "";

// IDs so style.css can move the status and timer higher on the page.
gameStats.id = "game-status";
timerDisplay.id = "game-timer";

document.body.appendChild(gameStats);
document.body.appendChild(inventoryDisplay);
document.body.appendChild(healthLabel);
document.body.appendChild(healthBar);
document.body.appendChild(journalDisplay);
document.body.appendChild(timerDisplay);
document.body.appendChild(tooltip);
let codeContainer = document.createElement("div");

codeContainer.style.display = "flex";
codeContainer.style.flexDirection = "column";
codeContainer.style.alignItems = "center";
codeContainer.style.width = "100%";

codeContainer.appendChild(codeInput);
codeContainer.appendChild(codeButton);
codeContainer.appendChild(codeMessage);

// Put the code box right above the choice buttons so players can find it.
let buttonsDiv = document.getElementById("buttons");
document.body.insertBefore(codeContainer, buttonsDiv);

// Basic inline styling for the elements created by JavaScript.
gameStats.style.padding = "10px";
inventoryDisplay.style.padding = "10px";
journalDisplay.style.padding = "10px";
timerDisplay.style.padding = "10px";

tooltip.style.padding = "8px";
tooltip.style.backgroundColor = "#f3e8c8";
tooltip.style.color = "#222";

// --------------------------------------------------
// 4. Classes and game objects
// --------------------------------------------------
class Player {
    constructor(name, health, sanity, score) {
        this.name = name;
        this.health = health;
        this.sanity = sanity;
        this.score = score;
    }

    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
    }

    loseSanity(amount) {
        this.sanity = Math.max(0, this.sanity - amount);
    }

    addScore(points) {
        this.score += points;
    }
}

class Item {
    constructor(name, description) {
        this.name = name;
        this.description = description;
    }
}

class StoryScene {
    constructor(text1, text2, text3, image) {
        this.text1 = text1;
        this.text2 = text2;
        this.text3 = text3;
        this.image = image;
    }
}

let player = new Player("Bentley", health, sanity, score);

let journalItem = new Item(
    "Torn Journal",
    "Dr. Reed's journal. Its final pages contain a clue about the temple code."
);

let compassItem = new Item(
    "Broken Compass",
    "Dr. Reed's old compass. Its needle points toward the forgotten path."
);

let mapItem = new Item(
    "Ancient Map",
    "A weathered map showing the route to the ancient temple."
);

let parchmentItem = new Item(
    "Weathered Parchment",
    "A parchment bearing the same strange symbol found in the journal."
);

// --------------------------------------------------
// 5. Story scenes from the group story draft
// --------------------------------------------------
let scenes = {
    start: new StoryScene(
        "As the sun begins to set, Bentley reaches Dr. George Reed's abandoned campsite deep in the Amazon rainforest. Reed, a famous adventurer, vanished weeks ago.",
        "Among the remains of the camp, Bentley notices a worn leather journal and a mysterious map. The final journal entry reads: 'The greatest treasure is not always the one we seek.'",
        "Two paths lie ahead. A trail of footprints disappears into the jungle, while an ancient stone pathway leads toward distant ruins. Which way should Bentley go?",
        "campsite.jpeg"
    ),

    crossroads: new StoryScene(
        "Bentley travels deeper into the rainforest and reaches a crossroads. Thick vines hang from the trees, and strange shadows move across the ground.",
        "A wooden marker bears a compass-like symbol. Beneath it, someone has carved a warning: 'Fear can lead you away from your purpose.' The message may have been left by Dr. Reed.",
        "One trail leads toward a hidden cave behind the vines. The other follows an ancient stone road toward the ruins.",
        "crossroads.jpeg"
    ),

    cave: new StoryScene(
        "Behind a curtain of vines, Bentley discovers a cold cave. Water drips from the ceiling, and a still pool reflects a narrow opening high above.",
        "Beside the pool lies Dr. Reed's old compass. Its needle spins wildly. A message carved into the stone reads: 'When the path is unclear, remember why you began.'",
        "Bentley can take the compass and continue toward the forgotten path, explore the pool, or return to the crossroads.",
        "cave.jpeg"
    ),

    forgottenPath: new StoryScene(
        "The weathered stone pathway is covered in moss and tangled roots. Carvings along the stones show scenes from an ancient civilization.",
        "A monument depicts travelers carrying gold toward a temple and later leaving empty-handed. An inscription reads: 'Those who seek everything may forget what they already possess.'",
        "Beneath the monument, Bentley spots an opening containing a weathered parchment. The ancient temple can be seen in the distance.",
        "path.jpeg"
    ),

    temple: new StoryScene(
        "Bentley reaches a towering temple entrance hidden beneath thick jungle vines. Its stone doors are covered with unfamiliar symbols.",
        "Inside the chamber stands a golden statue and a locked stone door. An inscription warns that only someone who understands the temple's message may continue.",
        "A voice seems to call from somewhere beyond the locked door. Bentley must study the clues and enter the correct four-digit code.",
        "temple.jpeg"
    ),

    finalDecision: new StoryScene(
        "Beyond the chamber, Bentley finds Dr. George Reed alive but trapped. The ground shakes, and ancient mechanisms begin closing the exits.",
        "Dr. Reed warns that they have only moments to escape. A golden artifact rests on a pedestal nearby.",
        "Bentley must make one final decision: rescue Dr. Reed, escape alone, or take the artifact.",
        "decision.jpeg"
    ),

    goodEnding: new StoryScene(
        "Bentley chooses Dr. Reed over the golden artifact and frees him from the chamber.",
        "Together, they race through the collapsing temple and reach the rainforest as the sun rises.",
        "They leave the artifact behind. Bentley understands that friendship, courage, and life are greater treasures than gold.",
        "success.jpeg"
    ),

    escapeEnding: new StoryScene(
        "Bentley finds a narrow escape route, but the passage to Dr. Reed collapses before he can reach him.",
        "Bentley escapes the temple with whatever clues he managed to collect. The mystery of the ancient civilization remains unsolved.",
        "He survives, but he knows that courage does not always guarantee success. Dr. Reed is still missing.",
        "mystery.jpeg"
    ),

    badEnding: new StoryScene(
        "Bentley reaches for the golden artifact. The moment he touches it, an ancient mechanism groans to life.",
        "The floor shakes and the stone doors begin to seal. Bentley cannot reach the exit in time.",
        "He realizes too late that his desire for treasure has cost him everything. The temple keeps its secrets.",
        "failure.jpeg"
    )
};

// --------------------------------------------------
// 6. Reusable display and update functions
// --------------------------------------------------
function changeImage(filename) {
    storyImage.src = filename;
}

function showScene(sceneName) {
    let scene = scenes[sceneName];

    if (!scene) {
        console.log("Unknown story scene:", sceneName);
        return;
    }

    paragraph1.textContent = scene.text1;
    paragraph2.textContent = scene.text2;
    paragraph3.textContent = scene.text3;

    changeImage(scene.image);

    currentScene = sceneName;
    updateStats();
}

function updateStats() {
    gameStats.textContent =
        "Health: " + player.health +
        " | Sanity: " + player.sanity +
        " | Score: " + player.score;

    healthBar.value = player.health;
    healthLabel.textContent = "Bentley's Health: " + player.health + "/100";
}

function updateInventory() {
    inventoryDisplay.textContent = "Inventory:";

    for (let i = 0; i < inventory.length; i++) {
        let itemElement = document.createElement("p");
        itemElement.textContent =
            inventory[i].name + ": " + inventory[i].description;

        inventoryDisplay.appendChild(itemElement);
    }
}

function addJournalEntry(message) {
    let entry = document.createElement("p");
    entry.textContent = message;
    journalDisplay.appendChild(entry);
}

function collectItem(item) {
    let alreadyCollected = inventory.some(function(existingItem) {
        return existingItem.name === item.name;
    });

    if (alreadyCollected) {
        addJournalEntry("Bentley already has the " + item.name + ".");
        return;
    }

    inventory.push(item);
    player.addScore(10);

    updateInventory();
    updateStats();

    addJournalEntry("Item collected: " + item.name + ".");

    let collectSound = new Audio(
        "https://actions.google.com/sounds/v1/cartoon/pop.ogg"
    );

    collectSound.volume = 0.5;

    collectSound.play().catch(function(error) {
        console.log("Sound could not play:", error);
    });
}

function setChoices(first, second, third) {
    choice1Button.textContent = first;
    choice2Button.textContent = second;
    choice3Button.textContent = third;
}

function showChoices() {
    choice1Button.style.display = "inline-block";
    choice2Button.style.display = "inline-block";
    choice3Button.style.display = "inline-block";
}

function hideChoices() {
    choice1Button.style.display = "none";
    choice2Button.style.display = "none";
    choice3Button.style.display = "none";
}

function hideCodePuzzle() {
    codeInput.style.display = "none";
    codeButton.style.display = "none";
    codeMessage.style.display = "none";
}

function showCodePuzzle() {
    codeInput.style.display = "block";
    codeButton.style.display = "block";
    codeMessage.style.display = "block";

    // Center the code input and button.
    codeInput.style.display = "block";
    codeInput.style.margin = "10px auto";
    codeInput.style.textAlign = "center";

    codeButton.style.display = "block";
    codeButton.style.margin = "10px auto";

    codeMessage.style.textAlign = "center";

    codeInput.focus();
}

function endGame(sceneName) {
    gameOver = true;

    clearInterval(timerInterval);
    clearTimeout(templeMessageTimer);

    hideChoices();
    hideCodePuzzle();

    showScene(sceneName);
}

// Set the correct button labels whenever a scene is displayed or loaded.
function updateChoiceLabels() {
    if (currentScene === "start") {
        setChoices(
            "Follow the footprints",
            "Read the journal",
            "Take the stone path"
        );
    } else if (currentScene === "crossroads") {
        setChoices(
            "Enter the hidden cave",
            "Follow the stone road",
            "Return to the campsite"
        );
    } else if (currentScene === "cave") {
        setChoices(
            "Take the compass",
            "Explore the pool",
            "Return to the crossroads"
        );
    } else if (currentScene === "forgottenPath") {
        setChoices(
            "Continue to the temple",
            "Take the parchment",
            "Return to the crossroads"
        );
    } else if (currentScene === "temple") {
        if (doorIsOpen) {
            setChoices(
                "Enter the chamber",
                "Read the inscription",
                "Leave the temple"
            );
        } else {
            setChoices(
                "Study the symbols",
                "Search for a clue",
                "Leave the temple"
            );
        }
    } else if (currentScene === "finalDecision") {
        setChoices(
            "Rescue Dr. Reed",
            "Escape without him",
            "Take the golden artifact"
        );
    }
}

// --------------------------------------------------
// 7. Tooltip events for the story image
// --------------------------------------------------
storyImage.addEventListener("mouseover", function() {
    tooltip.textContent =
        "Explore the Amazon and look carefully for clues!";

    tooltip.style.display = "block";
});

storyImage.addEventListener("mouseout", function() {
    tooltip.style.display = "none";
});

// --------------------------------------------------
// 8. Secret code puzzle
// --------------------------------------------------
codeButton.addEventListener("click", function() {
    if (gameOver || currentScene !== "temple") {
        return;
    }

    let code = codeInput.value.trim();

    if (!/^\d{4}$/.test(code)) {
        codeMessage.textContent =
            "Please enter exactly four numbers.";

    } else if (code === "1842") {
        doorIsOpen = true;

        paragraph3.textContent =
            "The stone door slides open. Dr. Reed's voice calls from the chamber beyond.";

        addJournalEntry(
            "Bentley entered the correct code, 1842, and opened the stone door."
        );

        hideCodePuzzle();
        updateChoiceLabels();

    } else {
        codeMessage.textContent =
            "Incorrect code. Check the journal and temple clues, then try again.";

        player.loseSanity(5);
        updateStats();
    }
});

// Pressing Enter in the code box works the same as clicking Submit Code.
codeInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        codeButton.click();
    }
});

// --------------------------------------------------
// 9. First choice button
// --------------------------------------------------
choice1Button.addEventListener("click", function() {
    if (gameOver) return;

    if (currentScene === "start") {
        addJournalEntry(
            "Bentley followed the footprints away from Dr. Reed's campsite."
        );

        showScene("crossroads");

    } else if (currentScene === "crossroads") {
        addJournalEntry(
            "Bentley pushed through the vines and entered the hidden cave."
        );

        showScene("cave");

    } else if (currentScene === "cave") {
        collectItem(compassItem);

        addJournalEntry(
            "The compass needle points toward the forgotten stone path."
        );

        showScene("forgottenPath");

    } else if (currentScene === "forgottenPath") {
        addJournalEntry(
            "Bentley followed the ancient road to the temple."
        );

        showScene("temple");

        templeMessageTimer = setTimeout(function() {
            if (currentScene === "temple" && !gameOver) {
                addJournalEntry(
                    "A faint voice echoes from behind the locked stone door..."
                );
            }
        }, 2000);

    } else if (currentScene === "temple") {
        if (doorIsOpen) {
            addJournalEntry(
                "Bentley entered the chamber beyond the stone door."
            );

            showScene("finalDecision");

        } else {
            paragraph3.textContent =
                "The door is still locked. Study the symbols and solve the four-digit code first.";

            showCodePuzzle();
        }

    } else if (currentScene === "finalDecision") {
        player.addScore(25);

        addJournalEntry(
            "Bentley chose to rescue Dr. Reed instead of taking the artifact."
        );

        endGame("goodEnding");
    }

    updateChoiceLabels();
    updateStats();
});

// --------------------------------------------------
// 10. Second choice button
// --------------------------------------------------
choice2Button.addEventListener("click", function() {
    if (gameOver) return;

    if (currentScene === "start") {
        collectItem(journalItem);

        addJournalEntry(
            "The journal's final page contains a number clue: 18 followed by 42."
        );

        paragraph3.textContent =
            "The journal mentions the numbers 18 and 42. Bentley can remember 1842 for the temple door. Which path will he take?";

    } else if (currentScene === "crossroads") {
        addJournalEntry(
            "Bentley followed the ancient stone road toward the monument."
        );

        showScene("forgottenPath");

    } else if (currentScene === "cave") {
        player.addScore(5);

        addJournalEntry(
            "Bentley studied the still pool. A reflection reveals an opening leading toward the old stone path."
        );

        showScene("forgottenPath");

    } else if (currentScene === "forgottenPath") {
        collectItem(parchmentItem);
        collectItem(mapItem);

        addJournalEntry(
            "The parchment and map confirm the route to the ancient temple."
        );

        showScene("temple");

        templeMessageTimer = setTimeout(function() {
            if (currentScene === "temple" && !gameOver) {
                addJournalEntry(
                    "A faint voice echoes from behind the locked stone door..."
                );
            }
        }, 2000);

    } else if (currentScene === "temple") {
        if (doorIsOpen) {
            paragraph2.textContent =
                "The inscription explains that the temple's greatest treasure is the life waiting beyond the door.";

            paragraph3.textContent =
                "The chamber is open. Bentley can enter when he is ready.";

        } else {
            paragraph2.textContent =
                "Bentley studies the symbols. The journal's number clue may be the key: 18 followed by 42.";

            paragraph3.textContent =
                "Enter the four-digit code 1842 to unlock the stone door.";

            showCodePuzzle();

            addJournalEntry(
                "Bentley examined the temple symbols and remembered the journal's number clue."
            );
        }

    } else if (currentScene === "finalDecision") {
        player.addScore(5);

        addJournalEntry(
            "Bentley escaped, but he could not reach Dr. Reed before the passage collapsed."
        );

        endGame("escapeEnding");
    }

    updateChoiceLabels();
    updateStats();
});

// --------------------------------------------------
// 11. Third choice button
// --------------------------------------------------
choice3Button.addEventListener("click", function() {
    if (gameOver) return;

    if (currentScene === "start") {
        addJournalEntry(
            "Bentley chose the ancient stone pathway."
        );

        showScene("forgottenPath");

    } else if (currentScene === "crossroads") {
        player.addScore(5);

        addJournalEntry(
            "Bentley returned to the abandoned campsite."
        );

        showScene("start");

    } else if (currentScene === "cave") {
        addJournalEntry(
            "Bentley left the cave and returned to the crossroads."
        );

        showScene("crossroads");

    } else if (currentScene === "forgottenPath") {
        addJournalEntry(
            "Bentley turned back toward the crossroads."
        );

        showScene("crossroads");

    } else if (currentScene === "temple") {
        player.takeDamage(10);

        addJournalEntry(
            "Bentley left the temple before discovering what was inside."
        );

        endGame("escapeEnding");

    } else if (currentScene === "finalDecision") {
        player.takeDamage(100);

        addJournalEntry(
            "Bentley chose the golden artifact, triggering the temple's ancient trap."
        );

        endGame("badEnding");
    }

    updateChoiceLabels();
    updateStats();
});

// --------------------------------------------------
// 12. Countdown timer
// --------------------------------------------------
function updateTimer() {
    timerDisplay.textContent =
        "Time Remaining: " + timeLeft + " seconds";
}

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(function() {
        if (gameOver) {
            clearInterval(timerInterval);
            return;
        }

        timeLeft--;
        updateTimer();

        if (timeLeft <= 0) {
            player.takeDamage(100);

            addJournalEntry(
                "Time ran out! The jungle swallowed the last chance to find Dr. Reed."
            );

            endGame("badEnding");
            updateStats();
        }
    }, 1000);
}

// --------------------------------------------------
// 13. Save and load the game with JSON
// --------------------------------------------------
let saveButton = document.createElement("button");
saveButton.textContent = "Save Game";

let loadButton = document.createElement("button");
loadButton.textContent = "Load Game";

document.body.appendChild(saveButton);
document.body.appendChild(loadButton);

function saveGame() {
    let gameData = {
        health: player.health,
        sanity: player.sanity,
        score: player.score,
        inventory: inventory,
        currentScene: currentScene,
        doorIsOpen: doorIsOpen,
        gameOver: gameOver,
        timeLeft: timeLeft,
        codePuzzleVisible: codeInput.style.display === "block",
        codeValue: codeInput.value,
        journal: journalDisplay.innerHTML
    };

    try {
        localStorage.setItem(
            "lostExplorerSave",
            JSON.stringify(gameData)
        );

        alert("Your game has been saved!");

    } catch (error) {
        alert("The game could not be saved in this browser.");
        console.log(error);
    }
}

function loadGame() {
    try {
        let savedData = localStorage.getItem("lostExplorerSave");

        if (savedData === null) {
            alert("No saved game was found!");
            return;
        }

        let gameData = JSON.parse(savedData);

        if (!scenes[gameData.currentScene]) {
            throw new Error("The saved story scene is not valid.");
        }

        player = new Player(
            "Bentley",
            gameData.health,
            gameData.sanity,
            gameData.score
        );

        inventory = (gameData.inventory || []).map(function(savedItem) {
            return new Item(savedItem.name, savedItem.description);
        });

        currentScene = gameData.currentScene;
        doorIsOpen = gameData.doorIsOpen || false;
        gameOver = gameData.gameOver || false;
        timeLeft = gameData.timeLeft ?? 120;

        updateInventory();
        showScene(currentScene);
        updateChoiceLabels();

        journalDisplay.innerHTML = gameData.journal || "";

        codeInput.value = gameData.codeValue || "";

        if (!gameOver && gameData.codePuzzleVisible && !doorIsOpen) {
            showCodePuzzle();
        } else {
            hideCodePuzzle();
        }

        if (gameOver) {
            hideChoices();
            clearInterval(timerInterval);
        } else {
            showChoices();
            startTimer();
        }

        updateTimer();
        updateStats();

        alert("Your saved game has been loaded!");

    } catch (error) {
        alert("There was a problem loading your saved game.");
        console.log(error);
    }
}

saveButton.addEventListener("click", saveGame);
loadButton.addEventListener("click", loadGame);

// --------------------------------------------------
// 14. Save and read the player's name with a cookie
// --------------------------------------------------
function savePlayerCookie() {
    document.cookie =
        "playerName=Bentley; max-age=86400; path=/";
}

function getPlayerCookie() {
    let cookies = document.cookie.split("; ");

    for (let i = 0; i < cookies.length; i++) {
        if (cookies[i].startsWith("playerName=")) {
            return cookies[i].split("=")[1];
        }
    }

    return "Explorer";
}

// --------------------------------------------------
// 15. Restart the game
// --------------------------------------------------
restartButton.addEventListener("click", function() {
    clearInterval(timerInterval);
    clearTimeout(templeMessageTimer);

    player = new Player("Bentley", 100, 100, 0);

    health = 100;
    sanity = 100;
    score = 0;
    inventory = [];
    currentScene = "start";
    doorIsOpen = false;
    gameOver = false;
    timeLeft = 120;

    inventoryDisplay.textContent = "";
    journalDisplay.textContent = "";
    codeInput.value = "";
    codeMessage.textContent = "";

    hideCodePuzzle();
    showChoices();

    showScene("start");
    updateChoiceLabels();
    updateInventory();

    addJournalEntry("Bentley's adventure begins again.");

    updateTimer();
    startTimer();
});

// --------------------------------------------------
// 16. Start the game and add keyboard controls
// --------------------------------------------------
showScene("start");
updateChoiceLabels();
updateInventory();

addJournalEntry("Bentley's adventure begins!");

savePlayerCookie();

addJournalEntry(
    getPlayerCookie() + " is ready for the adventure!"
);

updateTimer();
startTimer();

document.addEventListener("keydown", function(event) {
    // Do not use number shortcuts while the player is typing the code.
    if (event.target === codeInput) {
        return;
    }

    if (event.key === "1") {
        choice1Button.click();

    } else if (event.key === "2") {
        choice2Button.click();

    } else if (event.key === "3") {
        choice3Button.click();

    } else if (event.key.toLowerCase() === "r") {
        restartButton.click();
    }
});
