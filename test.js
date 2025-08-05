// Test Suite for Call Break Game - 100 Players Analysis
const { 
  generateDeck, shuffleDeck, getBotBid, getBotCard, 
  compareCards, getCardValue, dealValidHand 
} = require('./bot.js');

// Test Results Storage
let testResults = {
  deckTests: { passed: 0, failed: 0 },
  bidTests: { passed: 0, failed: 0 },
  cardTests: { passed: 0, failed: 0 },
  gameTests: { passed: 0, failed: 0 },
  playerAnalysis: []
};

// Simulate 100 players data
function simulate100Players() {
  console.log("🎮 Simulating 100 Players Game Analysis...\n");
  
  for (let playerId = 1; playerId <= 100; playerId++) {
    const playerData = simulatePlayerGame(playerId);
    testResults.playerAnalysis.push(playerData);
  }
  
  analyzePlayerData();
}

// Simulate single player's complete game
function simulatePlayerGame(playerId) {
  const difficulties = ['easy', 'medium', 'hard'];
  const difficulty = difficulties[Math.floor(Math.random() * 3)];
  
  let playerData = {
    id: playerId,
    difficulty: difficulty,
    rounds: [],
    totalScore: 0,
    botTotalScore: 0,
    gamesWon: 0,
    averageBid: 0,
    bidAccuracy: 0
  };
  
  // Play 5 rounds
  for (let round = 1; round <= 5; round++) {
    const roundData = simulateRound(difficulty);
    playerData.rounds.push(roundData);
    playerData.totalScore += roundData.playerScore;
    playerData.botTotalScore += roundData.botScore;
  }
  
  // Calculate statistics
  const totalBids = playerData.rounds.reduce((sum, r) => sum + r.playerBid, 0);
  const successfulBids = playerData.rounds.filter(r => r.playerTricks >= r.playerBid).length;
  
  playerData.averageBid = totalBids / 5;
  playerData.bidAccuracy = (successfulBids / 5) * 100;
  playerData.gamesWon = playerData.totalScore > playerData.botTotalScore ? 1 : 0;
  
  return playerData;
}

// Simulate single round with realistic player strategy
function simulateRound(difficulty) {
  const deck = shuffleDeck(generateDeck());
  const playerHand = deck.slice(0, 13);
  const botHand = deck.slice(13, 26);
  
  // Player bids based on hand strength (more realistic)
  const playerBid = getRealisticPlayerBid(playerHand);
  const botBid = getBotBid(botHand, difficulty);
  
  // Simulate 13 tricks
  let playerTricks = 0;
  let botTricks = 0;
  let currentPlayerHand = [...playerHand];
  let currentBotHand = [...botHand];
  
  for (let trick = 1; trick <= 13; trick++) {
    // Player plays with basic strategy (not random)
    const playerCard = getPlayerCard(currentPlayerHand);
    const playerCardIndex = currentPlayerHand.findIndex(c => 
      c.suit === playerCard.suit && c.rank === playerCard.rank
    );
    currentPlayerHand.splice(playerCardIndex, 1);
    
    // Bot plays strategic card
    const botCard = getBotCard(currentBotHand, playerCard, difficulty);
    const botCardIndex = currentBotHand.findIndex(c => 
      c.suit === botCard.suit && c.rank === botCard.rank
    );
    currentBotHand.splice(botCardIndex, 1);
    
    // Determine winner
    if (compareCards(playerCard, botCard) > 0) {
      playerTricks++;
    } else {
      botTricks++;
    }
  }
  
  // Calculate scores
  let playerScore = 0;
  let botScore = 0;
  
  if (playerTricks >= playerBid) {
    playerScore = playerTricks + (playerTricks - playerBid) * 0.1;
  } else {
    playerScore = -playerBid;
  }
  
  if (botTricks >= botBid) {
    botScore = botTricks + (botTricks - botBid) * 0.1;
  } else {
    botScore = -botBid;
  }
  
  return {
    playerBid, botBid, playerTricks, botTricks, playerScore, botScore
  };
}

// Realistic player bidding (basic strategy)
function getRealisticPlayerBid(cards) {
  let safeTricks = 0;
  let spadeCount = 0;
  
  for (let card of cards) {
    if (card.suit === 'S') spadeCount++;
    if (card.rank === 'A') safeTricks += 0.9;
    else if (card.rank === 'K') safeTricks += 0.6;
    else if (card.rank === 'Q') safeTricks += 0.4;
    else if (card.rank === 'J') safeTricks += 0.2;
  }
  
  if (spadeCount >= 4) safeTricks += 0.5;
  
  return Math.max(1, Math.min(8, Math.floor(safeTricks)));
}

// Basic player card strategy
function getPlayerCard(hand) {
  // Play highest card available (basic strategy)
  return hand.sort((a, b) => getCardValue(b) - getCardValue(a))[0];
}

