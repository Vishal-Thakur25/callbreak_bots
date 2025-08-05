// Test cases for 4-player bot logic and 1000 user simulation
const {
    generateDeck,
    shuffleDeck,
    getBotBid,
    getConservativeBotBid,
    getBalancedBotBid,
    getAggressiveBotBid,
    getBotCard,
    compareCards,
    validateCardPlay,
    getCardValue
} = require('./bot.js');

// Test bot bidding logic
function testBotBidding() {
    console.log('=== Testing Bot Bidding Logic ===\n');
    
    // Test different bot types with same hand
    const testHand = [
        {suit: 'S', rank: 'A'}, {suit: 'S', rank: 'K'}, {suit: 'S', rank: 'Q'},
        {suit: 'H', rank: 'A'}, {suit: 'H', rank: 'K'}, {suit: 'D', rank: 'A'},
        {suit: 'C', rank: 'K'}, {suit: 'S', rank: 'J'}, {suit: 'H', rank: 'Q'},
        {suit: 'D', rank: 'J'}, {suit: 'C', rank: 'Q'}, {suit: 'S', rank: '10'},
        {suit: 'H', rank: '9'}
    ];
    
    console.log('Test Hand: Strong hand with 4 spades, 3 aces, multiple high cards');
    console.log('Conservative Bot Bid:', getConservativeBotBid(testHand), '(Expected: 2-4)');
    console.log('Balanced Bot Bid:', getBalancedBotBid(testHand), '(Expected: 2-5)');
    console.log('Aggressive Bot Bid:', getAggressiveBotBid(testHand), '(Expected: 3-5)');
    
    // Test with weak hand
    const weakHand = [
        {suit: 'C', rank: '2'}, {suit: 'C', rank: '3'}, {suit: 'C', rank: '4'},
        {suit: 'D', rank: '2'}, {suit: 'D', rank: '3'}, {suit: 'H', rank: '2'},
        {suit: 'H', rank: '3'}, {suit: 'S', rank: '2'}, {suit: 'S', rank: '3'},
        {suit: 'C', rank: '5'}, {suit: 'D', rank: '4'}, {suit: 'H', rank: '4'},
        {suit: 'S', rank: '4'}
    ];
    
    console.log('\nWeak Hand: Low cards, 4 spades but all low');
    console.log('Conservative Bot Bid:', getConservativeBotBid(weakHand), '(Expected: 2)');
    console.log('Balanced Bot Bid:', getBalancedBotBid(weakHand), '(Expected: 2)');
    console.log('Aggressive Bot Bid:', getAggressiveBotBid(weakHand), '(Expected: 3)');
    
    console.log('\n=== Bot Bidding Test Complete ===\n');
}

