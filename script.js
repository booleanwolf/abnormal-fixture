// Configuration for point calculation weights
const WEIGHTS = {
    rounds_won: 0.5,      // Weight for rounds won
    round_diff: 5,      // Weight for round difference
    total_kills: 0.2,   // Weight for total kills
    win_point: 10       // Weight for win points (match wins)
};

// Group configurations
const GROUPS = {
    A: ['Dhongsholla', 'Burger Kings', 'JingleHell'],
    B: ['Odinsons', 'Blitzkrieger', 'Baap Er Hotel']
};

// Global variables
let standingsData = {};
let matchResults = {};
let knockoutData = {};
let teamsData = {};

// Initialize the application
document.addEventListener('DOMContentLoaded', async () => {
    setupNavigation();
    await loadData();
    renderStandings();
    renderTeams();
    renderGroupMatches();
    renderKnockoutBracket();
});

// Setup navigation
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            switchPage(page);
            
            // Update active link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
}

// Switch between pages
function switchPage(pageName) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    const targetPage = document.getElementById(`${pageName}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
}

// Load data from JSON files
async function loadData() {
    try {
        // Load standings data
        const standingsResponse = await fetch('standings.json');
        standingsData = await standingsResponse.json();
        
        // Load match results
        const matchesResponse = await fetch('matches.json');
        matchResults = await matchesResponse.json();
        
        // Load knockout data
        const knockoutResponse = await fetch('knockout.json');
        knockoutData = await knockoutResponse.json();
        
        // Load teams data
        const teamsResponse = await fetch('team_info.json');
        teamsData = await teamsResponse.json();
    } catch (error) {
        console.error('Error loading data:', error);
        // Initialize with empty data if files don't exist
        standingsData = initializeStandings();
        matchResults = initializeMatches();
        knockoutData = initializeKnockout();
        teamsData = { teams: [] };
    }
}

// Initialize standings with default values
function initializeStandings() {
    const standings = {};
    
    Object.keys(GROUPS).forEach(group => {
        standings[group] = GROUPS[group].map(team => ({
            team: team,
            rounds_won: 0,
            round_diff: 0,
            total_kills: 0,
            win_point: 0,
            total_point: 0
        }));
    });
    
    return standings;
}

// Initialize matches
function initializeMatches() {
    return {
        groupA: [
            {
                round: 1,
                team1: 'Dhongsholla',
                team2: 'Burger Kings',
                score1: null,
                score2: null,
                status: 'upcoming'
            },
            {
                round: 2,
                team1: 'JingleHell',
                team2: 'Dhongsholla',
                score1: null,
                score2: null,
                status: 'upcoming'
            },
            {
                round: 3,
                team1: 'Burger Kings',
                team2: 'JingleHell',
                score1: null,
                score2: null,
                status: 'upcoming'
            }
        ],
        groupB: [
            {
                round: 1,
                team1: 'Odinsons',
                team2: 'Blitzkrieger',
                score1: null,
                score2: null,
                status: 'upcoming'
            },
            {
                round: 2,
                team1: 'Baap Er Hotel',
                team2: 'Odinsons',
                score1: null,
                score2: null,
                status: 'upcoming'
            },
            {
                round: 3,
                team1: 'Blitzkrieger',
                team2: 'Baap Er Hotel',
                score1: null,
                score2: null,
                status: 'upcoming'
            }
        ]
    };
}

// Initialize knockout bracket
function initializeKnockout() {
    return {
        upperBracket: {
            semiFinal1: { team1: 'TBD', team2: 'TBD', score1: null, score2: null, winner: null },
            semiFinal2: { team1: 'TBD', team2: 'TBD', score1: null, score2: null, winner: null },
            final: { team1: 'TBD', team2: 'TBD', score1: null, score2: null, winner: null }
        },
        lowerBracket: {
            round1Match1: { team1: 'TBD', team2: 'TBD', score1: null, score2: null, winner: null },
            round1Match2: { team1: 'TBD', team2: 'TBD', score1: null, score2: null, winner: null },
            semiFinal: { team1: 'TBD', team2: 'TBD', score1: null, score2: null, winner: null },
            final: { team1: 'TBD', team2: 'TBD', score1: null, score2: null, winner: null }
        },
        grandFinal: { team1: 'TBD', team2: 'TBD', score1: null, score2: null, winner: null }
    };
}

// Calculate total points for a team
function calculateTotalPoints(team) {
    return (
        team.rounds_won * WEIGHTS.rounds_won +
        team.round_diff * WEIGHTS.round_diff +
        team.total_kills * WEIGHTS.total_kills +
        team.win_point * WEIGHTS.win_point
    );
}

// Render standings tables
function renderStandings() {
    Object.keys(GROUPS).forEach(group => {
        const tableBody = document.getElementById(`group-${group.toLowerCase()}-table`);
        tableBody.innerHTML = '';
        
        // Calculate total points and sort
        const teams = standingsData[group] || [];
        teams.forEach(team => {
            team.total_point = calculateTotalPoints(team);
        });
        
        teams.sort((a, b) => {
            if (b.total_point !== a.total_point) return b.total_point - a.total_point;
            if (b.win_point !== a.win_point) return b.win_point - a.win_point;
            if (b.round_diff !== a.round_diff) return b.round_diff - a.round_diff;
            return b.rounds_won - a.rounds_won;
        });
        
        // Render rows
        teams.forEach((team, index) => {
            const row = document.createElement('tr');
            if (index < 2) {
                row.classList.add('qualified');
            }
            
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${team.team}</td>
                <td>${team.rounds_won}</td>
                <td>${team.round_diff > 0 ? '+' : ''}${team.round_diff}</td>
                <td>${team.total_kills}</td>
                <td>${team.win_point}</td>
                <td>${team.total_point.toFixed(1)}</td>
            `;
            
            tableBody.appendChild(row);
        });
    });
}

