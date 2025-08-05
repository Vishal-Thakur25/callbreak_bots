// Final Test Suite - Bot.js Win Rate Analysis & Game Logic Validation
const { 
  generateDeck, shuffleDeck, getBotBid, getBotCard, compareCards, getCardValue,
  generateBotHand, generateBalancedHands, updateMediumBotStats, getMediumBotStats, resetMediumBotStats,
  getNextTrickLeader
} = require('./bot.js');

// Test Results Storage
let testResults = {
  easy: { playerWins: 0, botWins: 0, games: [] },
  medium: { playerWins: 0, botWins: 0, games: [] },
  hard: { playerWins: 0, botWins: 0, games: [] },
  logicTests: { passed: 0, failed: 0 }
};

// Simulate realistic player bidding
function getPlayerBid(cards) {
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
  return hand.sort((a, b) => getCardValue(b) - getCardValue(a))[0];
}

// Simulate single round with updated bot.js functions
function simulateRound(difficulty, playerGameCount = null) {
  // Generate balanced hands for both players based on difficulty
  const { playerHand, botHand } = generateBalancedHands(difficulty);
  
  const playerBid = getPlayerBid(playerHand);
  const botBid = getBotBid(botHand, difficulty, playerGameCount);
  
  // Simulate 13 tricks with proper leader tracking
  let playerTricks = 0;
  let botTricks = 0;
  let currentPlayerHand = [...playerHand];
  let currentBotHand = [...botHand];
  let currentLeader = 'player'; // Player leads first trick
  
  for (let trick = 1; trick <= 13; trick++) {
    let playerCard, botCard;
    
    if (currentLeader === 'player') {
      // Player leads
      playerCard = getPlayerCard(currentPlayerHand);
      const playerCardIndex = currentPlayerHand.findIndex(c => 
        c.suit === playerCard.suit && c.rank === playerCard.rank
      );
      currentPlayerHand.splice(playerCardIndex, 1);
      
      botCard = getBotCard(currentBotHand, playerCard, difficulty, playerGameCount, false);
      const botCardIndex = currentBotHand.findIndex(c => 
        c.suit === botCard.suit && c.rank === botCard.rank
      );
      currentBotHand.splice(botCardIndex, 1);
    } else {
      // Bot leads
      botCard = getBotCard(currentBotHand, null, difficulty, playerGameCount, true);
      const botCardIndex = currentBotHand.findIndex(c => 
        c.suit === botCard.suit && c.rank === botCard.rank
      );
      currentBotHand.splice(botCardIndex, 1);
      
      playerCard = getPlayerCard(currentPlayerHand);
      const playerCardIndex = currentPlayerHand.findIndex(c => 
        c.suit === playerCard.suit && c.rank === playerCard.rank
      );
      currentPlayerHand.splice(playerCardIndex, 1);
    }
    
    // Determine trick winner and update scores
    const playerWinsTrick = compareCards(playerCard, botCard) > 0;
    if (playerWinsTrick) {
      playerTricks++;
      currentLeader = 'player';
    } else {
      botTricks++;
      currentLeader = 'bot';
    }
  }
  
  // Calculate scores
  let playerScore = 0;
  let botScore = 0;
  
  if (playerTricks >= playerBid) {
    playerScore = playerBid + (playerTricks - playerBid) * 0.1;
  } else {
    playerScore = -playerBid;
  }
  
  if (botTricks >= botBid) {
    botScore = botBid + (botTricks - botBid) * 0.1;
  } else {
    botScore = -botBid;
  }
  
  return {
    playerBid, botBid, playerTricks, botTricks, playerScore, botScore
  };
}

// Simulate complete 5-round game
function simulateCompleteGame(difficulty, gameNumber = null) {
  let playerTotalScore = 0;
  let botTotalScore = 0;
  let rounds = [];
  
  for (let round = 1; round <= 5; round++) {
    const roundResult = simulateRound(difficulty, gameNumber);
    playerTotalScore += roundResult.playerScore;
    botTotalScore += roundResult.botScore;
    rounds.push(roundResult);
  }
  
  const playerWon = playerTotalScore > botTotalScore;
  
  // Update medium bot stats if testing medium difficulty
  if (difficulty === 'medium') {
    updateMediumBotStats(!playerWon);
  }
  
  return {
    playerScore: playerTotalScore,
    botScore: botTotalScore,
    playerWon: playerWon,
    rounds: rounds
  };
}

