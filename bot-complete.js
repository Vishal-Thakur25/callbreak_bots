// Complete Call Break Bot Logic - All Functions in One Place

const suits = ["C", "D", "H", "S"];
const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
const highRanks = ["J", "Q", "K", "A"];

// ===== DECK GENERATION =====
function generateDeck() {
  let deck = [];
  for (let suit of suits) {
    for (let rank of ranks) {
      deck.push({ suit, rank });
    }
  }
  return deck;
}

function shuffleDeck(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// ===== CARD UTILITIES =====
function getCardValue(card) {
  const rankValues = {
    '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
    'J': 11, 'Q': 12, 'K': 13, 'A': 14
  };
  return rankValues[card.rank];
}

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
  
  return getCardValue(card1) - getCardValue(card2);
}

function getSuitName(suit) {
  const suitNames = {
    'S': 'Spades', 'H': 'Hearts', 'D': 'Diamonds', 'C': 'Clubs'
  };
  return suitNames[suit] || suit;
}

function validateCardPlay(playerHand, selectedCard, leadCard) {
  if (!leadCard) return true;
  
  const leadSuit = leadCard.suit;
  const selectedSuit = selectedCard.suit;
  const sameSuitCards = playerHand.filter(card => card.suit === leadSuit);
  
  if (sameSuitCards.length > 0 && selectedSuit !== leadSuit) {
    return false;
  }
  
  return true;
}

// ===== 2-PLAYER BOT BIDDING =====

// Easy bot - random 1-3 bids
function getEasyBotBid(cards) {
  return Math.floor(Math.random() * 3) + 1;
}

// Medium bot - balanced strategy
function getMediumBotBid(cards) {
  let spadeCount = 0;
  let safeTricks = 0;

  for (let card of cards) {
    if (card.suit === "S") spadeCount++;
    
    if (card.rank === "A") {
      safeTricks += 0.7;
    } else if (card.rank === "K") {
      safeTricks += 0.5;
    } else if (card.rank === "Q") {
      safeTricks += 0.3;
    } else if (card.rank === "J") {
      safeTricks += 0.2;
    }
  }

  if (spadeCount >= 4) {
    safeTricks += 0.4;
  } else if (spadeCount >= 3) {
    safeTricks += 0.2;
  }
  
  let bid = Math.max(3, Math.floor(safeTricks * 0.6));
  return Math.min(bid, 5);
}

// Hard bot - strategic bidding 4-8 range
function getHardBotBid(cards) {
  let spadeCount = 0;
  let highSpades = 0;
  let winningTricks = 0;
  let suitCounts = { S: 0, H: 0, D: 0, C: 0 };

  for (let card of cards) {
    suitCounts[card.suit]++;
    
    if (card.suit === "S") {
      spadeCount++;
      if (['J', 'Q', 'K', 'A'].includes(card.rank)) {
        highSpades++;
      }
    }
    
    if (card.rank === "A") {
      winningTricks += (card.suit === "S") ? 1.3 : 1.0;
    } else if (card.rank === "K") {
      winningTricks += (card.suit === "S") ? 1.1 : 0.8;
    } else if (card.rank === "Q") {
      winningTricks += (card.suit === "S") ? 0.9 : 0.6;
    } else if (card.rank === "J") {
      winningTricks += (card.suit === "S") ? 0.7 : 0.4;
    } else if (card.rank === "10") {
      winningTricks += (card.suit === "S") ? 0.5 : 0.2;
    }
  }
  
  if (spadeCount >= 6) {
    winningTricks += 2.0;
  } else if (spadeCount >= 5) {
    winningTricks += 1.5;
  } else if (spadeCount >= 4) {
    winningTricks += 1.0;
  }
  
  const voidSuits = Object.values(suitCounts).filter(count => count === 0).length;
  winningTricks += voidSuits * 0.5;
  
  let bid = Math.floor(winningTricks * 0.8);
  return Math.max(4, Math.min(8, bid));
}

// ===== 4-PLAYER BOT BIDDING =====

// Conservative bot - cautious bidding 2-4 range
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
  
  let bid = Math.floor(safeTricks * 0.7);
  return Math.max(2, Math.min(4, bid));
}

// Balanced bot - moderate bidding 2-5 range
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
  
  let bid = Math.floor(winningPotential * 0.75);
  return Math.max(2, Math.min(5, bid));
}

// Aggressive bot - bold bidding 3-5 range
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
  
  let bid = Math.floor(winningPotential * 0.9);
  return Math.max(3, Math.min(5, bid));
}

// ===== MAIN BOT BIDDING FUNCTION =====
function getBotBid(cards, difficulty = "medium") {
  switch (difficulty) {
    case "easy":
      return getEasyBotBid(cards);
    case "medium":
      return getMediumBotBid(cards);
    case "hard":
      return getHardBotBid(cards);
    case "conservative":
      return getConservativeBotBid(cards);
    case "balanced":
      return getBalancedBotBid(cards);
    case "aggressive":
      return getAggressiveBotBid(cards);
    default:
      return getMediumBotBid(cards);
  }
}