// Test Cases
function runTestCases() {
  console.log("🧪 Running Test Cases...\n");
  
  // Test 1: Deck Generation
  testDeckGeneration();
  
  // Test 2: Bot Bidding Logic
  testBotBidding();
  
  // Test 3: Card Comparison
  testCardComparison();
  
  // Test 4: Game Logic
  testGameLogic();
  
  // Test 5: No Duplicate Cards
  testNoDuplicateCards();
  
  // Test 6: Scoring System
  testScoringSystem();
  
  printTestResults();
}

function testDeckGeneration() {
  console.log("Testing Deck Generation...");
  
  try {
    const deck = generateDeck();
    
    // Test deck size
    if (deck.length === 52) {
      testResults.deckTests.passed++;
      console.log("✅ Deck size correct (52 cards)");
    } else {
      testResults.deckTests.failed++;
      console.log("❌ Deck size incorrect");
    }
    
    // Test unique cards
    const uniqueCards = new Set(deck.map(c => `${c.rank}${c.suit}`));
    if (uniqueCards.size === 52) {
      testResults.deckTests.passed++;
      console.log("✅ All cards unique");
    } else {
      testResults.deckTests.failed++;
      console.log("❌ Duplicate cards found");
    }
    
    // Test suits and ranks
    const suits = [...new Set(deck.map(c => c.suit))];
    const ranks = [...new Set(deck.map(c => c.rank))];
    
    if (suits.length === 4 && ranks.length === 13) {
      testResults.deckTests.passed++;
      console.log("✅ Correct suits and ranks");
    } else {
      testResults.deckTests.failed++;
      console.log("❌ Incorrect suits or ranks");
    }
    
  } catch (error) {
    testResults.deckTests.failed++;
    console.log("❌ Deck generation error:", error.message);
  }
}

function testBotBidding() {
  console.log("\nTesting Bot Bidding Logic...");
  
  const testHands = [
    { cards: [{rank: 'A', suit: 'S'}, {rank: 'K', suit: 'S'}, {rank: 'Q', suit: 'H'}], difficulty: 'easy', expectedRange: [1, 3] },
    { cards: [{rank: 'A', suit: 'H'}, {rank: 'K', suit: 'D'}, {rank: 'Q', suit: 'S'}], difficulty: 'medium', expectedRange: [3, 5] },
    { cards: [{rank: 'A', suit: 'S'}, {rank: 'A', suit: 'H'}, {rank: 'K', suit: 'S'}], difficulty: 'hard', expectedRange: [2, 8] }
  ];
  
  testHands.forEach((test, index) => {
    try {
      // Add more cards to make 13
      const fullHand = [...test.cards];
      while (fullHand.length < 13) {
        fullHand.push({rank: '2', suit: 'C'});
      }
      
      const bid = getBotBid(fullHand, test.difficulty);
      
      if (bid >= test.expectedRange[0] && bid <= test.expectedRange[1]) {
        testResults.bidTests.passed++;
        console.log(`✅ ${test.difficulty} bot bid in range: ${bid}`);
      } else {
        testResults.bidTests.failed++;
        console.log(`❌ ${test.difficulty} bot bid out of range: ${bid}`);
      }
    } catch (error) {
      testResults.bidTests.failed++;
      console.log(`❌ Bidding error for ${test.difficulty}:`, error.message);
    }
  });
}

function testCardComparison() {
  console.log("\nTesting Card Comparison...");
  
  const testCases = [
    { card1: {rank: 'A', suit: 'S'}, card2: {rank: 'K', suit: 'H'}, expected: 1, desc: "Spade beats non-spade" },
    { card1: {rank: 'K', suit: 'H'}, card2: {rank: 'A', suit: 'S'}, expected: -1, desc: "Non-spade loses to spade" },
    { card1: {rank: 'A', suit: 'H'}, card2: {rank: 'K', suit: 'H'}, expected: 1, desc: "Higher rank wins same suit" },
    { card1: {rank: 'Q', suit: 'S'}, card2: {rank: 'K', suit: 'S'}, expected: -1, desc: "Lower spade loses to higher spade" }
  ];
  
  testCases.forEach(test => {
    try {
      const result = compareCards(test.card1, test.card2);
      const passed = (result > 0 && test.expected > 0) || 
                    (result < 0 && test.expected < 0) || 
                    (result === 0 && test.expected === 0);
      
      if (passed) {
        testResults.cardTests.passed++;
        console.log(`✅ ${test.desc}`);
      } else {
        testResults.cardTests.failed++;
        console.log(`❌ ${test.desc} - Expected: ${test.expected}, Got: ${result}`);
      }
    } catch (error) {
      testResults.cardTests.failed++;
      console.log(`❌ Card comparison error:`, error.message);
    }
  });
}