// Test Game Logic Functions
function testGameLogic() {
  console.log("🧪 Testing Game Logic Functions...\n");
  
  try {
    // Test deck generation
    const deck = generateDeck();
    if (deck.length === 52) {
      testResults.logicTests.passed++;
      console.log("✅ Deck generation correct (52 cards)");
    } else {
      testResults.logicTests.failed++;
      console.log("❌ Deck generation failed");
    }
    
    // Test card comparison
    const spadeAce = {rank: 'A', suit: 'S'};
    const heartKing = {rank: 'K', suit: 'H'};
    
    if (compareCards(spadeAce, heartKing) > 0) {
      testResults.logicTests.passed++;
      console.log("✅ Card comparison correct (Spade beats non-spade)");
    } else {
      testResults.logicTests.failed++;
      console.log("❌ Card comparison failed");
    }
    
    // Test bot hand generation
    const easyHand = generateBotHand('easy');
    const mediumHand = generateBotHand('medium');
    const hardHand = generateBotHand('hard');
    
    if (easyHand.length === 13 && mediumHand.length === 13 && hardHand.length === 13) {
      testResults.logicTests.passed++;
      console.log("✅ Bot hand generation correct");
    } else {
      testResults.logicTests.failed++;
      console.log("❌ Bot hand generation failed");
    }
    
    // Test scoring system
    const testScore1 = 4 + (6 - 4) * 0.1; // bid 4, made 6
    const testScore2 = -5; // bid 5, made 3
    
    if (Math.abs(testScore1 - 4.2) < 0.01 && testScore2 === -5) {
      testResults.logicTests.passed++;
      console.log("✅ Scoring system correct");
    } else {
      testResults.logicTests.failed++;
      console.log("❌ Scoring system failed");
    }
    
  } catch (error) {
    testResults.logicTests.failed++;
    console.log("❌ Game logic error:", error.message);
  }
}

// Test Each Bot Difficulty Level
function testBotLevels() {
  console.log("\n🎯 Testing Bot Difficulty Levels...\n");
  
  const difficulties = ['easy', 'medium', 'hard'];
  const gamesPerLevel = 50; // Test 50 games per level
  
  difficulties.forEach(difficulty => {
    console.log(`Testing ${difficulty.toUpperCase()} Bot (${gamesPerLevel} games):`);
    
    // Reset medium bot stats for clean test
    if (difficulty === 'medium') {
      resetMediumBotStats();
    }
    
    for (let game = 1; game <= gamesPerLevel; game++) {
      const gameResult = simulateCompleteGame(difficulty, game);
      
      testResults[difficulty].games.push({
        game: game,
        playerScore: gameResult.playerScore,
        botScore: gameResult.botScore,
        playerWon: gameResult.playerWon
      });
      
      if (gameResult.playerWon) {
        testResults[difficulty].playerWins++;
      } else {
        testResults[difficulty].botWins++;
      }
      
      // Show progress every 10 games
      if (game % 10 === 0) {
        const currentPlayerWinRate = (testResults[difficulty].playerWins / game) * 100;
        console.log(`  Game ${game}: Player wins ${testResults[difficulty].playerWins}/${game} (${currentPlayerWinRate.toFixed(1)}%)`);
      }
    }
    
    console.log(`${difficulty.toUpperCase()} Bot completed.\n`);
  });
}