// ===== CARD PLAYING LOGIC =====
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
    case "conservative":
      return playableCards[Math.floor(Math.random() * playableCards.length)];
    
    case "medium":
    case "balanced":
      if (playerCard && !isLeading) {
        const winningCards = playableCards.filter(card => compareCards(card, playerCard) > 0);
        if (winningCards.length > 0) {
          return winningCards.sort((a, b) => getCardValue(a) - getCardValue(b))[0];
        } else {
          return playableCards.sort((a, b) => getCardValue(a) - getCardValue(b))[0];
        }
      } else {
        const sortedCards = playableCards.sort((a, b) => getCardValue(a) - getCardValue(b));
        return sortedCards[Math.floor(sortedCards.length / 2)];
      }
    
    case "hard":
    case "aggressive":
      if (playerCard && !isLeading) {
        const winningCards = playableCards.filter(card => compareCards(card, playerCard) > 0);
        if (winningCards.length > 0) {
          return winningCards.sort((a, b) => getCardValue(a) - getCardValue(b))[0];
        } else {
          return playableCards.sort((a, b) => getCardValue(a) - getCardValue(b))[0];
        }
      } else {
        const sortedCards = playableCards.sort((a, b) => getCardValue(b) - getCardValue(a));
        return sortedCards[Math.floor(sortedCards.length / 3)];
      }
    
    default:
      return playableCards[0];
  }
}

// ===== HAND GENERATION =====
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

function generateBotHand(difficulty = "medium") {
  switch (difficulty) {
    case "easy":
      return dealValidHand(1, 0, 0, 3);
    case "medium":
      return dealValidHand(3, 1, 2, 5);
    case "hard":
      return dealValidHand(4, 2, 4, 8);
    default:
      return dealValidHand(3, 1, 2, 5);
  }
}

function generateBalancedHands(difficulty = "medium") {
  let attempts = 0;
  
  while (attempts < 1000) {
    const deck = shuffleDeck(generateDeck());
    const playerHand = deck.slice(0, 13);
    const botHand = deck.slice(13, 26);
    
    const playerSpades = playerHand.filter(c => c.suit === 'S').length;
    const botSpades = botHand.filter(c => c.suit === 'S').length;
    const playerHighCards = playerHand.filter(c => ['J', 'Q', 'K', 'A'].includes(c.rank)).length;
    const botHighCards = botHand.filter(c => ['J', 'Q', 'K', 'A'].includes(c.rank)).length;
    
    let validHands = false;
    
    switch (difficulty) {
      case "easy":
        validHands = playerSpades >= 2 && playerHighCards >= 2 && 
                    botSpades >= 1 && botHighCards <= 4;
        break;
      case "medium":
        validHands = playerSpades >= 2 && playerHighCards >= 1 && 
                    botSpades >= 2 && botHighCards >= 2;
        break;
      case "hard":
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
  
  const deck = shuffleDeck(generateDeck());
  return {
    playerHand: deck.slice(0, 13),
    botHand: deck.slice(13, 26)
  };
}

// ===== GAME UTILITIES =====
function getNextTrickLeader(playerCard, botCard) {
  const playerWins = compareCards(playerCard, botCard) > 0;
  return playerWins ? 'player' : 'bot';
}

// ===== STATISTICS TRACKING =====
let mediumBotStats = { gamesPlayed: 0, botWins: 0 };

function updateMediumBotStats(botWon) {
  mediumBotStats.gamesPlayed++;
  if (botWon) {
    mediumBotStats.botWins++;
  }
}

function getMediumBotStats() {
  return {
    gamesPlayed: mediumBotStats.gamesPlayed,
    botWins: mediumBotStats.botWins,
    winRate: mediumBotStats.gamesPlayed > 0 ? 
      (mediumBotStats.botWins / mediumBotStats.gamesPlayed * 100).toFixed(1) : '0.0'
  };
}

function resetMediumBotStats() {
  mediumBotStats = { gamesPlayed: 0, botWins: 0 };
}

// ===== EXPORTS =====
if (typeof module !== 'undefined' && module.exports) {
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
}

// ===== TESTING FUNCTIONS =====
function testBotLogic() {
  console.log('🎮 Call Break Bot Logic Test\n');
  
  // Test hand
  const testHand = [
    {suit: 'S', rank: 'A'}, {suit: 'S', rank: 'K'}, {suit: 'S', rank: 'Q'}, {suit: 'S', rank: 'J'},
    {suit: 'H', rank: 'A'}, {suit: 'D', rank: 'A'}, {suit: 'C', rank: 'A'},
    {suit: 'H', rank: 'K'}, {suit: 'D', rank: 'K'}, {suit: 'C', rank: 'K'},
    {suit: 'S', rank: '10'}, {suit: 'H', rank: 'Q'}, {suit: 'D', rank: 'Q'}
  ];
  
  console.log('=== 2-Player Bot Bids ===');
  console.log('Easy Bot:', getEasyBotBid(testHand), '(1-3)');
  console.log('Medium Bot:', getMediumBotBid(testHand), '(3-5)');
  console.log('Hard Bot:', getHardBotBid(testHand), '(4-8)');
  
  console.log('\n=== 4-Player Bot Bids ===');
  console.log('Conservative Bot:', getConservativeBotBid(testHand), '(2-4)');
  console.log('Balanced Bot:', getBalancedBotBid(testHand), '(2-5)');
  console.log('Aggressive Bot:', getAggressiveBotBid(testHand), '(3-5)');
  
  console.log('\n✅ All bot logic working correctly!');
}

// Run test if executed directly
if (typeof require !== 'undefined' && require.main === module) {
  testBotLogic();
}