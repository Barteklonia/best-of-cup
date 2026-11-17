// Centralized Configuration for Best of Cup

// Dynamic Round Robin Schedule Generator (Berger-System / Circle Method)
function generateSchedule(teamsObj, singleRoundRobin = false) {
    const list = Object.keys(teamsObj);
    let numTeams = list.length;

    // Add a dummy team for odd number of teams to simulate "Spielfrei"
    if (numTeams % 2 !== 0) {
        list.push(null);
        numTeams++;
    }

    const schedule = [];
    const totalRounds = singleRoundRobin ? (numTeams - 1) : (numTeams - 1) * 2;

    for (let round = 0; round < totalRounds; round++) {
        const matches = [];
        const isHinrunde = round < numTeams - 1;
        const actualRound = isHinrunde ? round : round - (numTeams - 1);

        for (let i = 0; i < numTeams / 2; i++) {
            const homeIdx = (actualRound + i) % (numTeams - 1);
            let awayIdx = (actualRound + numTeams - 1 - i) % (numTeams - 1);
            let home, away;

            if (i === 0) {
                awayIdx = numTeams - 1;
                // Alternate home/away rights for the pivot team
                const pivotHome = actualRound % 2 === 1;
                home = pivotHome ? awayIdx : homeIdx;
                away = pivotHome ? homeIdx : awayIdx;
            } else {
                // Alternate home/away rights for the rest to minimize streaks
                if (i % 2 === 1) {
                    home = awayIdx;
                    away = homeIdx;
                } else {
                    home = homeIdx;
                    away = awayIdx;
                }
            }

            // Swap home and away for the Rückrunde
            if (!isHinrunde) {
                const temp = home;
                home = away;
                away = temp;
            }

            // Handle dummy team for "Spielfrei"
            if (list[home] === null) {
                matches.push([list[away], null]);
            } else if (list[away] === null) {
                matches.push([list[home], null]);
            } else {
                matches.push([list[home], list[away]]);
            }
        }

        schedule.push({
            name: `${round + 1}. Spieltag`,
            matches: matches
        });
    }
    return schedule;
}

