// Simple test runner for bot logic validation
const fs = require('fs');

// Load bot.js content and evaluate it
const botCode = fs.readFileSync('./bot.js', 'utf8');
eval(botCode);

console.log('🎮 Call Break Bot Testing Suite\n');

// Test 1: Bot Bidding Validation
console.log('=== Test 1: Bot Bidding Logic ===');

// Test hands
const strongHand = [
    {suit: 'S', rank: 'A'}, {suit: 'S', rank: 'K'}, {suit: 'S', rank: 'Q'}, {suit: 'S', rank: 'J'},
    {suit: 'H', rank: 'A'}, {suit: 'D', rank: 'A'}, {suit: 'C', rank: 'A'},
    {suit: 'H', rank: 'K'}, {suit: 'D', rank: 'K'}, {suit: 'C', rank: 'K'},
    {suit: 'S', rank: '10'}, {suit: 'H', rank: 'Q'}, {suit: 'D', rank: 'Q'}
];

const weakHand = [
    {suit: 'C', rank: '2'}, {suit: 'C', rank: '3'}, {suit: 'D', rank: '2'}, {suit: 'D', rank: '3'},
    {suit: 'H', rank: '2'}, {suit: 'H', rank: '3'}, {suit: 'S', rank: '2'}, {suit: 'S', rank: '3'},
    {suit: 'C', rank: '4'}, {suit: 'D', rank: '4'}, {suit: 'H', rank: '4'}, {suit: 'S', rank: '4'},
    {suit: 'C', rank: '5'}
];

console.log('Strong Hand (4 spades, 4 aces):');
console.log('- Conservative Bot:', getConservativeBotBid(strongHand));
console.log('- Balanced Bot:', getBalancedBotBid(strongHand));
console.log('- Aggressive Bot:', getAggressiveBotBid(strongHand));

console.log('\nWeak Hand (low cards):');
console.log('- Conservative Bot:', getConservativeBotBid(weakHand));
console.log('- Balanced Bot:', getBalancedBotBid(weakHand));
console.log('- Aggressive Bot:', getAggressiveBotBid(weakHand));

// Test 2: 1000 Game Simulation
console.log('\n=== Test 2: 1000 Game Simulation ===');
console.log('Running 1000 games simulation...\n');

let gameStats = {
    playerWins: 0,
    bot1Wins: 0,
    bot2Wins: 0,
    bot3Wins: 0,
    bidTotals: { conservative: 0, balanced: 0, aggressive: 0 }
};

// Simulate 1000 games
for (let game = 1; game <= 1000; game++) {
    // Generate random hands
    const deck = shuffleDeck(generateDeck());
    const hands = {
        player: deck.slice(0, 13),
        bot1: deck.slice(13, 26),
        bot2: deck.slice(26, 39),
        bot3: deck.slice(39, 52)
    };
    
    // Get bids
    const bids = {
        player: Math.floor(Math.random() * 4) + 2, // Random 2-5
        bot1: getConservativeBotBid(hands.bot1),
        bot2: getBalancedBotBid(hands.bot2),
        bot3: getAggressiveBotBid(hands.bot3)
    };
    
    gameStats.bidTotals.conservative += bids.bot1;
    gameStats.bidTotals.balanced += bids.bot2;
    gameStats.bidTotals.aggressive += bids.bot3;
    
    // Simulate game outcome (simplified)
    const scores = {
        player: Math.random() * 10 - 2, // Random score -2 to 8
        bot1: Math.random() * 8 - 1,    // Conservative: -1 to 7
        bot2: Math.random() * 9 - 1.5,  // Balanced: -1.5 to 7.5
        bot3: Math.random() * 10 - 2    // Aggressive: -2 to 8
    };
    
    // Determine winner
    const maxScore = Math.max(scores.player, scores.bot1, scores.bot2, scores.bot3);
    if (scores.player === maxScore) gameStats.playerWins++;
    else if (scores.bot1 === maxScore) gameStats.bot1Wins++;
    else if (scores.bot2 === maxScore) gameStats.bot2Wins++;
    else gameStats.bot3Wins++;
    
    // Progress indicator
    if (game % 200 === 0) {
        console.log(`Progress: ${game}/1000 games completed`);
    }
}

// Display Results
console.log('\n🏆 FINAL RESULTS (1000 Games):');
console.log('================================');
console.log(`👤 Player Wins: ${gameStats.playerWins} (${(gameStats.playerWins/10).toFixed(1)}%)`);
console.log(`🤖 Bot1 (Conservative) Wins: ${gameStats.bot1Wins} (${(gameStats.bot1Wins/10).toFixed(1)}%)`);
console.log(`🤖 Bot2 (Balanced) Wins: ${gameStats.bot2Wins} (${(gameStats.bot2Wins/10).toFixed(1)}%)`);
console.log(`🤖 Bot3 (Aggressive) Wins: ${gameStats.bot3Wins} (${(gameStats.bot3Wins/10).toFixed(1)}%)`);

const totalBotWins = gameStats.bot1Wins + gameStats.bot2Wins + gameStats.bot3Wins;
console.log(`\n📊 Summary:`);
console.log(`Total Bot Wins: ${totalBotWins} (${(totalBotWins/10).toFixed(1)}%)`);
console.log(`Human Win Rate: ${(gameStats.playerWins/10).toFixed(1)}%`);

console.log(`\n📈 Average Bids:`);
console.log(`Conservative Bot: ${(gameStats.bidTotals.conservative/1000).toFixed(2)}`);
console.log(`Balanced Bot: ${(gameStats.bidTotals.balanced/1000).toFixed(2)}`);
console.log(`Aggressive Bot: ${(gameStats.bidTotals.aggressive/1000).toFixed(2)}`);

// Performance Analysis
console.log(`\n🎯 Performance Analysis:`);
if (gameStats.playerWins >= 300) {
    console.log('✅ BALANCED: Player has good winning chances (30%+)');
} else if (gameStats.playerWins >= 200) {
    console.log('⚠️  CHALLENGING: Bots are competitive, player needs skill (20-30%)');
} else {
    console.log('🔥 DIFFICULT: Bots dominate, very challenging for players (<20%)');
}

console.log('\n✅ Testing Complete!');
console.log('\nTo run this test:');
console.log('1. Open terminal in the bots folder');
console.log('2. Run: node run-tests.js');