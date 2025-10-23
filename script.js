let deck = [];
let player = [];
let dealer = [];
let gameOver = false;
let dealerRevealed = false;

const suits = ["♠", "♥", "♦", "♣"];
const values = [
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
  "A",
];

function createDeck() {
  const deck = [];
  for (let suit of suits) {
    for (let val of values) {
      deck.push({ suit, value: val });
    }
  }
  return deck.sort(() => Math.random() - 0.5);
}

function getCardImage(card) {
  const suitMap = {
    "♠": "spades",
    "♥": "hearts",
    "♦": "diamonds",
    "♣": "clubs",
  };
  const valMap = { J: "jack", Q: "queen", K: "king", A: "ace" };
  const v = valMap[card.value] || card.value;
  const s = suitMap[card.suit];
  return `cards/${v}_of_${s}.svg`;
}

function cardValue(card) {
  if (["J", "Q", "K"].includes(card.value)) return 10;
  if (card.value === "A") return 11;
  return parseInt(card.value);
}

function calculateScore(hand) {
  let score = 0;
  let aces = 0;
  hand.forEach((card) => {
    score += cardValue(card);
    if (card.value === "A") aces++;
  });
  while (score > 21 && aces--) score -= 10;
  return score;
}
function renderHand(
  containerId,
  hand,
  hideSecond = false,
  revealOnlySecond = false
) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  hand.forEach((card, i) => {
    const flipCard = document.createElement("div");
    flipCard.className = "flip-card";

    const inner = document.createElement("div");
    inner.className = "flip-card-inner";

    const front = document.createElement("div");
    front.className = "flip-card-front";
    const frontImg = document.createElement("img");
    frontImg.className = "card-img";
    frontImg.src = getCardImage(card);
    front.appendChild(frontImg);

    const back = document.createElement("div");
    back.className = "flip-card-back";
    const backImg = document.createElement("img");
    backImg.className = "card-img";
    backImg.src = "cards/back.png";
    back.appendChild(backImg);

    inner.appendChild(front);
    inner.appendChild(back);
    flipCard.appendChild(inner);
    container.appendChild(flipCard);

    const isDealer = containerId === "dealer-cards";
    const isHiddenCard = hideSecond && i === 1;

    if (isDealer) {
      if (revealOnlySecond) {
        // On stand: flip only the hidden card (index 1)
        if (i === 1) {
          setTimeout(() => inner.classList.add("flipped"), 500);
        } else {
          // First card stays flipped (already showing)
          inner.classList.add("flipped");
        }
      } else {
        // Initial deal: flip all except hidden card
        if (!isHiddenCard) {
          inner.classList.add("flipped");
        }
      }
    } else {
      // Player cards always flipped
      inner.classList.add("flipped");
    }
  });
}

function updateScores() {
  const playerScore = calculateScore(player);
  const dealerScore = dealerRevealed ? calculateScore(dealer) : "?";
  document.getElementById("player-score").textContent = `Score: ${playerScore}`;
  document.getElementById("dealer-score").textContent = `Score: ${dealerScore}`;
}

function hit() {
  if (gameOver) return;

  player.push(deck.pop());
  renderHand("player-cards", player, false, false);

  const playerCards = document.querySelectorAll(
    "#player-cards .flip-card-inner"
  );
  const newestCard = playerCards[playerCards.length - 1];
  newestCard.classList.remove("flipped"); // Start face-down

  setTimeout(() => {
    newestCard.classList.add("flipped"); // Flip to reveal
  }, 300);

  updateScores();

  if (calculateScore(player) > 21) endGame("You bust! Dealer wins.");
}

function stand() {
  if (gameOver) return;
  dealerRevealed = true;

  // Step 1: Flip the hidden card
  renderHand("dealer-cards", dealer, true, true);

  setTimeout(async () => {
    // Step 2: Add cards one by one with flip animation
    while (calculateScore(dealer) < 17) {
      dealer.push(deck.pop());
      renderHand("dealer-cards", dealer, false, false);

      const dealerCards = document.querySelectorAll(
        "#dealer-cards .flip-card-inner"
      );
      const newestCard = dealerCards[dealerCards.length - 1];
      newestCard.classList.remove("flipped");

      await new Promise((r) => setTimeout(r, 300));
      newestCard.classList.add("flipped");

      await new Promise((r) => setTimeout(r, 300)); // Extra delay between draws
    }

    updateScores();

    const p = calculateScore(player);
    const d = calculateScore(dealer);

    if (d > 21 || p > d) endGame("You win!");
    else if (p < d) endGame("Dealer wins!");
    else endGame("Push! It’s a tie.");
  }, 800); // Wait for initial hidden card to flip
}

function endGame(msg) {
  gameOver = true;
  document.getElementById("message").textContent = msg;
}

function startGame() {
  deck = createDeck();
  player = [deck.pop(), deck.pop()];
  dealer = [deck.pop(), deck.pop()];
  dealerRevealed = false;
  gameOver = false;
  document.getElementById("message").textContent = "";

  renderHand("player-cards", player);
  renderHand("dealer-cards", dealer, true);
  updateScores();
}

window.onload = startGame;