const CUP_DATA = {
    seasons: {
        "2025_2026": {
            displayName: "Saison 25/26",
            ageGroups: {
                "2014": {
                    displayName: "Jahrgang 2014",
                    teams: {
                        "SV Lohausen": { logo: "assets/wappen-lohausen.png" },
                        "SF Vorst": { logo: "assets/wappen-vorst.png" },
                        "SG Unterrath": { logo: "assets/wappen-unterrath.png" },
                        "1. FC MG": { logo: "assets/wappen-1fcmg.png" }
                    },
                    schedule: [
                        { name: "1. Spieltag", matches: [["SV Lohausen", "SF Vorst"], ["SG Unterrath", "1. FC MG"]] },
                        { name: "2. Spieltag", matches: [["SV Lohausen", "SG Unterrath"], ["SF Vorst", "1. FC MG"]] },
                        { name: "3. Spieltag", matches: [["SF Vorst", "SG Unterrath"], ["1. FC MG", "SV Lohausen"]] },
                        { name: "4. Spieltag", matches: [["SV Lohausen", "1. FC MG"], ["SG Unterrath", "SF Vorst"]] },
                        { name: "5. Spieltag", matches: [["SF Vorst", "SV Lohausen"], ["1. FC MG", "SG Unterrath"]] },
                        { name: "6. Spieltag", matches: [["SG Unterrath", "SV Lohausen"], ["1. FC MG", "SF Vorst"]] }
                    ]
                }
            }
        },
        "2026_2027": {
            displayName: "Saison 26/27",
            ageGroups: {
                "2014": {
                    displayName: "Jahrgang 2014",
                    teams: {
                        "SF Vorst": { logo: "assets/wappen-vorst.png" },
                        "SG Unterrath": { logo: "assets/wappen-unterrath.png" },
                        "DSC Düsseldorf": { logo: "assets/wappen-duesseldorf-sc-99.png" },
                        "SV Straelen": { logo: "assets/wappen-sv_straelen.png" },
                        "SV Wersten 04": { logo: "assets/wappen-sv_wersten_04_duesseldorf.png" },
                        "SGS Essen": { logo: "assets/wappen-sgs_essen.png" }
                    },
                    schedule: [
                        { name: "1. Spieltag", matches: [["SF Vorst", "SGS Essen"], ["SV Wersten 04", "SG Unterrath"], ["DSC Düsseldorf", "SV Straelen"]] },
                        { name: "2. Spieltag", matches: [["SG Unterrath", "SGS Essen"], ["SF Vorst", "DSC Düsseldorf"], ["SV Straelen", "SV Wersten 04"]] },
                        { name: "3. Spieltag", matches: [["SGS Essen", "DSC Düsseldorf"], ["SV Straelen", "SG Unterrath"], ["SV Wersten 04", "SF Vorst"]] },
                        { name: "4. Spieltag", matches: [["SGS Essen", "SV Straelen"], ["DSC Düsseldorf", "SV Wersten 04"], ["SF Vorst", "SG Unterrath"]] },
                        { name: "5. Spieltag", matches: [["SV Wersten 04", "SGS Essen"], ["SF Vorst", "SV Straelen"], ["SG Unterrath", "DSC Düsseldorf"]] },
                        { name: "6. Spieltag", matches: [["SGS Essen", "SF Vorst"], ["SG Unterrath", "SV Wersten 04"], ["SV Straelen", "DSC Düsseldorf"]] },
                        { name: "7. Spieltag", matches: [["SGS Essen", "SG Unterrath"], ["DSC Düsseldorf", "SF Vorst"], ["SV Wersten 04", "SV Straelen"]] },
                        { name: "8. Spieltag", matches: [["DSC Düsseldorf", "SGS Essen"], ["SG Unterrath", "SV Straelen"], ["SF Vorst", "SV Wersten 04"]] },
                        { name: "9. Spieltag", matches: [["SV Straelen", "SGS Essen"], ["SV Wersten 04", "DSC Düsseldorf"], ["SG Unterrath", "SF Vorst"]] },
                        { name: "10. Spieltag", matches: [["SGS Essen", "SV Wersten 04"], ["SV Straelen", "SF Vorst"], ["DSC Düsseldorf", "SG Unterrath"]] }
                    ]
                },
                "2016": {
                    displayName: "Jahrgang 2016",
                    teams: {
                        "FC Dönberg": { logo: "assets/wappen-fc_doenberg.png" },
                        "SF Baumberg": { logo: "assets/wappen-sf_baumberg.png" },
                        "ETB Essen": { logo: "assets/wappen-etb_sw_essen.svg" },
                        "SC Velbert": { logo: "assets/wappen-sc_velbert.jpg" },
                        "TSV Meerbusch": { logo: "assets/wappen-tsv_meerbusch.png" },
                        "SF Vorst": { logo: "assets/wappen-vorst.png" },
                        "DSC 99 Düsseldorf": { logo: "assets/wappen-duesseldorf-sc-99.png" },
                        "VfB Hilden": { logo: "assets/wappen-vfb_hilden.png" },
                        "GSG Duisburg": { logo: "assets/wappen-gsg_duisburg.png" }
                    },
                    schedule: [] // Generated programmatically below
                }
            }
        }
    }
};

// Programmatically generate schedule for Jahrgang 2016 in Saison 26/27
let schedule2016 = generateSchedule(CUP_DATA.seasons["2026_2027"].ageGroups["2016"].teams);