// Render teams rosters
function renderTeams() {
    const teamsContainer = document.getElementById('teams-container');
    teamsContainer.innerHTML = '';
    
    if (!teamsData.teams || teamsData.teams.length === 0) {
        teamsContainer.innerHTML = '<p class="loading">No team data available</p>';
        return;
    }
    
    teamsData.teams.forEach(team => {
        const teamCard = createTeamCard(team);
        teamsContainer.appendChild(teamCard);
    });
}

// Create team card element
function createTeamCard(team) {
    const card = document.createElement('div');
    card.className = 'team-card';
    
    // Team header
    const header = document.createElement('div');
    header.className = 'team-header';
    
    const teamName = document.createElement('h3');
    teamName.className = 'team-name';
    teamName.textContent = team.name;
    
    const captain = document.createElement('div');
    captain.className = 'team-captain';
    captain.innerHTML = `Captain: <span>${team.captain}</span>`;
    
    header.appendChild(teamName);
    header.appendChild(captain);
    
    // Players grid
    const playersGrid = document.createElement('div');
    playersGrid.className = 'players-grid';
    
    team.players.forEach(player => {
        const playerCard = createPlayerCard(player);
        playersGrid.appendChild(playerCard);
    });
    
    card.appendChild(header);
    card.appendChild(playersGrid);
    
    return card;
}

// Create player card element
function createPlayerCard(player) {
    const card = document.createElement('div');
    card.className = 'player-card';
    
    const name = document.createElement('div');
    name.className = 'player-name';
    name.textContent = player.name;
    
    const ign = document.createElement('div');
    ign.className = 'player-ign';
    ign.textContent = player.ign;
    
    const agent = document.createElement('div');
    agent.className = 'player-agent';
    agent.textContent = player.main || 'Flex';
    
    const price = document.createElement('div');
    price.className = 'player-price';
    price.textContent = `$${player.boughtFor.toLocaleString()}`;
    
    card.appendChild(name);
    card.appendChild(ign);
    card.appendChild(agent);
    card.appendChild(price);
    
    return card;
}

// Render group matches
function renderGroupMatches() {
    // Render Group A matches
    const groupAContainer = document.getElementById('group-a-matches');
    groupAContainer.innerHTML = '';
    
    if (matchResults.groupA) {
        matchResults.groupA.forEach(match => {
            const matchCard = createMatchCard(match);
            groupAContainer.appendChild(matchCard);
        });
    }
    
    // Render Group B matches
    const groupBContainer = document.getElementById('group-b-matches');
    groupBContainer.innerHTML = '';
    
    if (matchResults.groupB) {
        matchResults.groupB.forEach(match => {
            const matchCard = createMatchCard(match);
            groupBContainer.appendChild(matchCard);
        });
    }
}

