// Test Suite for Call Break Game - Based on bot.js functions
const { 
  generateDeck, shuffleDeck, dealValidHand, getBotBid, 
  getEasyBotBid, getMediumBotBid, getHardBotBid, 
  generateBotHand, getCardValue, compareCards, getBotCard 
} = require('./bot.js');

// Test Results Storage
let testResults = {
  deckTests: { passed: 0, failed: 0 },
  bidTests: { passed: 0, failed: 0 },
  cardTests: { passed: 0, failed: 0 },
  gameTests: { passed: 0, failed: 0 }
};

// Test 1: Deck Generation Functions
function testDeckFunctions() {
  console.log("Testing Deck Functions...");
  
  try {
    // Test generateDeck()
    const deck = generateDeck();
    if (deck.length === 52) {
      testResults.deckTests.passed++;
      console.log("✅ generateDeck() creates 52 cards");
    } else {
      testResults.deckTests.failed++;
      console.log("❌ generateDeck() incorrect size");
    }
    
    // Test shuffleDeck()
    const originalDeck = [...deck];
    const shuffledDeck = shuffleDeck([...deck]);
    const isDifferent = shuffledDeck.some((card, i) => 
      card.suit !== originalDeck[i].suit || card.rank !== originalDeck[i].rank
    );
    
    if (isDifferent && shuffledDeck.length === 52) {
      testResults.deckTests.passed++;
      console.log("✅ shuffleDeck() works correctly");
    } else {
      testResults.deckTests.failed++;
      console.log("❌ shuffleDeck() failed");
    }
    
    // Test dealValidHand()
    const hand = dealValidHand(3, 2, 0);
    const spades = hand.filter(c => c.suit === 'S');
    const highSpades = spades.filter(c => ['J', 'Q', 'K', 'A'].includes(c.rank));
    
    if (hand.length === 13 && spades.length >= 3 && highSpades.length >= 2) {
      testResults.deckTests.passed++;
      console.log("✅ dealValidHand() meets requirements");
    } else {
      testResults.deckTests.failed++;
      console.log("❌ dealValidHand() failed requirements");
    }
    
  } catch (error) {
    testResults.deckTests.failed++;
    console.log("❌ Deck function error:", error.message);
  }
}

// Test 2: Bot Bidding Functions
function testBotBidding() {
  console.log("\nTesting Bot Bidding Functions...");
  
  const testHand = [
    {rank: 'A', suit: 'S'}, {rank: 'K', suit: 'S'}, {rank: 'Q', suit: 'H'},
    {rank: 'J', suit: 'D'}, {rank: '10', suit: 'C'}, {rank: '9', suit: 'S'},
    {rank: '8', suit: 'H'}, {rank: '7', suit: 'D'}, {rank: '6', suit: 'C'},
    {rank: '5', suit: 'S'}, {rank: '4', suit: 'H'}, {rank: '3', suit: 'D'},
    {rank: '2', suit: 'C'}
  ];
  
  try {
    // Test getEasyBotBid()
    const easyBid = getEasyBotBid(testHand);
    if (easyBid >= 1 && easyBid <= 3) {
      testResults.bidTests.passed++;
      console.log(`✅ getEasyBotBid() in range 1-3: ${easyBid}`);
    } else {
      testResults.bidTests.failed++;
      console.log(`❌ getEasyBotBid() out of range: ${easyBid}`);
    }
    
    // Test getMediumBotBid()
    const mediumBid = getMediumBotBid(testHand);
    if (mediumBid >= 3 && mediumBid <= 5) {
      testResults.bidTests.passed++;
      console.log(`✅ getMediumBotBid() in range 3-5: ${mediumBid}`);
    } else {
      testResults.bidTests.failed++;
      console.log(`❌ getMediumBotBid() out of range: ${mediumBid}`);
    }
    
    // Test getHardBotBid()
    const hardBid = getHardBotBid(testHand);
    if (hardBid >= 2 && hardBid <= 8) {
      testResults.bidTests.passed++;
      console.log(`✅ getHardBotBid() in range 2-8: ${hardBid}`);
    } else {
      testResults.bidTests.failed++;
      console.log(`❌ getHardBotBid() out of range: ${hardBid}`);
    }
    
    // Test getBotBid() with different difficulties
    const easyBidMain = getBotBid(testHand, 'easy');
    const mediumBidMain = getBotBid(testHand, 'medium');
    const hardBidMain = getBotBid(testHand, 'hard');
    
    if (easyBidMain >= 1 && easyBidMain <= 3 && 
        mediumBidMain >= 3 && mediumBidMain <= 5 &&
        hardBidMain >= 2 && hardBidMain <= 8) {
      testResults.bidTests.passed++;
      console.log("✅ getBotBid() works for all difficulties");
    } else {
      testResults.bidTests.failed++;
      console.log("❌ getBotBid() failed for some difficulties");
    }
    
  } catch (error) {
    testResults.bidTests.failed++;
    console.log("❌ Bot bidding error:", error.message);
  }
}

