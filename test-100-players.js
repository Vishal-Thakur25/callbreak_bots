// 100 Real Players vs Bot Statistics
const { 
  generateDeck, shuffleDeck, getBotBid, getBotCard, compareCards, getCardValue,
  generateBotHand, generateBalancedHands, updateMediumBotStats, getMediumBotStats, resetMediumBotStats,
  getNextTrickLeader
} = require('./bot.js');

// Player Statistics Storage
let playerStats = {
  easy: { players: [], totalWins: 0, totalGames: 0 },
  medium: { players: [], totalWins: 0, totalGames: 0 },
  hard: { players: [], totalWins: 0, totalGames: 0 }
};

// Simulate realistic player with varying skill levels
function getPlayerBid(cards, playerSkill = 0.5) {
  let safeTricks = 0;
  let spadeCount = 0;
  
  for (let card of cards) {
    if (card.suit === 'S') spadeCount++;
    if (card.rank === 'A') safeTricks += 0.9 * playerSkill;
    else if (card.rank === 'K') safeTricks += 0.6 * playerSkill;
    else if (card.rank === 'Q') safeTricks += 0.4 * playerSkill;
    else if (card.rank === 'J') safeTricks += 0.2 * playerSkill;
  }
  
  if (spadeCount >= 4) safeTricks += 0.5 * playerSkill;
  return Math.max(1, Math.min(8, Math.floor(safeTricks + Math.random() * 2)));
}

// Player card strategy with skill variation
function getPlayerCard(hand, playerSkill = 0.5) {
  if (Math.random() < playerSkill) {
    return hand.sort((a, b) => getCardValue(b) - getCardValue(a))[0];
  } else {
    return hand[Math.floor(Math.random() * hand.length)];
  }
}

// Simulate single game between player and bot
function simulatePlayerVsBot(difficulty, playerSkill, playerId) {
  let playerTotalScore = 0;
  let botTotalScore = 0;
  
  for (let round = 1; round <= 5; round++) {
    const { playerHand, botHand } = generateBalancedHands(difficulty);
    
    const playerBid = getPlayerBid(playerHand, playerSkill);
    const botBid = getBotBid(botHand, difficulty, playerId);
    
    let playerTricks = 0;
    let botTricks = 0;
    let currentPlayerHand = [...playerHand];
    let currentBotHand = [...botHand];
    let currentLeader = 'player';
    
    for (let trick = 1; trick <= 13; trick++) {
      let playerCard, botCard;
      
      if (currentLeader === 'player') {
        playerCard = getPlayerCard(currentPlayerHand, playerSkill);
        const playerCardIndex = currentPlayerHand.findIndex(c => 
          c.suit === playerCard.suit && c.rank === playerCard.rank
        );
        currentPlayerHand.splice(playerCardIndex, 1);
        
        botCard = getBotCard(currentBotHand, playerCard, difficulty, playerId, false);
        const botCardIndex = currentBotHand.findIndex(c => 
          c.suit === botCard.suit && c.rank === botCard.rank
        );
        currentBotHand.splice(botCardIndex, 1);
      } else {
        botCard = getBotCard(currentBotHand, null, difficulty, playerId, true);
        const botCardIndex = currentBotHand.findIndex(c => 
          c.suit === botCard.suit && c.rank === botCard.rank
        );
        currentBotHand.splice(botCardIndex, 1);
        
        playerCard = getPlayerCard(currentPlayerHand, playerSkill);
        const playerCardIndex = currentPlayerHand.findIndex(c => 
          c.suit === playerCard.suit && c.rank === playerCard.rank
        );
        currentPlayerHand.splice(playerCardIndex, 1);
      }
      
      const playerWinsTrick = compareCards(playerCard, botCard) > 0;
      if (playerWinsTrick) {
        playerTricks++;
        currentLeader = 'player';
      } else {
        botTricks++;
        currentLeader = 'bot';
      }
    }
    
    // Calculate round scores
    let playerRoundScore = 0;
    let botRoundScore = 0;
    
    if (playerTricks >= playerBid) {
      playerRoundScore = playerBid + (playerTricks - playerBid) * 0.1;
    } else {
      playerRoundScore = -playerBid;
    }
    
    if (botTricks >= botBid) {
      botRoundScore = botBid + (botTricks - botBid) * 0.1;
    } else {
      botRoundScore = -botBid;
    }
    
    playerTotalScore += playerRoundScore;
    botTotalScore += botRoundScore;
  }
  
  return {
    playerWon: playerTotalScore > botTotalScore,
    playerScore: playerTotalScore,
    botScore: botTotalScore
  };
}