// Create match card element
function createMatchCard(match) {
    const card = document.createElement('div');
    card.className = 'match-card';
    
    const roundLabel = document.createElement('div');
    roundLabel.className = 'round-label';
    roundLabel.textContent = `Round ${match.round}`;
    
    const matchInfo = document.createElement('div');
    matchInfo.className = 'match-info';
    
    const team1Div = document.createElement('div');
    team1Div.className = 'team';
    if (match.winner === match.team1) {
        team1Div.classList.add('winner');
    }
    team1Div.textContent = match.team1;
    
    const scoreDiv = document.createElement('div');
    scoreDiv.className = 'score';
    if (match.score1 !== null && match.score2 !== null) {
        scoreDiv.innerHTML = `${match.score1} <span class="vs">-</span> ${match.score2}`;
    } else {
        scoreDiv.innerHTML = '<span class="vs">VS</span>';
    }
    
    const team2Div = document.createElement('div');
    team2Div.className = 'team';
    if (match.winner === match.team2) {
        team2Div.classList.add('winner');
    }
    team2Div.textContent = match.team2;
    
    matchInfo.appendChild(team1Div);
    matchInfo.appendChild(scoreDiv);
    matchInfo.appendChild(team2Div);
    
    const statusDiv = document.createElement('div');
    statusDiv.className = `match-status ${match.status}`;
    statusDiv.textContent = match.status.charAt(0).toUpperCase() + match.status.slice(1);
    
    card.appendChild(roundLabel);
    card.appendChild(matchInfo);
    card.appendChild(statusDiv);
    
    return card;
}

// Render knockout bracket
function renderKnockoutBracket() {
    const knockout = knockoutData || initializeKnockout();
    
    // Upper Round 1 Match 1 (1st Group A vs 2nd Group B)
    updateBracketMatch('upper-r1-m1', 
        knockout.upperBracket?.semiFinal1 || { team1: '1st in Group A', team2: '2nd in Group B', score1: null, score2: null, winner: null }
    );
    
    // Upper Round 1 Match 2 (1st Group B vs 2nd Group A)
    updateBracketMatch('upper-r1-m2', 
        knockout.upperBracket?.semiFinal2 || { team1: '1st in Group B', team2: '2nd in Group A', score1: null, score2: null, winner: null }
    );
    
    // Upper Final (Semifinals)
    updateBracketMatch('upper-final', 
        knockout.upperBracket?.final || { team1: 'Winner of 1', team2: 'Winner of 2', score1: null, score2: null, winner: null }
    );
    
    // Lower Round 1
    updateBracketMatch('lower-r1-m1', 
        knockout.lowerBracket?.round1Match1 || { team1: 'Loser of 1', team2: 'Loser of 2', score1: null, score2: null, winner: null }
    );
    
    // Lower Round 2
    updateBracketMatch('lower-r2', 
        knockout.lowerBracket?.semiFinal || { team1: 'Loser of Upper Final', team2: 'Winner of Losers R1', score1: null, score2: null, winner: null }
    );
    
    // Grand Final
    updateBracketMatch('grand-final', 
        knockout.grandFinal || { team1: 'Winner of Upper Final', team2: 'Winner of Lower Final', score1: null, score2: null, winner: null }
    );
}

// Update a specific bracket match
function updateBracketMatch(matchId, matchData) {
    const matchElement = document.getElementById(matchId);
    if (!matchElement) return;
    
    const teams = matchElement.querySelectorAll('.bracket-team');
    if (teams.length < 2) return;
    
    // Update team 1
    const team1Name = teams[0].querySelector('.team-name');
    const team1Score = teams[0].querySelector('.team-score');
    team1Name.textContent = matchData.team1 || 'TBD';
    team1Score.textContent = matchData.score1 !== null ? matchData.score1 : '-';
    
    // Update team 2
    const team2Name = teams[1].querySelector('.team-name');
    const team2Score = teams[1].querySelector('.team-score');
    team2Name.textContent = matchData.team2 || 'TBD';
    team2Score.textContent = matchData.score2 !== null ? matchData.score2 : '-';
    
    // Highlight winner
    teams[0].classList.remove('winner');
    teams[1].classList.remove('winner');
    
    if (matchData.winner) {
        if (matchData.winner === matchData.team1) {
            teams[0].classList.add('winner');
        } else if (matchData.winner === matchData.team2) {
            teams[1].classList.add('winner');
        }
    }
}