// Tausch von Hin- und Rückspielen für Paarungen, bei denen das Rückspiel zuerst terminiert / ausgetragen wurde
function swapHinUndRueckspiel(schedule, t1, t2) {
    const half = schedule.length / 2;
    for (let r = 0; r < half; r++) {
        const hinMatches = schedule[r].matches;
        const rueckMatches = schedule[r + half].matches;
        for (let i = 0; i < hinMatches.length; i++) {
            const [h, a] = hinMatches[i];
            if ((h === t1 && a === t2) || (h === t2 && a === t1)) {
                for (let j = 0; j < rueckMatches.length; j++) {
                    const [rh, ra] = rueckMatches[j];
                    if ((rh === t1 && ra === t2) || (rh === t2 && ra === t1)) {
                        hinMatches[i] = [rh, ra];
                        rueckMatches[j] = [h, a];
                        return;
                    }
                }
            }
        }
    }
}

// Teams, die das Heimrecht für Hin- und Rückrunde getauscht haben:
const SWAPPED_PAIRS_2016 = [
    ["DSC 99 Düsseldorf", "SC Velbert"],
    ["TSV Meerbusch", "SF Vorst"],
    ["DSC 99 Düsseldorf", "VfB Hilden"],
    ["FC Dönberg", "DSC 99 Düsseldorf"],
    ["ETB Essen", "TSV Meerbusch"],
    ["VfB Hilden", "GSG Duisburg"],
    ["VfB Hilden", "SC Velbert"],
    ["SC Velbert", "FC Dönberg"],
    ["ETB Essen", "SC Velbert"],
    ["ETB Essen", "GSG Duisburg"]
];

SWAPPED_PAIRS_2016.forEach(([t1, t2]) => swapHinUndRueckspiel(schedule2016, t1, t2));
CUP_DATA.seasons["2026_2027"].ageGroups["2016"].schedule = schedule2016;

// Teams (Jahrgang 2014), die das Heimrecht für Hin- und Rückrunde getauscht haben:
let schedule2014 = CUP_DATA.seasons["2026_2027"].ageGroups["2014"].schedule;
const SWAPPED_PAIRS_2014 = [
    ["SV Wersten 04", "SG Unterrath"],
    ["DSC Düsseldorf", "SV Straelen"],
    ["SV Wersten 04", "SF Vorst"],
    ["SF Vorst", "SV Straelen"]
];

SWAPPED_PAIRS_2014.forEach(([t1, t2]) => swapHinUndRueckspiel(schedule2014, t1, t2));

// Helper: Parse date and time into JavaScript Date
function parseMatchDateTime(dateStr, timeStr) {
    if (!dateStr) return null;
    let day, month, year;
    if (dateStr.includes('.')) {
        const parts = dateStr.split('.');
        day = parseInt(parts[0], 10);
        month = parseInt(parts[1], 10) - 1;
        year = parseInt(parts[2], 10);
    } else if (dateStr.includes('-')) {
        const parts = dateStr.split('-');
        year = parseInt(parts[0], 10);
        month = parseInt(parts[1], 10) - 1;
        day = parseInt(parts[2], 10);
    } else {
        return null;
    }
    let hours = 12;
    let minutes = 0;
    if (timeStr && timeStr.includes(':')) {
        const tParts = timeStr.split(':');
        hours = parseInt(tParts[0], 10) || 12;
        minutes = parseInt(tParts[1], 10) || 0;
    }
    return new Date(year, month, day, hours, minutes);
}

// Abgesetzte Spiele / Stornierungen / Testspiele (werden hier sofort gefiltert, falls Firestore noch alte Daten enthält)
const CANCELLED_MATCH_DATES = [
    "ETB Essen_GSG Duisburg",
    "TSV Meerbusch_DSC 99 Düsseldorf",
    "DSC 99 Düsseldorf_TSV Meerbusch",
    "SG Unterrath_DSC Düsseldorf", // 12.12.2026 ist Kreisliga A; Best of Cup Hinspiel wurde bereits am 04.10.2026 ausgetragen
    "SGS Essen_SGS Essen",
    "ETB Essen_VfB Hilden", // Nicht auf fussball.de / veralteter Eintrag vom 07.11.2026
    "SV Wersten 04_DSC Düsseldorf", // Nicht auf fussball.de / am 07.11.2026 spielten beide Teams Meisterschaftsspiele
    "DSC Düsseldorf_SV Wersten 04" // 06.03.2027 ist Kreisliga B; Best of Cup Hinspiel wurde bereits am 04.10.2026 ausgetragen (4:2)
];