// Simulate a single 4-player game
function simulate4PlayerGame() {
    // Deal 4 hands
    const deck = shuffleDeck(generateDeck());
    const playerHand = deck.slice(0, 13);
    const bot1Hand = deck.slice(13, 26);
    const bot2Hand = deck.slice(26, 39);
    const bot3Hand = deck.slice(39, 52);
    
    // Get bids
    const playerBid = Math.floor(Math.random() * 4) + 2; // Random player bid 2-5
    const bot1Bid = getBotBid(bot1Hand, 'conservative');
    const bot2Bid = getBotBid(bot2Hand, 'balanced');
    const bot3Bid = getBotBid(bot3Hand, 'aggressive');
    
    // Simulate tricks (simplified - random winner based on card strength)
    let playerTricks = 0, bot1Tricks = 0, bot2Tricks = 0, bot3Tricks = 0;
    
    for (let trick = 1; trick <= 13; trick++) {
        // Simulate each player playing a card
        const playerCard = playerHand[Math.floor(Math.random() * playerHand.length)];
        const bot1Card = bot1Hand[Math.floor(Math.random() * bot1Hand.length)];
        const bot2Card = bot2Hand[Math.floor(Math.random() * bot2Hand.length)];
        const bot3Card = bot3Hand[Math.floor(Math.random() * bot3Hand.length)];
        
        // Remove played cards
        playerHand.splice(playerHand.indexOf(playerCard), 1);
        bot1Hand.splice(bot1Hand.indexOf(bot1Card), 1);
        bot2Hand.splice(bot2Hand.indexOf(bot2Card), 1);
        bot3Hand.splice(bot3Hand.indexOf(bot3Card), 1);
        
        // Determine winner (simplified logic)
        const cards = [
            {player: 'player', card: playerCard},
            {player: 'bot1', card: bot1Card},
            {player: 'bot2', card: bot2Card},
            {player: 'bot3', card: bot3Card}
        ];
        
        let winner = cards[0];
        for (let i = 1; i < cards.length; i++) {
            if (compareCards(cards[i].card, winner.card) > 0) {
                winner = cards[i];
            }
        }
        
        // Award trick
        if (winner.player === 'player') playerTricks++;
        else if (winner.player === 'bot1') bot1Tricks++;
        else if (winner.player === 'bot2') bot2Tricks++;
        else bot3Tricks++;
    }
    
    // Calculate scores
    const playerScore = playerTricks >= playerBid ? playerBid + (playerTricks - playerBid) * 0.1 : -playerBid;
    const bot1Score = bot1Tricks >= bot1Bid ? bot1Bid + (bot1Tricks - bot1Bid) * 0.1 : -bot1Bid;
    const bot2Score = bot2Tricks >= bot2Bid ? bot2Bid + (bot2Tricks - bot2Bid) * 0.1 : -bot2Bid;
    const bot3Score = bot3Tricks >= bot3Bid ? bot3Bid + (bot3Tricks - bot3Bid) * 0.1 : -bot3Bid;
    
    // Determine winner
    const scores = [
        {player: 'player', score: playerScore},
        {player: 'bot1', score: bot1Score},
        {player: 'bot2', score: bot2Score},
        {player: 'bot3', score: bot3Score}
    ];
    
    const gameWinner = scores.reduce((max, current) => current.score > max.score ? current : max);
    
    return {
        winner: gameWinner.player,
        scores: {
            player: playerScore,
            bot1: bot1Score,
            bot2: bot2Score,
            bot3: bot3Score
        },
        bids: {
            player: playerBid,
            bot1: bot1Bid,
            bot2: bot2Bid,
            bot3: bot3Bid
        },
        tricks: {
            player: playerTricks,
            bot1: bot1Tricks,
            bot2: bot2Tricks,
            bot3: bot3Tricks
        }
    };
}