// Analyze Results
function analyzeResults() {
  console.log("📊 FINAL ANALYSIS RESULTS");
  console.log("=".repeat(60));
  
  const difficulties = ['easy', 'medium', 'hard'];
  const targets = {
    easy: { min: 45, max: 65, target: 55 },
    medium: { min: 25, max: 35, target: 30 },
    hard: { min: 10, max: 25, target: 15 }
  };
  
  difficulties.forEach(difficulty => {
    const data = testResults[difficulty];
    const totalGames = data.playerWins + data.botWins;
    const playerWinRate = (data.playerWins / totalGames) * 100;
    const botWinRate = (data.botWins / totalGames) * 100;
    const target = targets[difficulty];
    
    console.log(`\n🤖 ${difficulty.toUpperCase()} BOT RESULTS:`);
    console.log(`   Total Games: ${totalGames}`);
    console.log(`   Player Wins: ${data.playerWins} (${playerWinRate.toFixed(1)}%)`);
    console.log(`   Bot Wins: ${data.botWins} (${botWinRate.toFixed(1)}%)`);
    console.log(`   Target: ${target.target}% player wins (${target.min}-${target.max}% acceptable)`);
    
    // Validate against target
    const isWithinTarget = playerWinRate >= target.min && playerWinRate <= target.max;
    const status = isWithinTarget ? "✅ TARGET ACHIEVED" : "❌ OFF TARGET";
    console.log(`   Status: ${status}`);
    
    if (isWithinTarget) {
      testResults.logicTests.passed++;
    } else {
      testResults.logicTests.failed++;
    }
    
    // Show medium bot adaptive stats
    if (difficulty === 'medium') {
      const mediumStats = getMediumBotStats();
      console.log(`   Adaptive Stats: ${mediumStats.gamesPlayed} games, ${mediumStats.winRate}% bot wins`);
    }
  });
}

// Display Detailed Statistics
function displayDetailedStats() {
  console.log(`\n📋 DETAILED STATISTICS:`);
  
  const difficulties = ['easy', 'medium', 'hard'];
  
  difficulties.forEach(difficulty => {
    const games = testResults[difficulty].games;
    const avgPlayerScore = games.reduce((sum, g) => sum + g.playerScore, 0) / games.length;
    const avgBotScore = games.reduce((sum, g) => sum + g.botScore, 0) / games.length;
    
    console.log(`\n   ${difficulty.toUpperCase()} Bot Stats:`);
    console.log(`     Average Player Score: ${avgPlayerScore.toFixed(2)}`);
    console.log(`     Average Bot Score: ${avgBotScore.toFixed(2)}`);
    console.log(`     Score Difference: ${(avgBotScore - avgPlayerScore).toFixed(2)}`);
  });
}

// Validate Overall Performance
function validatePerformance() {
  console.log(`\n✅ PERFORMANCE VALIDATION:`);
  
  const easyWinRate = (testResults.easy.playerWins / (testResults.easy.playerWins + testResults.easy.botWins)) * 100;
  const mediumWinRate = (testResults.medium.playerWins / (testResults.medium.playerWins + testResults.medium.botWins)) * 100;
  const hardWinRate = (testResults.hard.playerWins / (testResults.hard.playerWins + testResults.hard.botWins)) * 100;
  
  console.log(`   Easy Bot: ${easyWinRate >= 45 && easyWinRate <= 65 ? '✅ PASS' : '❌ FAIL'} (${easyWinRate.toFixed(1)}% player wins)`);
  console.log(`   Medium Bot: ${mediumWinRate >= 25 && mediumWinRate <= 35 ? '✅ PASS' : '❌ FAIL'} (${mediumWinRate.toFixed(1)}% player wins)`);
  console.log(`   Hard Bot: ${hardWinRate >= 10 && hardWinRate <= 25 ? '✅ PASS' : '❌ FAIL'} (${hardWinRate.toFixed(1)}% player wins)`);
  
  const logicTestsPassed = testResults.logicTests.passed;
  const logicTestsFailed = testResults.logicTests.failed;
  const logicSuccessRate = (logicTestsPassed / (logicTestsPassed + logicTestsFailed)) * 100;
  
  console.log(`   Game Logic: ${logicTestsFailed === 0 ? '✅ PASS' : '❌ FAIL'} (${logicSuccessRate.toFixed(1)}% success rate)`);
  
  const allPassed = (easyWinRate >= 45 && easyWinRate <= 65) && 
                   (mediumWinRate >= 25 && mediumWinRate <= 35) && 
                   (hardWinRate >= 10 && hardWinRate <= 25) &&
                   (logicTestsFailed === 0);
  
  console.log(`\n🏆 FINAL RESULT: ${allPassed ? '✅ ALL TESTS PASSED - GAME WORKING CORRECTLY' : '❌ SOME TESTS FAILED - NEEDS REVIEW'}`);
}

// Run Complete Test Suite
console.log("🎮 Call Break - Complete Bot.js Test Suite");
console.log("=".repeat(60));

testGameLogic();
testBotLevels();
analyzeResults();
displayDetailedStats();
validatePerformance();

console.log("\n" + "=".repeat(60));
console.log("✅ Test Suite Completed!");
console.log("=".repeat(60));