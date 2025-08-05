// callbreak-bot.js

const suits = ["C", "D", "H", "S"];
const ranks = [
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
const highRanks = ["J", "Q", "K", "A"];

// Generate 52-card deck in sequence: C, D, H, S with increasing ranks
function generateDeck() {
  let deck = [];
  for (let suit of suits) {
    for (let rank of ranks) {
      deck.push({ suit, rank });
    }
  }
  return deck;
}

// Fisher-Yates shuffle
function shuffleDeck(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Deal 13 cards with customizable requirements and variation
function dealValidHand(minSpades = 3, minHighSpades = 2, minHighCards = 0, maxHighCards = 13) {
  let hand = [];
  let attempts = 0;
  while (attempts < 1000) {
    const deck = shuffleDeck(generateDeck());
    hand = deck.slice(0, 13);
    const spades = hand.filter((c) => c.suit === "S");
    const highSpades = spades.filter((c) => highRanks.includes(c.rank));
    const totalHighCards = hand.filter((c) => highRanks.includes(c.rank)).length;
    
    if (spades.length >= minSpades && highSpades.length >= minHighSpades && 
        totalHighCards >= minHighCards && totalHighCards <= maxHighCards) {
      break;
    }
    attempts++;
  }
  return hand;
}

// Easy bot - low random bidding
function getEasyBotBid(cards) {
  return Math.floor(Math.random() * 3) + 1; // Random bid 1-3
}

// Medium bot - balanced strategy for 70% win rate
let mediumBotStats = { gamesPlayed: 0, botWins: 0 };

function getMediumBotBid(cards, playerGameCount = null) {
  let spadeCount = 0;
  let aces = 0;
  let kings = 0;
  let safeTricks = 0;

  for (let card of cards) {
    if (card.suit === "S") spadeCount++;
    
    if (card.rank === "A") {
      aces++;
      safeTricks += 0.7;
    } else if (card.rank === "K") {
      kings++;
      safeTricks += 0.5;
    } else if (card.rank === "Q") {
      safeTricks += 0.3;
    } else if (card.rank === "J") {
      safeTricks += 0.2;
    }
  }

  // Small spade bonus
  if (spadeCount >= 4) {
    safeTricks += 0.4;
  } else if (spadeCount >= 3) {
    safeTricks += 0.2;
  }
  
  // Simple conservative bidding
  let bid = Math.max(3, Math.floor(safeTricks * 0.6));
  return Math.min(bid, 5);
}

// Hard bot - strategic bidding based on card analysis (strictly 4-8)
function getHardBotBid(cards) {
  let spadeCount = 0;
  let highSpades = 0;
  let winningTricks = 0;
  let suitCounts = { S: 0, H: 0, D: 0, C: 0 };

  // Analyze card distribution and strength
  for (let card of cards) {
    suitCounts[card.suit]++;
    
    if (card.suit === "S") {
      spadeCount++;
      if (['J', 'Q', 'K', 'A'].includes(card.rank)) {
        highSpades++;
      }
    }
    
    // Calculate realistic winning potential
    if (card.rank === "A") {
      winningTricks += (card.suit === "S") ? 1.3 : 1.0; // Spade ace almost guaranteed
    } else if (card.rank === "K") {
      winningTricks += (card.suit === "S") ? 1.1 : 0.8; // King has good chance
    } else if (card.rank === "Q") {
      winningTricks += (card.suit === "S") ? 0.9 : 0.6; // Queen moderate chance
    } else if (card.rank === "J") {
      winningTricks += (card.suit === "S") ? 0.7 : 0.4; // Jack lower chance
    } else if (card.rank === "10") {
      winningTricks += (card.suit === "S") ? 0.5 : 0.2; // 10 can win sometimes
    }
  }
  
  // Trump suit advantage - more spades = more control
  if (spadeCount >= 6) {
    winningTricks += 2.0; // Excellent trump control
  } else if (spadeCount >= 5) {
    winningTricks += 1.5; // Good trump control
  } else if (spadeCount >= 4) {
    winningTricks += 1.0; // Decent trump control
  }
  
  // Void suits can be trumped
  const voidSuits = Object.values(suitCounts).filter(count => count === 0).length;
  winningTricks += voidSuits * 0.5;
  
  // Calculate conservative bid (80% confidence)
  let bid = Math.floor(winningTricks * 0.8);
  
  // STRICTLY enforce 4-8 range for hard bot
  bid = Math.max(4, Math.min(8, bid));
  
  return bid;
}

// Conservative bot - bids low (2-4 range)
function getConservativeBotBid(cards) {
  let spadeCount = 0;
  let aces = 0;
  let safeTricks = 0;
  
  for (let card of cards) {
    if (card.suit === "S") spadeCount++;
    if (card.rank === "A") {
      aces++;
      safeTricks += (card.suit === "S") ? 1.1 : 0.8;
    } else if (card.rank === "K") {
      safeTricks += (card.suit === "S") ? 0.8 : 0.5;
    }
  }
  
  if (spadeCount >= 4) safeTricks += 0.8;
  else if (spadeCount >= 3) safeTricks += 0.4;
  
  let bid = Math.floor(safeTricks * 0.7); // Very conservative
  return Math.max(2, Math.min(4, bid));
}

// Balanced bot - moderate bidding (2-5 range)
function getBalancedBotBid(cards) {
  let spadeCount = 0;
  let highCards = 0;
  let winningPotential = 0;
  
  for (let card of cards) {
    if (card.suit === "S") spadeCount++;
    
    if (card.rank === "A") {
      highCards++;
      winningPotential += (card.suit === "S") ? 1.2 : 0.9;
    } else if (card.rank === "K") {
      highCards++;
      winningPotential += (card.suit === "S") ? 1.0 : 0.7;
    } else if (card.rank === "Q") {
      winningPotential += (card.suit === "S") ? 0.8 : 0.5;
    } else if (card.rank === "J") {
      winningPotential += (card.suit === "S") ? 0.6 : 0.3;
    }
  }
  
  if (spadeCount >= 4) winningPotential += 1.0;
  else if (spadeCount >= 3) winningPotential += 0.5;
  
  let bid = Math.floor(winningPotential * 0.75); // Balanced approach
  return Math.max(2, Math.min(5, bid));
}

// Aggressive bot - bids high (3-5 range)
function getAggressiveBotBid(cards) {
  let spadeCount = 0;
  let highCards = 0;
  let winningPotential = 0;
  
  for (let card of cards) {
    if (card.suit === "S") spadeCount++;
    
    if (card.rank === "A") {
      highCards++;
      winningPotential += (card.suit === "S") ? 1.3 : 1.0;
    } else if (card.rank === "K") {
      highCards++;
      winningPotential += (card.suit === "S") ? 1.1 : 0.8;
    } else if (card.rank === "Q") {
      winningPotential += (card.suit === "S") ? 0.9 : 0.6;
    } else if (card.rank === "J") {
      winningPotential += (card.suit === "S") ? 0.7 : 0.4;
    } else if (card.rank === "10") {
      winningPotential += (card.suit === "S") ? 0.5 : 0.2;
    }
  }
  
  if (spadeCount >= 5) winningPotential += 1.5;
  else if (spadeCount >= 4) winningPotential += 1.2;
  else if (spadeCount >= 3) winningPotential += 0.8;
  
  let bid = Math.floor(winningPotential * 0.9); // Aggressive approach
  return Math.max(3, Math.min(5, bid));
}

// Main bot bidding function with difficulty levels
function getBotBid(cards, difficulty = "medium", playerGameCount = null) {
  switch (difficulty) {
    case "easy":
      return getEasyBotBid(cards);
    case "medium":
      return getMediumBotBid(cards, playerGameCount);
    case "hard":
      return getHardBotBid(cards);
    case "conservative":
      return getConservativeBotBid(cards);
    case "balanced":
      return getBalancedBotBid(cards);
    case "aggressive":
      return getAggressiveBotBid(cards);
    default:
      return getMediumBotBid(cards, playerGameCount);
  }
}

// Update medium bot statistics
function updateMediumBotStats(botWon) {
  mediumBotStats.gamesPlayed++;
  if (botWon) {
    mediumBotStats.botWins++;
  }
}

// Get medium bot statistics
function getMediumBotStats() {
  return {
    gamesPlayed: mediumBotStats.gamesPlayed,
    botWins: mediumBotStats.botWins,
    winRate: mediumBotStats.gamesPlayed > 0 ? 
      (mediumBotStats.botWins / mediumBotStats.gamesPlayed * 100).toFixed(1) : '0.0'
  };
}

// Reset medium bot statistics
function resetMediumBotStats() {
  mediumBotStats = { gamesPlayed: 0, botWins: 0 };
}

// Generate hand based on difficulty level with balanced card strength
function generateBotHand(difficulty = "medium") {
  switch (difficulty) {
    case "easy":
      // Weak hands for 1-3 bids
      return dealValidHand(1, 0, 0, 3);
    case "medium":
      // Moderate hands for balanced play
      return dealValidHand(3, 1, 2, 5);
    case "hard":
      // Strong hands with 4+ spades and 2+ high spades
      return dealValidHand(4, 2, 4, 8);
    default:
      return dealValidHand(3, 1, 2, 5);
  }
}

// Generate balanced hands for both players based on difficulty (no duplicate cards)
function generateBalancedHands(difficulty = "medium") {
  let attempts = 0;
  
  while (attempts < 1000) {
    const deck = shuffleDeck(generateDeck());
    const playerHand = deck.slice(0, 13);
    const botHand = deck.slice(13, 26);
    
    // Check if hands meet difficulty requirements
    const playerSpades = playerHand.filter(c => c.suit === 'S').length;
    const botSpades = botHand.filter(c => c.suit === 'S').length;
    const playerHighCards = playerHand.filter(c => ['J', 'Q', 'K', 'A'].includes(c.rank)).length;
    const botHighCards = botHand.filter(c => ['J', 'Q', 'K', 'A'].includes(c.rank)).length;
    
    let validHands = false;
    
    switch (difficulty) {
      case "easy":
        // Easy: Player should have advantage
        validHands = playerSpades >= 2 && playerHighCards >= 2 && 
                    botSpades >= 1 && botHighCards <= 4;
        break;
      case "medium":
        // Medium: Balanced hands
        validHands = playerSpades >= 2 && playerHighCards >= 1 && 
                    botSpades >= 2 && botHighCards >= 2;
        break;
      case "hard":
        // Hard: Bot should have strong spade advantage
        const botHighSpades = botHand.filter(c => c.suit === 'S' && ['J', 'Q', 'K', 'A'].includes(c.rank)).length;
        validHands = playerSpades >= 1 && playerHighCards >= 1 && 
                    botSpades >= 4 && botHighSpades >= 2 && botHighCards >= 4;
        break;
      default:
        validHands = true;
    }
    
    if (validHands) {
      return { playerHand, botHand };
    }
    
    attempts++;
  }
  
  // Fallback: return any valid deal if requirements not met
  const deck = shuffleDeck(generateDeck());
  return {
    playerHand: deck.slice(0, 13),
    botHand: deck.slice(13, 26)
  };
}

// Get card value for comparison (higher value wins)
function getCardValue(card) {
  const rankValues = {
    '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
    'J': 11, 'Q': 12, 'K': 13, 'A': 14
  };
  return rankValues[card.rank];
}

// Compare two cards (spades are trump)
function compareCards(card1, card2, leadSuit = null) {
  // Spades always win (trump)
  if (card1.suit === 'S' && card2.suit !== 'S') return 1;
  if (card2.suit === 'S' && card1.suit !== 'S') return -1;
  
  // Both spades or both non-spades
  if (card1.suit === card2.suit) {
    return getCardValue(card1) - getCardValue(card2);
  }
  
  // Different non-spade suits - lead suit wins
  if (leadSuit) {
    if (card1.suit === leadSuit && card2.suit !== leadSuit) return 1;
    if (card2.suit === leadSuit && card1.suit !== leadSuit) return -1;
  }
  
  // Same priority, compare values
  return getCardValue(card1) - getCardValue(card2);
}

// Determine who leads next trick based on who won current trick
function getNextTrickLeader(playerCard, botCard, currentLeader = 'player') {
  const playerWins = compareCards(playerCard, botCard) > 0;
  return playerWins ? 'player' : 'bot';
}

// Validate if a player can play a specific card given the lead card
function validateCardPlay(playerHand, selectedCard, leadCard) {
  if (!leadCard) return true; // Player is leading, any card is valid
  
  const leadSuit = leadCard.suit;
  const selectedSuit = selectedCard.suit;
  
  // If player has cards of lead suit, must play that suit
  const sameSuitCards = playerHand.filter(card => card.suit === leadSuit);
  
  if (sameSuitCards.length > 0 && selectedSuit !== leadSuit) {
    return false;
  }
  
  return true;
}

// Get suit name for display
function getSuitName(suit) {
  const suitNames = {
    'S': 'Spades',
    'H': 'Hearts', 
    'D': 'Diamonds',
    'C': 'Clubs'
  };
  return suitNames[suit] || suit;
}

// Bot plays a card based on strategy
function getBotCard(botHand, playerCard = null, difficulty = "medium", playerGameCount = null, isLeading = false) {
  let playableCards = [...botHand];
  
  // If bot is not leading, must follow suit if possible
  if (playerCard && !isLeading) {
    const sameSuit = botHand.filter(card => card.suit === playerCard.suit);
    if (sameSuit.length > 0) {
      playableCards = sameSuit;
    }
  }
  
  switch (difficulty) {
    case "easy":
      return playableCards[Math.floor(Math.random() * playableCards.length)];
    
    case "medium":
      // Balanced card play - always try to win if possible
      if (playerCard && !isLeading) {
        const winningCards = playableCards.filter(card => compareCards(card, playerCard) > 0);
        if (winningCards.length > 0) {
          // Always try to win with lowest winning card
          return winningCards.sort((a, b) => getCardValue(a) - getCardValue(b))[0];
        } else {
          // Can't win, play lowest card
          return playableCards.sort((a, b) => getCardValue(a) - getCardValue(b))[0];
        }
      } else {
        // Play medium card when leading
        const sortedCards = playableCards.sort((a, b) => getCardValue(a) - getCardValue(b));
        return sortedCards[Math.floor(sortedCards.length / 2)];
      }
    
    case "hard":
      // Strategic play - always try to win
      if (playerCard && !isLeading) {
        const winningCards = playableCards.filter(card => compareCards(card, playerCard) > 0);
        if (winningCards.length > 0) {
          // Always try to win with lowest winning card
          return winningCards.sort((a, b) => getCardValue(a) - getCardValue(b))[0];
        } else {
          // Can't win, play lowest card
          return playableCards.sort((a, b) => getCardValue(a) - getCardValue(b))[0];
        }
      } else {
        // Play higher card when leading
        const sortedCards = playableCards.sort((a, b) => getCardValue(b) - getCardValue(a));
        return sortedCards[Math.floor(sortedCards.length / 3)];
      }
    
    default:
      return playableCards[0];
  }
}

module.exports = {
  generateDeck,
  shuffleDeck,
  dealValidHand,
  getBotBid,
  getEasyBotBid,
  getMediumBotBid,
  getHardBotBid,
  getConservativeBotBid,
  getBalancedBotBid,
  getAggressiveBotBid,
  generateBotHand,
  generateBalancedHands,
  getCardValue,
  compareCards,
  getBotCard,
  getNextTrickLeader,
  validateCardPlay,
  getSuitName,
  updateMediumBotStats,
  getMediumBotStats,
  resetMediumBotStats,
};
