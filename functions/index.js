const { onSchedule } = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

const TEAMS_2016 = [
    { id: '01OSL7D9PG000000VV0AG80NVT74RFIN', name: 'TSV Meerbusch' },
    { id: '02VTS2KMKC000000VS5489BRVT7AVBJ7', name: 'FC Dönberg' },
    { id: '011MIF5NBC000000VTVG0001VTR8C1K7', name: 'SC Velbert' },
    { id: '011MI9O7BK000000VTVG0001VTR8C1K7', name: 'SF Vorst' },
    { id: '011MIAMB8C000000VTVG0001VTR8C1K7', name: 'ETB Essen' },
    { id: '011MIA8JB4000000VTVG0001VTR8C1K7', name: 'DSC 99 Düsseldorf' },
    { id: '011MIC1I8G000000VTVG0001VTR8C1K7', name: 'VfB Hilden' },
    { id: '011MI9UHE0000000VTVG0001VTR8C1K7', name: 'GSG Duisburg' },
    { id: '011MIBN6T4000000VTVG0001VTR8C1K7', name: 'SF Baumberg' }
];

const TEAMS_2014 = [
    { id: '011MIAFPNC000000VTVG0001VTR8C1K7', name: 'SF Vorst' },
    { id: '011MIEUCVS000000VTVG0001VTR8C1K7', name: 'DSC Düsseldorf' },
    { id: '011MI9UGIS000000VTVG0001VTR8C1K7', name: 'SG Unterrath' },
    { id: '011MIBT1F4000000VTVG0001VTR8C1K7', name: 'SV Wersten 04' },
    { id: '011MIA3JES000000VTVG0001VTR8C1K7', name: 'SV Straelen' },
    { id: '011MICSVKS000000VTVG0001VTR8C1K7', name: 'SGS Essen' }
];

const teamKeywords2016 = ['Meerbusch', 'Dönberg', 'Velbert', 'Vorst', 'Essen', 'DSC 99', 'Hilden', 'Duisburg', 'Baumberg'];
const teamKeywords2014 = ['Vorst', 'DSC 99', 'Unterrath', 'Wersten 04', 'Straelen', 'Schönebeck', 'Essen'];

function isOfficialLeagueOrCup(text) {
    if (!text) return false;
    const lower = text.toLowerCase();
    return lower.includes('kreisliga') ||
           lower.includes('kreisklasse') ||
           lower.includes('leistungsklasse') ||
           lower.includes('bezirksliga') ||
           lower.includes('niederrheinliga') ||
           lower.includes('meisterschaft') ||
           lower.includes('pokal') ||
           lower.includes('kreispokal') ||
           lower.includes('verbandspokal') ||
           lower.includes('me |') ||
           lower.includes('po |');
}

function isFreundschaftsspiel(text) {
    if (!text) return false;
    const lower = text.toLowerCase();
    return lower.includes('freundschaft') ||
           lower.includes('kreis-fs') ||
           lower.includes('bezirks-fs') ||
           lower.includes('verbands-fs') ||
           lower.includes('landes-fs') ||
           lower.includes(' fs ') ||
           lower.includes('fs |');
}

async function fetchMatchplan(teamId) {
    try {
        const res = await fetch(`https://www.fussball.de/ajax.team.matchplan/-/mode/PAGE/team-id/${teamId}`);
        return await res.text();
    } catch(e) {
        console.error("Fetch matchplan error", e);
        return "";
    }
}