// Simulate 100 players vs each bot difficulty
function simulate100Players() {
  console.log("🎮 SIMULATING 100 REAL PLAYERS VS BOTS");
  console.log("=".repeat(50));
  
  const difficulties = ['easy', 'medium', 'hard'];
  
  difficulties.forEach(difficulty => {
    console.log(`\n🤖 ${difficulty.toUpperCase()} BOT vs 100 Players:`);
    
    // Reset stats for this difficulty
    playerStats[difficulty] = { players: [], totalWins: 0, totalGames: 0 };
    
    if (difficulty === 'medium') {
      resetMediumBotStats();
    }
    
    for (let playerId = 1; playerId <= 100; playerId++) {
      // Random player skill level (0.3 to 0.8)
      const playerSkill = 0.3 + Math.random() * 0.5;
      
      // Each player plays 10 games
      let playerWins = 0;
      let playerTotalScore = 0;
      let botTotalScore = 0;
      
      for (let game = 1; game <= 10; game++) {
        const gameResult = simulatePlayerVsBot(difficulty, playerSkill, playerId);
        
        if (gameResult.playerWon) {
          playerWins++;
          playerStats[difficulty].totalWins++;
        }
        
        playerTotalScore += gameResult.playerScore;
        botTotalScore += gameResult.botScore;
        playerStats[difficulty].totalGames++;
      }
      
      // Store player stats
      playerStats[difficulty].players.push({
        id: playerId,
        skill: playerSkill,
        wins: playerWins,
        games: 10,
        winRate: (playerWins / 10) * 100,
        avgScore: playerTotalScore / 10,
        avgBotScore: botTotalScore / 10
      });
      
      // Show progress every 20 players
      if (playerId % 20 === 0) {
        const currentWinRate = (playerStats[difficulty].totalWins / playerStats[difficulty].totalGames) * 100;
        console.log(`  Player ${playerId}: Overall win rate ${currentWinRate.toFixed(1)}%`);
      }
    }
  });
}

