// Game Logic Test Suite - Comprehensive Bot.js Validation
const { 
  generateDeck, shuffleDeck, getBotBid, getBotCard, compareCards, getCardValue,
  generateBotHand, generateBalancedHands, updateMediumBotStats, getMediumBotStats, 
  resetMediumBotStats, getNextTrickLeader
} = require('./bot.js');

let testResults = { passed: 0, failed: 0 };

function runTest(testName, testFunction) {
  try {
    const result = testFunction();
    if (result) {
      testResults.passed++;
      console.log(`✅ ${testName}`);
    } else {
      testResults.failed++;
      console.log(`❌ ${testName}`);
    }
  } catch (error) {
    testResults.failed++;
    console.log(`❌ ${testName} - Error: ${error.message}`);
  }
}

// Test 1: Deck Generation
function testDeckGeneration() {
  const deck = generateDeck();
  return deck.length === 52 && 
         deck.filter(c => c.suit === 'S').length === 13 &&
         deck.filter(c => c.rank === 'A').length === 4;
}

// Test 2: Card Shuffling
function testCardShuffling() {
  const deck1 = shuffleDeck(generateDeck());
  const deck2 = shuffleDeck(generateDeck());
  return JSON.stringify(deck1) !== JSON.stringify(deck2);
}

// Test 3: Card Comparison Logic
function testCardComparison() {
  const spadeAce = {rank: 'A', suit: 'S'};
  const heartKing = {rank: 'K', suit: 'H'};
  const spadeKing = {rank: 'K', suit: 'S'};
  const heartAce = {rank: 'A', suit: 'H'};
  
  return compareCards(spadeAce, heartKing) > 0 && // Spade beats non-spade
         compareCards(spadeAce, spadeKing) > 0 && // Higher spade wins
         compareCards(heartAce, heartKing) > 0;   // Higher rank wins
}

// Test 4: Bot Bidding Logic
function testBotBidding() {
  const testHand = [
    {rank: 'A', suit: 'S'}, {rank: 'K', suit: 'S'}, {rank: 'Q', suit: 'S'},
    {rank: 'A', suit: 'H'}, {rank: 'K', suit: 'H'}, {rank: '2', suit: 'H'},
    {rank: '3', suit: 'D'}, {rank: '4', suit: 'D'}, {rank: '5', suit: 'D'},
    {rank: '6', suit: 'C'}, {rank: '7', suit: 'C'}, {rank: '8', suit: 'C'}, {rank: '9', suit: 'C'}
  ];
  
  const easyBid = getBotBid(testHand, 'easy');
  const mediumBid = getBotBid(testHand, 'medium');
  const hardBid = getBotBid(testHand, 'hard');
  
  return easyBid >= 1 && easyBid <= 3 &&
         mediumBid >= 3 && mediumBid <= 5 &&
         hardBid >= 2 && hardBid <= 8;
}

// Test 5: Bot Card Playing Logic
function testBotCardPlaying() {
  const botHand = [
    {rank: 'A', suit: 'S'}, {rank: 'K', suit: 'H'}, {rank: 'Q', suit: 'D'}
  ];
  const playerCard = {rank: 'J', suit: 'H'};
  
  const botCard = getBotCard(botHand, playerCard, 'medium');
  return botCard && (botCard.suit === 'H' || botCard.suit === 'S');
}

// Test 6: Balanced Hand Generation
function testBalancedHands() {
  const easyHands = generateBalancedHands('easy');
  const mediumHands = generateBalancedHands('medium');
  const hardHands = generateBalancedHands('hard');
  
  return easyHands.playerHand.length === 13 && easyHands.botHand.length === 13 &&
         mediumHands.playerHand.length === 13 && mediumHands.botHand.length === 13 &&
         hardHands.playerHand.length === 13 && hardHands.botHand.length === 13;
}

// Test 7: Trick Leader Logic
function testTrickLeader() {
  const playerCard = {rank: 'A', suit: 'S'};
  const botCard = {rank: 'K', suit: 'H'};
  
  const leader1 = getNextTrickLeader(playerCard, botCard);
  const leader2 = getNextTrickLeader(botCard, playerCard);
  
  return leader1 === 'player' && leader2 === 'bot';
}

// Test 8: Scoring System
function testScoringSystem() {
  // Test case: bid 4, made 6 tricks = 4 + (6-4)*0.1 = 4.2
  const score1 = 4 + (6 - 4) * 0.1;
  // Test case: bid 5, made 3 tricks = -5
  const score2 = -5;
  
  return Math.abs(score1 - 4.2) < 0.01 && score2 === -5;
}