// Manuelle Terminierungen eintragen
// Wird jetzt automatisch von Firebase Cloud Functions befüllt (Collection: match_dates)

// Global list of upcoming games across all seasons/age groups
const UPCOMING_GAMES = [
    {
        saison: "2025_2026",
        jahrgang: "2014",
        date: "2026-05-31",
        displayDate: "31.05.2026, 10:00",
        match: "SF Vorst vs SV Lohausen"
    },
    {
        saison: "2025_2026",
        jahrgang: "2014",
        date: "2026-06-14",
        displayDate: "14.06.2026, 15:00",
        match: "1. FC MG vs SV Lohausen"
    },
    {
        saison: "2026_2027",
        jahrgang: "2014",
        date: "2026-09-06",
        displayDate: "06.09.2026, 11:00",
        match: "SV Lohausen vs SF Vorst"
    }
];

// ==========================================
// Google Analytics 4 & Cookie Consent Banner
// ==========================================
const GA_MEASUREMENT_ID = "G-HGCM4M029D";

function loadGA4() {
    if (window.ga4Loaded) return;
    window.ga4Loaded = true;
    
    // Load gtag script
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
    
    // Initialize dataLayer and gtag
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID, {
        'anonymize_ip': true
    });
    console.log("GA4 Tracking (G-HGCM4M029D) aktiviert.");
}

function initCookieBanner() {
    const consent = localStorage.getItem("boc_cookie_consent");
    if (consent === "granted") {
        loadGA4();
        return;
    } else if (consent === "denied") {
        return;
    }
    
    // Create modern, unobtrusive glassmorphism banner
    const banner = document.createElement("div");
    banner.id = "boc-cookie-banner";
    banner.className = "boc-cookie-banner";
    banner.innerHTML = `
        <div class="boc-cookie-content">
            <div class="boc-cookie-title">🍪 Privatsphäre & weltweites Tracking</div>
            <p class="boc-cookie-text">
                Wir nutzen Google Analytics (GA4), um zu verstehen, wie Teams und Fußballfans aus Deutschland und der ganzen Welt unsere faire Jugendliga entdecken und nutzen. Hilf uns, den Best of Cup weiterentwickeln zu können!
            </p>
            <div class="boc-cookie-actions">
                <button id="boc-cookie-deny" class="boc-btn-deny">Nur Notwendige</button>
                <button id="boc-cookie-accept" class="boc-btn-accept">Akzeptieren</button>
            </div>
            <div class="boc-cookie-links">
                <a href="datenschutz.html">Datenschutz</a> | <a href="impressum.html">Impressum</a>
            </div>
        </div>
    `;
    document.body.appendChild(banner);
    
    const acceptBtn = document.getElementById("boc-cookie-accept");
    const denyBtn = document.getElementById("boc-cookie-deny");
    
    if (acceptBtn) {
        acceptBtn.addEventListener("click", () => {
            localStorage.setItem("boc_cookie_consent", "granted");
            banner.classList.add("fade-out");
            setTimeout(() => banner.remove(), 400);
            loadGA4();
        });
    }
    
    if (denyBtn) {
        denyBtn.addEventListener("click", () => {
            localStorage.setItem("boc_cookie_consent", "denied");
            banner.classList.add("fade-out");
            setTimeout(() => banner.remove(), 400);
        });
    }
}

// Auto-init when DOM is ready
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCookieBanner);
} else {
    initCookieBanner();
}