// Analyze and display results
function analyzePlayerStats() {
  console.log("\n📊 100 PLAYERS STATISTICS ANALYSIS");
  console.log("=".repeat(60));
  
  const difficulties = ['easy', 'medium', 'hard'];
  
  difficulties.forEach(difficulty => {
    const stats = playerStats[difficulty];
    const overallWinRate = (stats.totalWins / stats.totalGames) * 100;
    
    console.log(`\n🎯 ${difficulty.toUpperCase()} BOT RESULTS:`);
    console.log(`   Total Games: ${stats.totalGames}`);
    console.log(`   Player Wins: ${stats.totalWins} (${overallWinRate.toFixed(1)}%)`);
    console.log(`   Bot Wins: ${stats.totalGames - stats.totalWins} (${(100 - overallWinRate).toFixed(1)}%)`);
    
    // Top 10 performing players
    const topPlayers = stats.players
      .sort((a, b) => b.winRate - a.winRate)
      .slice(0, 10);
    
    console.log(`\n   🏆 TOP 10 PLAYERS:`);
    topPlayers.forEach((player, index) => {
      console.log(`   ${index + 1}. Player ${player.id}: ${player.wins}/10 wins (${player.winRate}%) - Skill: ${player.skill.toFixed(2)}`);
    });
    
    // Bottom 10 performing players
    const bottomPlayers = stats.players
      .sort((a, b) => a.winRate - b.winRate)
      .slice(0, 10);
    
    console.log(`\n   📉 BOTTOM 10 PLAYERS:`);
    bottomPlayers.forEach((player, index) => {
      console.log(`   ${index + 1}. Player ${player.id}: ${player.wins}/10 wins (${player.winRate}%) - Skill: ${player.skill.toFixed(2)}`);
    });
    
    // Skill level analysis
    const highSkillPlayers = stats.players.filter(p => p.skill >= 0.6);
    const mediumSkillPlayers = stats.players.filter(p => p.skill >= 0.4 && p.skill < 0.6);
    const lowSkillPlayers = stats.players.filter(p => p.skill < 0.4);
    
    const highSkillWinRate = highSkillPlayers.reduce((sum, p) => sum + p.winRate, 0) / highSkillPlayers.length;
    const mediumSkillWinRate = mediumSkillPlayers.reduce((sum, p) => sum + p.winRate, 0) / mediumSkillPlayers.length;
    const lowSkillWinRate = lowSkillPlayers.reduce((sum, p) => sum + p.winRate, 0) / lowSkillPlayers.length;
    
    console.log(`\n   📈 SKILL LEVEL ANALYSIS:`);
    console.log(`   High Skill (0.6+): ${highSkillPlayers.length} players, ${highSkillWinRate.toFixed(1)}% avg win rate`);
    console.log(`   Medium Skill (0.4-0.6): ${mediumSkillPlayers.length} players, ${mediumSkillWinRate.toFixed(1)}% avg win rate`);
    console.log(`   Low Skill (<0.4): ${lowSkillPlayers.length} players, ${lowSkillWinRate.toFixed(1)}% avg win rate`);
  });
}

// Display leaderboard across all difficulties
function displayLeaderboard() {
  console.log("\n🏆 OVERALL LEADERBOARD (All Difficulties Combined)");
  console.log("=".repeat(60));
  
  let allPlayers = [];
  
  ['easy', 'medium', 'hard'].forEach(difficulty => {
    playerStats[difficulty].players.forEach(player => {
      allPlayers.push({
        ...player,
        difficulty: difficulty,
        totalScore: player.avgScore * 10
      });
    });
  });
  
  // Sort by win rate, then by total score
  allPlayers.sort((a, b) => {
    if (b.winRate !== a.winRate) return b.winRate - a.winRate;
    return b.totalScore - a.totalScore;
  });
  
  console.log("\n🥇 TOP 20 PLAYERS ACROSS ALL DIFFICULTIES:");
  allPlayers.slice(0, 20).forEach((player, index) => {
    console.log(`${index + 1}. Player ${player.id} (${player.difficulty}): ${player.wins}/10 wins (${player.winRate}%) - Score: ${player.totalScore.toFixed(1)}`);
  });
  
  console.log("\n📊 DIFFICULTY COMPARISON:");
  const easyAvg = playerStats.easy.players.reduce((sum, p) => sum + p.winRate, 0) / 100;
  const mediumAvg = playerStats.medium.players.reduce((sum, p) => sum + p.winRate, 0) / 100;
  const hardAvg = playerStats.hard.players.reduce((sum, p) => sum + p.winRate, 0) / 100;
  
  console.log(`Easy Bot: ${easyAvg.toFixed(1)}% average player win rate`);
  console.log(`Medium Bot: ${mediumAvg.toFixed(1)}% average player win rate`);
  console.log(`Hard Bot: ${hardAvg.toFixed(1)}% average player win rate`);
}

// Run the simulation
console.log("Starting 100 players simulation...");
simulate100Players();
analyzePlayerStats();
displayLeaderboard();

console.log("\n✅ Simulation completed!");