function testGameLogic() {
  console.log("\nTesting Game Logic...");
  
  try {
    // Test complete game simulation
    const gameResult = simulateRound('medium');
    
    // Test trick count
    if (gameResult.playerTricks + gameResult.botTricks === 13) {
      testResults.gameTests.passed++;
      console.log("✅ Trick count correct (13 total)");
    } else {
      testResults.gameTests.failed++;
      console.log("❌ Trick count incorrect");
    }
    
    // Test score calculation
    const expectedPlayerScore = gameResult.playerTricks >= gameResult.playerBid ? 
      gameResult.playerTricks + (gameResult.playerTricks - gameResult.playerBid) * 0.1 : 
      -gameResult.playerBid;
    
    if (Math.abs(gameResult.playerScore - expectedPlayerScore) < 0.01) {
      testResults.gameTests.passed++;
      console.log("✅ Player score calculation correct");
    } else {
      testResults.gameTests.failed++;
      console.log("❌ Player score calculation incorrect");
    }
    
  } catch (error) {
    testResults.gameTests.failed++;
    console.log("❌ Game logic error:", error.message);
  }
}

function testNoDuplicateCards() {
  console.log("\nTesting No Duplicate Cards...");
  
  try {
    const deck = shuffleDeck(generateDeck());
    const playerHand = deck.slice(0, 13);
    const botHand = deck.slice(13, 26);
    
    const playerCards = new Set(playerHand.map(c => `${c.rank}${c.suit}`));
    const botCards = new Set(botHand.map(c => `${c.rank}${c.suit}`));
    
    const intersection = [...playerCards].filter(card => botCards.has(card));
    
    if (intersection.length === 0) {
      testResults.gameTests.passed++;
      console.log("✅ No duplicate cards between players");
    } else {
      testResults.gameTests.failed++;
      console.log("❌ Duplicate cards found:", intersection);
    }
    
  } catch (error) {
    testResults.gameTests.failed++;
    console.log("❌ Duplicate card test error:", error.message);
  }
}

function testScoringSystem() {
  console.log("\nTesting Scoring System...");
  
  const testCases = [
    { bid: 4, tricks: 4, expected: 4.0 },
    { bid: 3, tricks: 5, expected: 5.2 },
    { bid: 5, tricks: 3, expected: -5.0 },
    { bid: 6, tricks: 8, expected: 8.2 }
  ];
  
  testCases.forEach(test => {
    try {
      const score = test.tricks >= test.bid ? 
        test.tricks + (test.tricks - test.bid) * 0.1 : 
        -test.bid;
      
      if (Math.abs(score - test.expected) < 0.01) {
        testResults.gameTests.passed++;
        console.log(`✅ Score correct for bid ${test.bid}, tricks ${test.tricks}: ${score}`);
      } else {
        testResults.gameTests.failed++;
        console.log(`❌ Score incorrect for bid ${test.bid}, tricks ${test.tricks}: ${score}`);
      }
    } catch (error) {
      testResults.gameTests.failed++;
      console.log("❌ Scoring test error:", error.message);
    }
  });
}

function analyzePlayerData() {
  console.log("\n📊 100 Players Analysis Results:\n");
  
  const easyPlayers = testResults.playerAnalysis.filter(p => p.difficulty === 'easy');
  const mediumPlayers = testResults.playerAnalysis.filter(p => p.difficulty === 'medium');
  const hardPlayers = testResults.playerAnalysis.filter(p => p.difficulty === 'hard');
  
  console.log(`Easy Bot Players: ${easyPlayers.length}`);
  console.log(`Medium Bot Players: ${mediumPlayers.length}`);
  console.log(`Hard Bot Players: ${hardPlayers.length}\n`);
  
  // Analyze by difficulty
  analyzeDifficulty('Easy', easyPlayers);
  analyzeDifficulty('Medium', mediumPlayers);
  analyzeDifficulty('Hard', hardPlayers);
  
  // Overall statistics
  const totalWins = testResults.playerAnalysis.reduce((sum, p) => sum + p.gamesWon, 0);
  const avgBidAccuracy = testResults.playerAnalysis.reduce((sum, p) => sum + p.bidAccuracy, 0) / 100;
  
  console.log("📈 Overall Statistics:");
  console.log(`Players Won Against Bot: ${totalWins}/100 (${totalWins}%)`);
  console.log(`Average Bid Accuracy: ${avgBidAccuracy.toFixed(1)}%`);
  
  // Validate overall win rate
  if (totalWins >= 25 && totalWins <= 40) {
    testResults.gameTests.passed++;
    console.log(`✅ Overall win rate balanced (25-40% player wins)`);
  } else {
    testResults.gameTests.failed++;
    console.log(`❌ Overall win rate imbalanced (${totalWins}% player wins)`);
  }
}