// Test 3: Card Comparison Functions
function testCardFunctions() {
  console.log("\nTesting Card Functions...");
  
  try {
    // Test getCardValue()
    const aceValue = getCardValue({rank: 'A', suit: 'S'});
    const kingValue = getCardValue({rank: 'K', suit: 'H'});
    const twoValue = getCardValue({rank: '2', suit: 'D'});
    
    if (aceValue === 14 && kingValue === 13 && twoValue === 2) {
      testResults.cardTests.passed++;
      console.log("✅ getCardValue() returns correct values");
    } else {
      testResults.cardTests.failed++;
      console.log("❌ getCardValue() incorrect values");
    }
    
    // Test compareCards()
    const testCases = [
      { card1: {rank: 'A', suit: 'S'}, card2: {rank: 'K', suit: 'H'}, expected: 1, desc: "Spade beats non-spade" },
      { card1: {rank: 'K', suit: 'H'}, card2: {rank: 'A', suit: 'S'}, expected: -1, desc: "Non-spade loses to spade" },
      { card1: {rank: 'A', suit: 'H'}, card2: {rank: 'K', suit: 'H'}, expected: 1, desc: "Higher rank wins same suit" },
      { card1: {rank: 'Q', suit: 'S'}, card2: {rank: 'K', suit: 'S'}, expected: -1, desc: "Lower spade loses" }
    ];
    
    testCases.forEach(test => {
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
    });
    
  } catch (error) {
    testResults.cardTests.failed++;
    console.log("❌ Card function error:", error.message);
  }
}

// Test 4: Bot Hand Generation
function testBotHandGeneration() {
  console.log("\nTesting Bot Hand Generation...");
  
  try {
    // Test generateBotHand() for each difficulty
    const easyHand = generateBotHand('easy');
    const mediumHand = generateBotHand('medium');
    const hardHand = generateBotHand('hard');
    
    // Validate easy hand
    const easySpades = easyHand.filter(c => c.suit === 'S');
    const easyHighCards = easyHand.filter(c => ['J', 'Q', 'K', 'A'].includes(c.rank));
    
    if (easyHand.length === 13 && easyHighCards.length <= 3) {
      testResults.gameTests.passed++;
      console.log("✅ Easy bot hand generation correct");
    } else {
      testResults.gameTests.failed++;
      console.log("❌ Easy bot hand generation failed");
    }
    
    // Validate medium hand
    const mediumSpades = mediumHand.filter(c => c.suit === 'S');
    const mediumHighCards = mediumHand.filter(c => ['J', 'Q', 'K', 'A'].includes(c.rank));
    
    if (mediumHand.length === 13 && mediumSpades.length >= 4 && 
        mediumHighCards.length >= 4 && mediumHighCards.length <= 6) {
      testResults.gameTests.passed++;
      console.log("✅ Medium bot hand generation correct");
    } else {
      testResults.gameTests.failed++;
      console.log("❌ Medium bot hand generation failed");
    }
    
    // Validate hard hand
    const hardSpades = hardHand.filter(c => c.suit === 'S');
    const hardHighSpades = hardSpades.filter(c => ['J', 'Q', 'K', 'A'].includes(c.rank));
    
    if (hardHand.length === 13 && hardSpades.length >= 3 && hardHighSpades.length >= 1) {
      testResults.gameTests.passed++;
      console.log("✅ Hard bot hand generation correct");
    } else {
      testResults.gameTests.failed++;
      console.log("❌ Hard bot hand generation failed");
    }
    
  } catch (error) {
    testResults.gameTests.failed++;
    console.log("❌ Bot hand generation error:", error.message);
  }
}