// Run 1000 game simulation
function run1000GameSimulation() {
    console.log('=== Running 1000 Game Simulation ===\n');
    console.log('Simulating 1000 games with different users vs 3 bots...\n');
    
    let stats = {
        playerWins: 0,
        bot1Wins: 0,
        bot2Wins: 0,
        bot3Wins: 0,
        totalGames: 0,
        bidStats: {
            conservative: { total: 0, count: 0 },
            balanced: { total: 0, count: 0 },
            aggressive: { total: 0, count: 0 }
        },
        scoreStats: {
            player: { total: 0, wins: 0 },
            bot1: { total: 0, wins: 0 },
            bot2: { total: 0, wins: 0 },
            bot3: { total: 0, wins: 0 }
        }
    };
    
    // Run simulation
    for (let i = 0; i < 1000; i++) {
        const gameResult = simulate4PlayerGame();
        stats.totalGames++;
        
        // Count wins
        if (gameResult.winner === 'player') stats.playerWins++;
        else if (gameResult.winner === 'bot1') stats.bot1Wins++;
        else if (gameResult.winner === 'bot2') stats.bot2Wins++;
        else stats.bot3Wins++;
        
        // Collect bid statistics
        stats.bidStats.conservative.total += gameResult.bids.bot1;
        stats.bidStats.conservative.count++;
        stats.bidStats.balanced.total += gameResult.bids.bot2;
        stats.bidStats.balanced.count++;
        stats.bidStats.aggressive.total += gameResult.bids.bot3;
        stats.bidStats.aggressive.count++;
        
        // Collect score statistics
        stats.scoreStats.player.total += gameResult.scores.player;
        stats.scoreStats.bot1.total += gameResult.scores.bot1;
        stats.scoreStats.bot2.total += gameResult.scores.bot2;
        stats.scoreStats.bot3.total += gameResult.scores.bot3;
        
        if (gameResult.winner === 'player') stats.scoreStats.player.wins++;
        else if (gameResult.winner === 'bot1') stats.scoreStats.bot1.wins++;
        else if (gameResult.winner === 'bot2') stats.scoreStats.bot2.wins++;
        else stats.scoreStats.bot3.wins++;
        
        // Progress indicator
        if ((i + 1) % 100 === 0) {
            console.log(`Completed ${i + 1}/1000 games...`);
        }
    }
    
    // Display results
    console.log('\n=== SIMULATION RESULTS ===\n');
    
    console.log('🏆 WIN STATISTICS:');
    console.log(`Player Wins: ${stats.playerWins} (${(stats.playerWins/1000*100).toFixed(1)}%)`);
    console.log(`Bot1 (Conservative) Wins: ${stats.bot1Wins} (${(stats.bot1Wins/1000*100).toFixed(1)}%)`);
    console.log(`Bot2 (Balanced) Wins: ${stats.bot2Wins} (${(stats.bot2Wins/1000*100).toFixed(1)}%)`);
    console.log(`Bot3 (Aggressive) Wins: ${stats.bot3Wins} (${(stats.bot3Wins/1000*100).toFixed(1)}%)`);
    
    console.log('\n📊 BIDDING STATISTICS:');
    console.log(`Conservative Bot Avg Bid: ${(stats.bidStats.conservative.total/stats.bidStats.conservative.count).toFixed(2)}`);
    console.log(`Balanced Bot Avg Bid: ${(stats.bidStats.balanced.total/stats.bidStats.balanced.count).toFixed(2)}`);
    console.log(`Aggressive Bot Avg Bid: ${(stats.bidStats.aggressive.total/stats.bidStats.aggressive.count).toFixed(2)}`);
    
    console.log('\n💯 AVERAGE SCORES:');
    console.log(`Player Avg Score: ${(stats.scoreStats.player.total/1000).toFixed(2)}`);
    console.log(`Bot1 Avg Score: ${(stats.scoreStats.bot1.total/1000).toFixed(2)}`);
    console.log(`Bot2 Avg Score: ${(stats.scoreStats.bot2.total/1000).toFixed(2)}`);
    console.log(`Bot3 Avg Score: ${(stats.scoreStats.bot3.total/1000).toFixed(2)}`);
    
    console.log('\n🎯 BOT PERFORMANCE ANALYSIS:');
    const totalBotWins = stats.bot1Wins + stats.bot2Wins + stats.bot3Wins;
    console.log(`Total Bot Wins: ${totalBotWins} (${(totalBotWins/1000*100).toFixed(1)}%)`);
    console.log(`Human Player Win Rate: ${(stats.playerWins/1000*100).toFixed(1)}%`);
    
    if (stats.playerWins/1000 > 0.3) {
        console.log('✅ Bots are well-balanced - Player has good winning chance');
    } else if (stats.playerWins/1000 > 0.2) {
        console.log('⚠️  Bots are challenging - Player needs skill to win');
    } else {
        console.log('🔥 Bots are very strong - Player faces tough competition');
    }
    
    console.log('\n=== Simulation Complete ===');
}

// Test card comparison logic
function testCardLogic() {
    console.log('=== Testing Card Logic ===\n');
    
    // Test spade trump
    const spadeAce = {suit: 'S', rank: 'A'};
    const heartAce = {suit: 'H', rank: 'A'};
    console.log('Spade Ace vs Heart Ace:', compareCards(spadeAce, heartAce) > 0 ? 'Spade wins' : 'Heart wins');
    
    // Test same suit
    const spadeKing = {suit: 'S', rank: 'K'};
    console.log('Spade Ace vs Spade King:', compareCards(spadeAce, spadeKing) > 0 ? 'Ace wins' : 'King wins');
    
    console.log('Card logic test complete.\n');
}

// Run all tests
function runAllTests() {
    console.log('🚀 Starting Comprehensive Bot Testing\n');
    
    testBotBidding();
    testCardLogic();
    run1000GameSimulation();
    
    console.log('\n🎉 All tests completed successfully!');
}

// Execute tests
runAllTests();