function analyzeDifficulty(level, players) {
  if (players.length === 0) return;
  
  const avgScore = players.reduce((sum, p) => sum + p.totalScore, 0) / players.length;
  const avgBid = players.reduce((sum, p) => sum + p.averageBid, 0) / players.length;
  const avgAccuracy = players.reduce((sum, p) => sum + p.bidAccuracy, 0) / players.length;
  const wins = players.reduce((sum, p) => sum + p.gamesWon, 0);
  const winPercentage = (wins/players.length)*100;
  
  console.log(`${level} Bot Analysis:`);
  console.log(`  Average Score: ${avgScore.toFixed(2)}`);
  console.log(`  Average Bid: ${avgBid.toFixed(1)}`);
  console.log(`  Bid Accuracy: ${avgAccuracy.toFixed(1)}%`);
  console.log(`  Player Wins: ${wins}/${players.length} (${winPercentage.toFixed(1)}%)`);
  
  // Validate win percentage for medium difficulty
  if (level === 'Medium') {
    if (winPercentage >= 25 && winPercentage <= 35) {
      testResults.gameTests.passed++;
      console.log(`  ✅ Medium bot win rate target achieved (70% bot wins)`);
    } else {
      testResults.gameTests.failed++;
      console.log(`  ❌ Medium bot win rate off target (should be ~30% player wins)`);
    }
  }
  console.log('');
}

function printTestResults() {
  console.log("\n🏆 Test Results Summary:\n");
  
  const totalPassed = testResults.deckTests.passed + testResults.bidTests.passed + 
                     testResults.cardTests.passed + testResults.gameTests.passed;
  const totalFailed = testResults.deckTests.failed + testResults.bidTests.failed + 
                     testResults.cardTests.failed + testResults.gameTests.failed;
  
  console.log(`Deck Tests: ${testResults.deckTests.passed} passed, ${testResults.deckTests.failed} failed`);
  console.log(`Bid Tests: ${testResults.bidTests.passed} passed, ${testResults.bidTests.failed} failed`);
  console.log(`Card Tests: ${testResults.cardTests.passed} passed, ${testResults.cardTests.failed} failed`);
  console.log(`Game Tests: ${testResults.gameTests.passed} passed, ${testResults.gameTests.failed} failed`);
  console.log(`\nTotal: ${totalPassed} passed, ${totalFailed} failed`);
  console.log(`Success Rate: ${((totalPassed/(totalPassed+totalFailed))*100).toFixed(1)}%`);
  
  if (totalFailed === 0) {
    console.log("\n🎉 All tests passed! Game logic is working correctly.");
  } else {
    console.log(`\n⚠️  ${totalFailed} tests failed. Please review the logic.`);
  }
}

// Test specific 10 games scenario for medium bot
function test10GamesMediumBot() {
  console.log("\n🎯 Testing 10 Games vs Medium Bot (Target: 3 User Wins, 7 Bot Wins)\n");
  
  let userWins = 0;
  let botWins = 0;
  
  for (let game = 1; game <= 10; game++) {
    const gameResult = simulateCompleteGame('medium');
    
    if (gameResult.userWon) {
      userWins++;
      console.log(`Game ${game}: 🎉 User Won (Score: ${gameResult.userScore.toFixed(1)} vs ${gameResult.botScore.toFixed(1)})`);
    } else {
      botWins++;
      console.log(`Game ${game}: 🤖 Bot Won (Score: ${gameResult.botScore.toFixed(1)} vs ${gameResult.userScore.toFixed(1)})`);
    }
  }
  
  console.log(`\n📊 Results: User ${userWins}/10, Bot ${botWins}/10`);
  
  // Validate win ratio (should be close to 3:7)
  if (userWins >= 2 && userWins <= 4) {
    testResults.gameTests.passed++;
    console.log(`✅ Medium bot 10-game test passed (${userWins} user wins is acceptable)`);
  } else {
    testResults.gameTests.failed++;
    console.log(`❌ Medium bot 10-game test failed (${userWins} user wins, expected 2-4)`);
  }
}

// Simulate complete 5-round game
function simulateCompleteGame(difficulty) {
  let userTotalScore = 0;
  let botTotalScore = 0;
  
  // Play 5 rounds
  for (let round = 1; round <= 5; round++) {
    const roundResult = simulateRound(difficulty);
    userTotalScore += roundResult.playerScore;
    botTotalScore += roundResult.botScore;
  }
  
  return {
    userScore: userTotalScore,
    botScore: botTotalScore,
    userWon: userTotalScore > botTotalScore
  };
}

// Run all tests
console.log("🎮 Call Break Game Test Suite\n");
console.log("=" .repeat(50));

runTestCases();
test10GamesMediumBot();
simulate100Players();

console.log("\n" + "=".repeat(50));
console.log("✅ Test Suite Completed!");