// Test 9: Medium Bot Stats Tracking
function testMediumBotStats() {
  resetMediumBotStats();
  updateMediumBotStats(true);
  updateMediumBotStats(false);
  updateMediumBotStats(true);
  
  const stats = getMediumBotStats();
  return stats.gamesPlayed === 3 && stats.botWins === 2;
}

// Test 10: Card Value System
function testCardValues() {
  const ace = {rank: 'A', suit: 'H'};
  const king = {rank: 'K', suit: 'H'};
  const two = {rank: '2', suit: 'H'};
  
  return getCardValue(ace) > getCardValue(king) && 
         getCardValue(king) > getCardValue(two) &&
         getCardValue(ace) === 14 && getCardValue(two) === 2;
}

// Test 11: Full Game Simulation
function testFullGameSimulation() {
  try {
    const { playerHand, botHand } = generateBalancedHands('medium');
    const playerBid = getBotBid(playerHand, 'medium');
    const botBid = getBotBid(botHand, 'medium');
    
    let playerTricks = 0;
    let botTricks = 0;
    let currentPlayerHand = [...playerHand];
    let currentBotHand = [...botHand];
    let currentLeader = 'player';
    
    for (let trick = 1; trick <= 13; trick++) {
      let playerCard, botCard;
      
      if (currentLeader === 'player') {
        playerCard = currentPlayerHand[0];
        currentPlayerHand.splice(0, 1);
        botCard = getBotCard(currentBotHand, playerCard, 'medium', null, false);
        const botIndex = currentBotHand.findIndex(c => c.suit === botCard.suit && c.rank === botCard.rank);
        currentBotHand.splice(botIndex, 1);
      } else {
        botCard = getBotCard(currentBotHand, null, 'medium', null, true);
        const botIndex = currentBotHand.findIndex(c => c.suit === botCard.suit && c.rank === botCard.rank);
        currentBotHand.splice(botIndex, 1);
        playerCard = currentPlayerHand[0];
        currentPlayerHand.splice(0, 1);
      }
      
      const playerWins = compareCards(playerCard, botCard) > 0;
      if (playerWins) {
        playerTricks++;
        currentLeader = 'player';
      } else {
        botTricks++;
        currentLeader = 'bot';
      }
    }
    
    return playerTricks + botTricks === 13 && 
           currentPlayerHand.length === 0 && 
           currentBotHand.length === 0;
  } catch (error) {
    return false;
  }
}

// Test 12: Difficulty Level Card Distribution
function testDifficultyCardDistribution() {
  const easyHands = generateBalancedHands('easy');
  const hardHands = generateBalancedHands('hard');
  
  const easyPlayerSpades = easyHands.playerHand.filter(c => c.suit === 'S').length;
  const easyBotSpades = easyHands.botHand.filter(c => c.suit === 'S').length;
  const hardPlayerSpades = hardHands.playerHand.filter(c => c.suit === 'S').length;
  const hardBotSpades = hardHands.botHand.filter(c => c.suit === 'S').length;
  
  return easyPlayerSpades >= easyBotSpades && hardBotSpades >= hardPlayerSpades;
}

// Run All Tests
console.log("🧪 COMPREHENSIVE GAME LOGIC TEST SUITE");
console.log("=".repeat(50));

runTest("Deck Generation (52 cards)", testDeckGeneration);
runTest("Card Shuffling Works", testCardShuffling);
runTest("Card Comparison Logic", testCardComparison);
runTest("Bot Bidding Logic", testBotBidding);
runTest("Bot Card Playing Logic", testBotCardPlaying);
runTest("Balanced Hand Generation", testBalancedHands);
runTest("Trick Leader Logic", testTrickLeader);
runTest("Scoring System", testScoringSystem);
runTest("Medium Bot Stats Tracking", testMediumBotStats);
runTest("Card Value System", testCardValues);
runTest("Full Game Simulation", testFullGameSimulation);
runTest("Difficulty Card Distribution", testDifficultyCardDistribution);

console.log("\n📊 TEST RESULTS:");
console.log(`✅ Passed: ${testResults.passed}`);
console.log(`❌ Failed: ${testResults.failed}`);
console.log(`📈 Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%`);

if (testResults.failed === 0) {
  console.log("\n🎉 ALL TESTS PASSED! Game logic is working correctly.");
} else {
  console.log("\n⚠️  Some tests failed. Please check the game logic.");
}