async function scrapeAgeGroup(teams, keywords) {
    const matchesFound = [];
    const matchesCancelled = [];
    
    for (const team of teams) {
        const html = await fetchMatchplan(team.id);
        const rows = html.split('<tr');
        
        let currentDate = '';
        let currentTime = '';
        let currentCompetition = '';
        
        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            
            if (row.includes('row-headline visible-small')) {
                const headlineMatch = row.match(/<td[^>]*>([^<]+)<\/td>/);
                if (headlineMatch) {
                    const text = headlineMatch[1]; 
                    const dateMatch = text.match(/(\d{2}\.\d{2}\.\d{4})/);
                    const timeMatch = text.match(/(\d{2}:\d{2})/);
                    if (dateMatch) currentDate = dateMatch[1];
                    if (timeMatch) currentTime = timeMatch[1];
                    currentCompetition = text.includes('|') ? text.split('|')[1].trim() : '';
                }
            }

            if (row.includes('row-competition hidden-small')) {
                const compClean = row.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                if (compClean) currentCompetition += ' ' + compClean;
            }
            
            const isCancelled = row.includes('info-text">Absetzung') || row.includes('info-text">Abgesagt') || row.includes('Absetzung') || row.includes('Abgesagt');
            
            let matchedKeywords = [];
            let keywordPositions = [];
            for (const keyword of keywords) {
                const idx = row.indexOf(keyword);
                if (idx !== -1) {
                    keywordPositions.push({ keyword, idx });
                }
            }
            keywordPositions.sort((a, b) => a.idx - b.idx);
            matchedKeywords = keywordPositions.map(kp => kp.keyword);
            
            if (matchedKeywords.length >= 2) {
                const nameMatches = [...row.matchAll(/class="club-name">\s*([^<]+)\s*</g)];
                if (nameMatches.length >= 2) {
                    let htmlHeimName = nameMatches[0][1].trim();
                    let htmlGastName = nameMatches[1][1].trim();
                    let team1 = keywords.find(k => htmlHeimName.includes(k)) || matchedKeywords[0];
                    let team2 = keywords.find(k => htmlGastName.includes(k)) || matchedKeywords[1];
                    
                    if (isCancelled) {
                        // Only register cancellations for actual friendly matches (not official league/cup games)
                        if (!isOfficialLeagueOrCup(currentCompetition)) {
                            matchesCancelled.push({ team1, team2 });
                        }
                        continue;
                    }
                    
                    if (currentDate && currentTime) {
                        const linkMatch = row.match(/href="([^"]+\/spiel\/[^"]+)"/);
                        if (linkMatch) {
                            const date = currentDate;
                            const time = currentTime;
                            let link = linkMatch[1];
                            if (link.startsWith('//')) link = 'https:' + link;
                            
                            if (!matchesFound.some(m => m.link === link)) {
                                try {
                                    const detailRes = await fetch(link);
                                    const detailHtml = await detailRes.text();

                                    const titleMatch = detailHtml.match(/<title>([^<]+)<\/title>/);
                                    const detailTitle = titleMatch ? titleMatch[1] : "";
                                    const combinedComp = `${currentCompetition} ${detailTitle}`;

                                    // Best of Cup matches are strictly registered as Freundschaftsspiele (FS).
                                    // Ignore all official league matches (Kreisliga, Kreisklasse, Meisterschaft) or cup matches (Kreispokal, Pokal)!
                                    if (isOfficialLeagueOrCup(combinedComp) || !isFreundschaftsspiel(combinedComp)) {
                                        console.log(`Skipping non-cup match: ${team1} vs ${team2} (${combinedComp})`);
                                        continue;
                                    }

                                    const locMatch = detailHtml.match(/class="location"[^>]*>\s*([^<]+)\s*</);
                                    const location = locMatch ? locMatch[1].trim() : "";
                                    
                                    matchesFound.push({
                                        team1,
                                        team2,
                                        date,
                                        time,
                                        location,
                                        link
                                    });
                                } catch(e) {
                                    console.error("Fetch detail error", e);
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    return { matchesFound, matchesCancelled };
}

function getFullTeamName(keyword, ageGroup) {
    if (ageGroup === 2016) {
        if (keyword === 'Meerbusch') return 'TSV Meerbusch';
        if (keyword === 'Dönberg') return 'FC Dönberg';
        if (keyword === 'Velbert') return 'SC Velbert';
        if (keyword === 'Vorst') return 'SF Vorst';
        if (keyword === 'Essen') return 'ETB Essen';
        if (keyword === 'DSC 99') return 'DSC 99 Düsseldorf';
        if (keyword === 'Hilden') return 'VfB Hilden';
        if (keyword === 'Duisburg') return 'GSG Duisburg';
        if (keyword === 'Baumberg') return 'SF Baumberg';
    } else {
        if (keyword === 'Vorst') return 'SF Vorst';
        if (keyword === 'DSC 99') return 'DSC Düsseldorf';
        if (keyword === 'Unterrath') return 'SG Unterrath';
        if (keyword === 'Wersten 04') return 'SV Wersten 04';
        if (keyword === 'Straelen') return 'SV Straelen';
        if (keyword === 'Schönebeck' || keyword === 'Essen') return 'SGS Essen';
    }
    return keyword;
}

const IGNORED_OR_CANCELLED_MATCH_IDS = [
    "ETB Essen_GSG Duisburg",
    "TSV Meerbusch_DSC 99 Düsseldorf",
    "DSC 99 Düsseldorf_TSV Meerbusch",
    "SG Unterrath_DSC Düsseldorf",
    "SGS Essen_SGS Essen",
    "ETB Essen_VfB Hilden",
    "SV Wersten 04_DSC Düsseldorf",
    "DSC Düsseldorf_SV Wersten 04"
];

exports.scrapeMatches = onSchedule({
    schedule: "0 3 * * *", // Every day at 3 AM
    timeZone: "Europe/Berlin",
    timeoutSeconds: 300,
    memory: "256MiB"
}, async (event) => {
    console.log("Starting daily fussball.de scrape...");
    
    // Fetch already played matches from 'spiele' to prevent overwriting past matches with future league dates
    const playedSpieleSnap = await db.collection('spiele').get();
    const playedMatchIds = new Set();
    playedSpieleSnap.forEach(doc => {
        const data = doc.data();
        if (data.heim && data.gast && (data.ergebnis81 || data.ergebnis41)) {
            playedMatchIds.add(`${data.heim}_${data.gast}`);
        }
    });

    const { matchesFound: matches2016, matchesCancelled: cancelled2016 } = await scrapeAgeGroup(TEAMS_2016, teamKeywords2016);
    const { matchesFound: matches2014, matchesCancelled: cancelled2014 } = await scrapeAgeGroup(TEAMS_2014, teamKeywords2014);
    
    const batch = db.batch();

    // Explicitly delete known cancelled games or private test matches from match_dates
    for (const id of IGNORED_OR_CANCELLED_MATCH_IDS) {
        batch.delete(db.collection('match_dates').doc(id));
    }
    
    for (const match of matches2016) {
        const t1 = getFullTeamName(match.team1, 2016);
        const t2 = getFullTeamName(match.team2, 2016);
        const matchId = `${t1}_${t2}`;
        if (IGNORED_OR_CANCELLED_MATCH_IDS.includes(matchId) || playedMatchIds.has(matchId)) continue;
        
        const ref = db.collection('match_dates').doc(matchId);
        batch.set(ref, {
            team1: t1,
            team2: t2,
            date: match.date,
            time: match.time,
            location: match.location,
            ageGroup: 2016,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
    }
    
    for (const match of cancelled2016) {
        const t1 = getFullTeamName(match.team1, 2016);
        const t2 = getFullTeamName(match.team2, 2016);
        const matchId = `${t1}_${t2}`;
        const ref = db.collection('match_dates').doc(matchId);
        batch.delete(ref);
    }
    
    for (const match of matches2014) {
        const t1 = getFullTeamName(match.team1, 2014);
        const t2 = getFullTeamName(match.team2, 2014);
        const matchId = `${t1}_${t2}`;
        if (IGNORED_OR_CANCELLED_MATCH_IDS.includes(matchId) || playedMatchIds.has(matchId)) continue;
        
        const ref = db.collection('match_dates').doc(matchId);
        batch.set(ref, {
            team1: t1,
            team2: t2,
            date: match.date,
            time: match.time,
            location: match.location,
            ageGroup: 2014,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
    }
    
    for (const match of cancelled2014) {
        const t1 = getFullTeamName(match.team1, 2014);
        const t2 = getFullTeamName(match.team2, 2014);
        const matchId = `${t1}_${t2}`;
        const ref = db.collection('match_dates').doc(matchId);
        batch.delete(ref);
    }
    
    await batch.commit();
    console.log(`Scraping finished. Updated ${matches2016.length + matches2014.length} matches, deleted ${cancelled2016.length + cancelled2014.length} cancelled matches.`);
});