// Test 5: Bot Card Playing Strategy
function testBotCardPlaying() {
  console.log("\nTesting Bot Card Playing...");
  
  try {
    const botHand = [
      {rank: 'A', suit: 'S'}, {rank: 'K', suit: 'S'}, {rank: 'Q', suit: 'H'},
      {rank: 'J', suit: 'D'}, {rank: '10', suit: 'C'}, {rank: '9', suit: 'S'},
      {rank: '8', suit: 'H'}, {rank: '7', suit: 'D'}, {rank: '6', suit: 'C'}
    ];
    
    const playerCard = {rank: 'Q', suit: 'H'};
    
    // Test easy bot card playing
    const easyCard = getBotCard(botHand, playerCard, 'easy');
    if (easyCard && botHand.some(c => c.rank === easyCard.rank && c.suit === easyCard.suit)) {
      testResults.gameTests.passed++;
      console.log("✅ Easy bot plays valid card");
    } else {
      testResults.gameTests.failed++;
      console.log("❌ Easy bot plays invalid card");
    }
    
    // Test medium bot card playing
    const mediumCard = getBotCard(botHand, playerCard, 'medium');
    if (mediumCard && botHand.some(c => c.rank === mediumCard.rank && c.suit === mediumCard.suit)) {
      testResults.gameTests.passed++;
      console.log("✅ Medium bot plays valid card");
    } else {
      testResults.gameTests.failed++;
      console.log("❌ Medium bot plays invalid card");
    }
    
    // Test hard bot card playing
    const hardCard = getBotCard(botHand, playerCard, 'hard');
    if (hardCard && botHand.some(c => c.rank === hardCard.rank && c.suit === hardCard.suit)) {
      testResults.gameTests.passed++;
      console.log("✅ Hard bot plays valid card");
    } else {
      testResults.gameTests.failed++;
      console.log("❌ Hard bot plays invalid card");
    }
    
  } catch (error) {
    testResults.gameTests.failed++;
    console.log("❌ Bot card playing error:", error.message);
  }
}

// Test 6: Medium Bot Win Rate (30% player wins)
function testMediumBotWinRate() {
  console.log("\nTesting Medium Bot Win Rate (Target: 30% Player Wins)...");
  
  let playerWins = 0;
  let totalGames = 50; // Test with 50 games for faster execution
  
  try {
    for (let game = 1; game <= totalGames; game++) {
      // Simulate a complete game
      let playerScore = 0;
      let botScore = 0;
      
      // Play 5 rounds
      for (let round = 1; round <= 5; round++) {
        const deck = shuffleDeck(generateDeck());
        const playerHand = deck.slice(0, 13);
        const botHand = deck.slice(13, 26);
        
        // Simple player bidding
        const playerBid = Math.min(8, Math.max(1, 
          playerHand.filter(c => ['A', 'K', 'Q'].includes(c.rank)).length + 
          Math.floor(playerHand.filter(c => c.suit === 'S').length / 2)
        ));
        
        const botBid = getBotBid(botHand, 'medium');
        
        // Simulate tricks (simplified)
        let playerTricks = Math.floor(Math.random() * 7) + 3; // 3-9 tricks
        let botTricks = 13 - playerTricks;
        
        // Calculate scores
        if (playerTricks >= playerBid) {
          playerScore += playerTricks + (playerTricks - playerBid) * 0.1;
        } else {
          playerScore -= playerBid;
        }
        
        if (botTricks >= botBid) {
          botScore += botTricks + (botTricks - botBid) * 0.1;
        } else {
          botScore -= botBid;
        }
      }
      
      if (playerScore > botScore) {
        playerWins++;
      }
    }
    
    const winPercentage = (playerWins / totalGames) * 100;
    console.log(`Player won ${playerWins}/${totalGames} games (${winPercentage.toFixed(1)}%)`);
    
    // Validate win rate (should be around 30%)
    if (winPercentage >= 20 && winPercentage <= 40) {
      testResults.gameTests.passed++;
      console.log("✅ Medium bot win rate acceptable (20-40% player wins)");
    } else {
      testResults.gameTests.failed++;
      console.log("❌ Medium bot win rate off target");
    }
    
  } catch (error) {
    testResults.gameTests.failed++;
    console.log("❌ Win rate test error:", error.message);
  }
}

// Print Test Results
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
    console.log("\n🎉 All tests passed! Bot.js functions working correctly.");
  } else {
    console.log(`\n⚠️  ${totalFailed} tests failed. Please review the bot.js logic.`);
  }
}

// Run All Tests
console.log("🎮 Call Break Bot.js Test Suite\n");
console.log("=".repeat(50));

testDeckFunctions();
testBotBidding();
testCardFunctions();
testBotHandGeneration();
testBotCardPlaying();
testMediumBotWinRate();

console.log("\n" + "=".repeat(50));
printTestResults();
console.log("✅ Test Suite Completed!");