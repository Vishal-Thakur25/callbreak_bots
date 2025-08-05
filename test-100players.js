// 100 Players Test Suite - Win Rate Analysis for Each Bot Level
const { 
  generateDeck, shuffleDeck, getBotBid, getBotCard, compareCards, getCardValue
} = require('./bot.js');

// Test Results Storage
let results = {
  easy: { playerWins: 0, botWins: 0, totalGames: 0 },
  medium: { playerWins: 0, botWins: 0, totalGames: 0 },
  hard: { playerWins: 0, botWins: 0, totalGames: 0 },
  playerStats: []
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

// Simulate single round
function simulateRound(difficulty) {
  const deck = shuffleDeck(generateDeck());
  const playerHand = deck.slice(0, 13);
  const botHand = deck.slice(13, 26);
  
  const playerBid = getPlayerBid(playerHand);
  const botBid = getBotBid(botHand, difficulty);
  
  // Simulate 13 tricks
  let playerTricks = 0;
  let botTricks = 0;
  let currentPlayerHand = [...playerHand];
  let currentBotHand = [...botHand];
  
  for (let trick = 1; trick <= 13; trick++) {
    const playerCard = getPlayerCard(currentPlayerHand);
    const playerCardIndex = currentPlayerHand.findIndex(c => 
      c.suit === playerCard.suit && c.rank === playerCard.rank
    );
    currentPlayerHand.splice(playerCardIndex, 1);
    
    const botCard = getBotCard(currentBotHand, playerCard, difficulty);
    const botCardIndex = currentBotHand.findIndex(c => 
      c.suit === botCard.suit && c.rank === botCard.rank
    );
    currentBotHand.splice(botCardIndex, 1);
    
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

// Simulate complete 5-round game
function simulateCompleteGame(difficulty) {
  let playerTotalScore = 0;
  let botTotalScore = 0;
  let rounds = [];
  
  for (let round = 1; round <= 5; round++) {
    const roundResult = simulateRound(difficulty);
    playerTotalScore += roundResult.playerScore;
    botTotalScore += roundResult.botScore;
    rounds.push(roundResult);
  }
  
  return {
    playerScore: playerTotalScore,
    botScore: botTotalScore,
    playerWon: playerTotalScore > botTotalScore,
    rounds: rounds
  };
}

// Simulate 100 players against each bot difficulty
function simulate100PlayersAllLevels() {
  console.log("🎮 Simulating 100 Players vs All Bot Levels\n");
  console.log("=".repeat(60));
  
  const difficulties = ['easy', 'medium', 'hard'];
  const playersPerDifficulty = Math.floor(100 / 3); // 33 players per difficulty
  let remainingPlayers = 100 - (playersPerDifficulty * 3); // Handle remainder
  
  let playerId = 1;
  
  // Test each difficulty level
  for (let diffIndex = 0; diffIndex < difficulties.length; diffIndex++) {
    const difficulty = difficulties[diffIndex];
    let playersForThisDifficulty = playersPerDifficulty;
    
    // Add remaining players to the last difficulty
    if (diffIndex === difficulties.length - 1) {
      playersForThisDifficulty += remainingPlayers;
    }
    
    console.log(`\n🤖 Testing ${playersForThisDifficulty} players vs ${difficulty.toUpperCase()} bot...\n`);
    
    for (let i = 0; i < playersForThisDifficulty; i++) {
      const gameResult = simulateCompleteGame(difficulty);
      
      // Update results
      results[difficulty].totalGames++;
      if (gameResult.playerWon) {
        results[difficulty].playerWins++;
        console.log(`Player ${playerId}: 🎉 WON (${gameResult.playerScore.toFixed(1)} vs ${gameResult.botScore.toFixed(1)})`);
      } else {
        results[difficulty].botWins++;
        console.log(`Player ${playerId}: 🤖 LOST (${gameResult.playerScore.toFixed(1)} vs ${gameResult.botScore.toFixed(1)})`);
      }
      
      // Store player stats
      results.playerStats.push({
        playerId: playerId,
        difficulty: difficulty,
        playerScore: gameResult.playerScore,
        botScore: gameResult.botScore,
        won: gameResult.playerWon,
        rounds: gameResult.rounds
      });
      
      playerId++;
    }
  }
}

// Analyze and display results
function analyzeResults() {
  console.log("\n" + "=".repeat(60));
  console.log("📊 100 PLAYERS ANALYSIS RESULTS");
  console.log("=".repeat(60));
  
  const difficulties = ['easy', 'medium', 'hard'];
  
  difficulties.forEach(difficulty => {
    const data = results[difficulty];
    const playerWinRate = (data.playerWins / data.totalGames) * 100;
    const botWinRate = (data.botWins / data.totalGames) * 100;
    
    console.log(`\n🎯 ${difficulty.toUpperCase()} BOT RESULTS:`);
    console.log(`   Total Games: ${data.totalGames}`);
    console.log(`   Player Wins: ${data.playerWins} (${playerWinRate.toFixed(1)}%)`);
    console.log(`   Bot Wins: ${data.botWins} (${botWinRate.toFixed(1)}%)`);
    
    // Validate against targets
    let status = "";
    if (difficulty === 'easy') {
      status = playerWinRate >= 45 && playerWinRate <= 65 ? "✅ TARGET MET" : "❌ OFF TARGET";
    } else if (difficulty === 'medium') {
      status = playerWinRate >= 25 && playerWinRate <= 35 ? "✅ TARGET MET" : "❌ OFF TARGET";
    } else if (difficulty === 'hard') {
      status = playerWinRate >= 10 && playerWinRate <= 25 ? "✅ TARGET MET" : "❌ OFF TARGET";
    }
    console.log(`   Status: ${status}`);
  });
  
  // Overall summary
  const totalPlayerWins = results.easy.playerWins + results.medium.playerWins + results.hard.playerWins;
  const totalBotWins = results.easy.botWins + results.medium.botWins + results.hard.botWins;
  const overallPlayerWinRate = (totalPlayerWins / 100) * 100;
  
  console.log(`\n📈 OVERALL SUMMARY:`);
  console.log(`   Total Players: 100`);
  console.log(`   Total Player Wins: ${totalPlayerWins} (${overallPlayerWinRate.toFixed(1)}%)`);
  console.log(`   Total Bot Wins: ${totalBotWins} (${(100 - overallPlayerWinRate).toFixed(1)}%)`);
  
  // Expected vs Actual comparison
  console.log(`\n🎯 TARGET vs ACTUAL COMPARISON:`);
  console.log(`   Easy Bot - Target: ~55% player wins, Actual: ${((results.easy.playerWins/results.easy.totalGames)*100).toFixed(1)}%`);
  console.log(`   Medium Bot - Target: ~30% player wins, Actual: ${((results.medium.playerWins/results.medium.totalGames)*100).toFixed(1)}%`);
  console.log(`   Hard Bot - Target: ~15% player wins, Actual: ${((results.hard.playerWins/results.hard.totalGames)*100).toFixed(1)}%`);
}

// Display detailed statistics
function displayDetailedStats() {
  console.log(`\n📋 DETAILED STATISTICS:`);
  
  const difficulties = ['easy', 'medium', 'hard'];
  
  difficulties.forEach(difficulty => {
    const players = results.playerStats.filter(p => p.difficulty === difficulty);
    const avgPlayerScore = players.reduce((sum, p) => sum + p.playerScore, 0) / players.length;
    const avgBotScore = players.reduce((sum, p) => sum + p.botScore, 0) / players.length;
    
    // Calculate average bids
    const allRounds = players.flatMap(p => p.rounds);
    const avgPlayerBid = allRounds.reduce((sum, r) => sum + r.playerBid, 0) / allRounds.length;
    const avgBotBid = allRounds.reduce((sum, r) => sum + r.botBid, 0) / allRounds.length;
    
    console.log(`\n   ${difficulty.toUpperCase()} Bot Detailed Stats:`);
    console.log(`     Average Player Score: ${avgPlayerScore.toFixed(2)}`);
    console.log(`     Average Bot Score: ${avgBotScore.toFixed(2)}`);
    console.log(`     Average Player Bid: ${avgPlayerBid.toFixed(1)}`);
    console.log(`     Average Bot Bid: ${avgBotBid.toFixed(1)}`);
  });
}

// Validate bot performance
function validateBotPerformance() {
  console.log(`\n✅ BOT PERFORMANCE VALIDATION:`);
  
  const easyWinRate = (results.easy.playerWins / results.easy.totalGames) * 100;
  const mediumWinRate = (results.medium.playerWins / results.medium.totalGames) * 100;
  const hardWinRate = (results.hard.playerWins / results.hard.totalGames) * 100;
  
  console.log(`   Easy Bot: ${easyWinRate >= 45 && easyWinRate <= 65 ? '✅ PASS' : '❌ FAIL'} (${easyWinRate.toFixed(1)}% player wins)`);
  console.log(`   Medium Bot: ${mediumWinRate >= 25 && mediumWinRate <= 35 ? '✅ PASS' : '❌ FAIL'} (${mediumWinRate.toFixed(1)}% player wins)`);
  console.log(`   Hard Bot: ${hardWinRate >= 10 && hardWinRate <= 25 ? '✅ PASS' : '❌ FAIL'} (${hardWinRate.toFixed(1)}% player wins)`);
  
  const allPassed = (easyWinRate >= 45 && easyWinRate <= 65) && 
                   (mediumWinRate >= 25 && mediumWinRate <= 35) && 
                   (hardWinRate >= 10 && hardWinRate <= 25);
  
  console.log(`\n🏆 FINAL RESULT: ${allPassed ? '✅ ALL BOTS PERFORMING AS EXPECTED' : '❌ SOME BOTS NEED ADJUSTMENT'}`);
}

// Run the complete test suite
console.log("🎮 Call Break - 100 Players vs All Bot Levels Test\n");

simulate100PlayersAllLevels();
analyzeResults();
displayDetailedStats();
validateBotPerformance();

console.log("\n" + "=".repeat(60));
console.log("✅ 100 Players Test Completed!");
console.log("=".repeat(60));