// =========================
// 1. HTML ELEMENTS
// =========================

const pickBtn = document.getElementById("pickBtn");
const result = document.getElementById("result");

const classicMode = document.getElementById("classicMode");

const saveBtn = document.getElementById("saveBtn");

// Family Guy uses a generic legal website button.
// This supports the new index.html button ID.
// It also falls back to paramountBtn just in case an old index is still loaded.
const watchBtn =
	document.getElementById("watchBtn") ||
	document.getElementById("paramountBtn");

const favoritesList = document.getElementById("favoritesList");
const recentList = document.getElementById("recentList");

const sortRatingBtn = document.getElementById("sortRatingBtn");
const sortSeasonBtn = document.getElementById("sortSeasonBtn");

const allEpisodesList = document.getElementById("allEpisodesList");

const episodeSearchInput = document.getElementById("episodeSearchInput");
const seasonFilterSelect = document.getElementById("seasonFilterSelect");
const clearFiltersBtn = document.getElementById("clearFiltersBtn");

const episodeCountText = document.getElementById("episodeCountText");


const LEGAL_SEASON_PAGE_URL_TEMPLATE =
	"{base}/film/family-guy-season-{season}-{seasonPageId}/";


// =========================
// 2. WATCH LINK SETTINGS
// =========================

// IMPORTANT:
// This app does NOT use Google Drive links.
// Each normal episode opens the legal season page for that episode's season.

// Put the exact season page URLs here.
// These should be the full URLs, not just the website homepage.

const LEGAL_SEASON_PAGE_URLS = {
	1: "https://fmoviess.org/film/family-guy-season-1-9383/",
	2: "https://fmoviess.org/film/family-guy-season-2-9384/",
	3: "https://fmoviess.org/film/family-guy-season-3-9385/",
	4: "https://fmoviess.org/film/family-guy-season-4-9386/",
	5: "https://fmoviess.org/film/family-guy-season-5-9387/",
	6: "https://fmoviess.org/film/family-guy-season-6-9388/",
	7: "https://fmoviess.org/film/family-guy-season-7-9389/",
	8: "https://fmoviess.org/film/family-guy-season-8-9390/",
	9: "https://fmoviess.org/film/family-guy-season-9-9391/",
	10: "https://fmoviess.org/film/family-guy-season-10-9392/",
	11: "https://fmoviess.org/film/family-guy-season-11-9393/",
	12: "https://fmoviess.org/film/family-guy-season-12-9394/",
	13: "https://fmoviess.org/film/family-guy-season-13-9395/",
	14: "https://fmoviess.org/film/family-guy-season-14-9396/",
	15: "https://fmoviess.org/film/family-guy-season-15-9397/",
	16: "https://fmoviess.org/film/family-guy-season-16-9398/",
	17: "https://fmoviess.org/film/family-guy-season-17-9399/",
	18: "https://fmoviess.org/film/family-guy-season-18-9400/",
	19: "https://fmoviess.org/film/family-guy-season-19-9401/",
	20: "https://fmoviess.org/film/family-guy-season-20-9402/",
	21: "https://fmoviess.org/film/family-guy-season-21-9403/",
	22: "https://fmoviess.org/film/family-guy-season-22-9404/",
	23: "https://fmoviess.org/film/family-guy-season-23-9405/"
};


// Optional pages for specials and movies.
// Leave blank unless the website has specific pages for them.

const LEGAL_SPECIALS_PAGE_URL = "";
const LEGAL_MOVIES_PAGE_URL = "";


// Optional fallback homepage.
// Leave blank unless you want unmatched items to open the main website.

const LEGAL_WATCH_SITE_HOME = "";


// =========================
// 3. EPISODE DATA SOURCES
// =========================

// Main Family Guy TVMaze show.
// This URL includes normal episodes AND TVMaze specials.
const FAMILY_GUY_TVMAZE_URL =
	"https://api.tvmaze.com/shows/84/episodes?specials=1";

// Separate Family Guy Hulu Exclusives TVMaze show.
// These are treated as specials inside this app.
const FAMILY_GUY_HULU_SPECIALS_TVMAZE_URL =
	"https://api.tvmaze.com/shows/80348/episodes?specials=1";

// Future unaired episodes can appear in TVMaze.
// Keep this false so roulette only picks episodes/specials that should exist already.
const INCLUDE_UNAIRED_TVMAZE_EPISODES = false;

// Manual movie / feature-length entries.
// These are not tied to Google Drive.
// Later, add watchUrl if the legal website has direct links.
const MANUAL_SPECIALS_AND_MOVIES = [{
	id: "movie-stewie-griffin-the-untold-story",
	type: "movie",
	season: null,
	number: null,
	name: "Stewie Griffin: The Untold Story",
	airdate: "2005-09-27",
	runtime: 88,
	watchUrl: "",
	websiteSlug: "stewie-griffin-the-untold-story",
	source: "manual"
}];


// =========================
// 4. APP STATE
// =========================

let episodes = [];
let currentEpisode = null;

let favorites =
	JSON.parse(localStorage.getItem("familyGuyFavorites")) || [];

let recentEpisodes =
	JSON.parse(localStorage.getItem("familyGuyRecentEpisodes")) || [];


// =========================
// 5. EVENT LISTENERS
// =========================

pickBtn.addEventListener("click", pickEpisode);

saveBtn.addEventListener("click", saveFavorite);

watchBtn.addEventListener("click", openCurrentEpisode);

sortRatingBtn.addEventListener("click", sortFavoritesByRating);

sortSeasonBtn.addEventListener("click", sortFavoritesBySeason);

episodeSearchInput.addEventListener("input", renderEpisodeLibrary);

seasonFilterSelect.addEventListener("change", renderEpisodeLibrary);

clearFiltersBtn.addEventListener("click", clearFilters);


// =========================
// 6. RANDOM EPISODE PICKER
// =========================

function pickEpisode() {

	if (episodes.length === 0) {
		result.innerHTML = "Loading episodes...";
		return;
	}

	let availableEpisodes = episodes;

	if (classicMode.checked) {
		availableEpisodes =
			episodes.filter(function(episode) {
				return episode.type === "episode" &&
					episode.season >= 1 &&
					episode.season <= 8;
			});
	}

	if (availableEpisodes.length === 0) {
		result.innerHTML = "No episodes found.";
		return;
	}

	const randomIndex =
		Math.floor(Math.random() * availableEpisodes.length);

	const episode = availableEpisodes[randomIndex];

	selectEpisode(episode);
}


// =========================
// 7. SELECT EPISODE
// =========================

function selectEpisode(episode) {

	currentEpisode = episode;

	result.innerHTML = `
		<div>
			${createEpisodeTypeTagHtml(episode)}

			<div>
				${escapeHtml(getEpisodeLabel(episode))}
			</div>

			<br>

			<strong>
				${escapeHtml(cleanTitle(episode.name))}
			</strong>
		</div>
	`;

	watchBtn.textContent =
		`Open ${getOpenButtonLabel(episode)}`;

	addRecentEpisode(episode);

	scrollToTopSmooth();
}


// =========================
// 8. OPEN CURRENT EPISODE
// =========================

function openCurrentEpisode() {

	if (!currentEpisode) {

		result.innerHTML =
			"Pick an episode first.";

		return;
	}

	openEpisodeLink(currentEpisode);
}

function openEpisodeLink(episode) {

	const watchUrl =
		getEpisodeWatchUrl(episode);

	if (!watchUrl) {

		result.innerHTML = `
			<div>
				<strong>
					Watch link not connected yet.
				</strong>

				<br><br>

				Later, plug your legal Family Guy website into
				the watch settings at the top of script.js.

				<br><br>

				Selected:
				${escapeHtml(cleanTitle(episode.name))}
			</div>
		`;

		scrollToTopSmooth();

		return;
	}

	window.location.href = watchUrl;
}

function getEpisodeWatchUrl(episode) {

	if (episode.watchUrl && episode.watchUrl.trim() !== "") {
		return normalizeExternalUrl(episode.watchUrl);
	}

	if (episode.type === "episode" && episode.season !== null) {

		const seasonUrl =
			LEGAL_SEASON_PAGE_URLS[Number(episode.season)];

		if (seasonUrl && seasonUrl.trim() !== "") {
			return normalizeExternalUrl(seasonUrl);
		}
	}

	if (episode.type === "special" && LEGAL_SPECIALS_PAGE_URL.trim() !== "") {
		return normalizeExternalUrl(LEGAL_SPECIALS_PAGE_URL);
	}

	if (episode.type === "movie" && LEGAL_MOVIES_PAGE_URL.trim() !== "") {
		return normalizeExternalUrl(LEGAL_MOVIES_PAGE_URL);
	}

	if (LEGAL_WATCH_SITE_HOME.trim() !== "") {
		return normalizeExternalUrl(LEGAL_WATCH_SITE_HOME);
	}

	return "";
}

function fillWatchUrlTemplate(template, episode) {

	return template
		.replace(/\{season\}/g, encodeURIComponent(episode.season || ""))
		.replace(/\{episode\}/g, encodeURIComponent(episode.number || ""))
		.replace(/\{number\}/g, encodeURIComponent(episode.number || ""))
		.replace(/\{title\}/g, encodeURIComponent(cleanTitle(episode.name)))
		.replace(/\{slug\}/g, encodeURIComponent(episode.websiteSlug || createSlug(episode.name)))
		.replace(/\{id\}/g, encodeURIComponent(episode.id))
		.replace(/\{type\}/g, encodeURIComponent(episode.type));
}

function getEpisodeSearchQuery(episode) {

	if (episode.type === "episode") {
		return `Family Guy Season ${episode.season} Episode ${episode.number} ${cleanTitle(episode.name)}`;
	}

	return `Family Guy ${cleanTitle(episode.name)}`;
}


// =========================
// 9. FAVORITES
// =========================

function saveFavorite() {

	if (!currentEpisode) {

		result.innerHTML =
			"Pick an episode first.";

		return;
	}

	const alreadySaved =
		favorites.some(function(episode) {
			return episode.id === currentEpisode.id;
		});

	if (alreadySaved) {

		result.innerHTML =
			"This episode is already saved.";

		return;
	}

	favorites.push({
		id: currentEpisode.id,
		type: currentEpisode.type,
		name: currentEpisode.name,
		season: currentEpisode.season,
		number: currentEpisode.number,
		airdate: currentEpisode.airdate,
		runtime: currentEpisode.runtime,
		watchUrl: currentEpisode.watchUrl || "",
		websiteSlug: currentEpisode.websiteSlug || "",
		source: currentEpisode.source || "",
		rating: 0,
		goat: false
	});

	saveFavorites();

	renderFavorites();
}


// =========================
// 10. RENDER FAVORITES
// =========================

function renderFavorites() {

	favoritesList.innerHTML = "";

	if (favorites.length === 0) {

		favoritesList.innerHTML = `
			<div class="recent-card">
				No favorites yet.
			</div>
		`;

		return;
	}

	favorites.forEach(function(episode, index) {

		const card =
			document.createElement("div");

		card.className = "favorite-card";

		card.innerHTML = `
			${createEpisodeTypeTagHtml(episode)}

			<h3>
				${escapeHtml(cleanTitle(episode.name))}
			</h3>

			<p>
				${escapeHtml(getEpisodeLabel(episode))}
			</p>

			<div class="stars">
				${createStarButtons(episode, index)}
			</div>

			<button
				class="goat-btn ${episode.goat ? "goat-active" : ""}"
				onclick="toggleGoat(${index})"
			>
				GOAT
			</button>

			<div class="favorite-actions">

				<button
					class="open-fav-btn"
					onclick="openFavorite(${index})"
				>
					Open
				</button>

				<button
					class="remove-btn"
					onclick="removeFavorite(${index})"
				>
					Remove
				</button>

			</div>
		`;

		favoritesList.appendChild(card);
	});
}


// =========================
// 11. STAR BUTTONS
// =========================

function createStarButtons(episode, index) {

	return [1, 2, 3, 4, 5]
		.map(function(number) {

			const star =
				number <= episode.rating ?
				"⭐" :
				"☆";

			return `
				<button
					onclick="rateEpisode(${index}, ${number})"
				>
					${star}
				</button>
			`;

		})
		.join("");
}


// =========================
// 12. FAVORITE ACTIONS
// =========================

function openFavorite(index) {

	const episode = favorites[index];

	if (!episode) {
		return;
	}

	openEpisodeLink(episode);
}

function removeFavorite(index) {

	favorites.splice(index, 1);

	saveFavorites();

	renderFavorites();
}

function rateEpisode(index, rating) {

	favorites[index].rating = rating;

	saveFavorites();

	renderFavorites();
}

function toggleGoat(index) {

	favorites[index].goat = !favorites[index].goat;

	saveFavorites();

	renderFavorites();
}

function saveFavorites() {

	localStorage.setItem(
		"familyGuyFavorites",
		JSON.stringify(favorites)
	);
}


// =========================
// 13. RECENT EPISODES
// =========================

function addRecentEpisode(episode) {

	recentEpisodes =
		recentEpisodes.filter(function(item) {
			return item.id !== episode.id;
		});

	recentEpisodes.unshift({
		id: episode.id,
		type: episode.type,
		name: episode.name,
		season: episode.season,
		number: episode.number,
		airdate: episode.airdate,
		runtime: episode.runtime,
		watchUrl: episode.watchUrl || "",
		websiteSlug: episode.websiteSlug || "",
		source: episode.source || ""
	});

	recentEpisodes =
		recentEpisodes.slice(0, 10);

	saveRecentEpisodes();

	renderRecentEpisodes();
}

function renderRecentEpisodes() {

	recentList.innerHTML = "";

	if (recentEpisodes.length === 0) {

		recentList.innerHTML = `
			<div class="recent-card">
				No recently picked episodes.
			</div>
		`;

		return;
	}

	recentEpisodes.forEach(function(episode) {

		const card =
			document.createElement("div");

		card.className = "recent-card";

		card.innerHTML = `
			${createEpisodeTypeTagHtml(episode)}

			<strong>
				${escapeHtml(cleanTitle(episode.name))}
			</strong>

			<br><br>

			${escapeHtml(getEpisodeLabel(episode))}
		`;

		card.addEventListener(
			"click",
			function() {

				card.classList.add("tap-bounce");

				setTimeout(function() {
					card.classList.remove("tap-bounce");
				}, 250);

				selectEpisode(episode);
			}
		);

		recentList.appendChild(card);
	});
}

function saveRecentEpisodes() {

	localStorage.setItem(
		"familyGuyRecentEpisodes",
		JSON.stringify(recentEpisodes)
	);
}


// =========================
// 14. SORT FAVORITES
// =========================

function sortFavoritesByRating() {

	favorites.sort(function(a, b) {

		if (b.goat !== a.goat) {
			return Number(b.goat) - Number(a.goat);
		}

		return b.rating - a.rating;
	});

	saveFavorites();

	renderFavorites();
}

function sortFavoritesBySeason() {

	favorites.sort(compareEpisodes);

	saveFavorites();

	renderFavorites();
}


// =========================
// 15. LOAD FAMILY GUY EPISODES
// =========================

async function loadFamilyGuyEpisodes() {

	result.innerHTML =
		"Loading Family Guy episodes...";

	try {

		const mainEpisodesPromise =
			fetchTvmazeEpisodes(
				FAMILY_GUY_TVMAZE_URL,
				"main"
			);

		const huluSpecialsPromise =
			fetchTvmazeEpisodes(
				FAMILY_GUY_HULU_SPECIALS_TVMAZE_URL,
				"hulu-special"
			);

		const results =
			await Promise.allSettled([
				mainEpisodesPromise,
				huluSpecialsPromise
			]);

		const loadedItems = [];

		results.forEach(function(item) {

			if (item.status === "fulfilled") {
				loadedItems.push(...item.value);
			}
		});

		episodes =
			mergeAndSortEpisodeItems([
				...loadedItems,
				...MANUAL_SPECIALS_AND_MOVIES
			]);

		if (episodes.length === 0) {
			throw new Error("No Family Guy episodes loaded.");
		}

		buildSeasonFilter();

		renderEpisodeLibrary();

		result.innerHTML =
			"Pick an episode to get started.";

		console.log(
			"Family Guy items loaded:",
			episodes
		);

	} catch (error) {

		console.error(error);

		result.innerHTML =
			"Could not load Family Guy episodes. Check internet connection or TVMaze access.";
	}
}

async function fetchTvmazeEpisodes(url, sourceType) {

	const response =
		await fetch(url);

	if (!response.ok) {
		throw new Error(`TVMaze request failed: ${url}`);
	}

	const tvmazeEpisodes =
		await response.json();

	return tvmazeEpisodes
		.filter(shouldIncludeTvmazeEpisode)
		.map(function(item) {
			return mapTvmazeEpisode(item, sourceType);
		});
}

function shouldIncludeTvmazeEpisode(item) {

	if (INCLUDE_UNAIRED_TVMAZE_EPISODES) {
		return true;
	}

	if (!item.airdate) {
		return true;
	}

	return item.airdate <= getTodayIsoDate();
}

function mapTvmazeEpisode(item, sourceType) {

	const isHuluSpecial =
		sourceType === "hulu-special";

	const isTvmazeSpecial =
		item.number === null ||
		item.number === undefined;

	const episodeType =
		isHuluSpecial || isTvmazeSpecial ?
		"special" :
		"episode";

	const name =
		item.name || "Untitled";

	const runtime =
		Number(item.runtime) || null;

	return {
		id: `${sourceType}-tvmaze-${item.id}`,
		type: episodeType,
		season: Number(item.season) || null,
		number: Number(item.number) || null,
		name: name,
		airdate: item.airdate || "",
		runtime: runtime,
		isFeatureLength: runtime !== null && runtime > 30,
		watchUrl: "",
		websiteSlug: createSlug(name),
		tvmazeUrl: item.url || "",
		source: sourceType
	};
}

function mergeAndSortEpisodeItems(items) {

	const seenIds = new Set();
	const seenTitleTypes = new Set();

	const merged = [];

	items.forEach(function(item) {

		const normalizedItem =
			normalizeEpisodeItem(item);

		const titleTypeKey =
			`${normalizedItem.type}-${normalizeTitleKey(normalizedItem.name)}`;

		if (seenIds.has(normalizedItem.id)) {
			return;
		}

		if (seenTitleTypes.has(titleTypeKey)) {
			return;
		}

		seenIds.add(normalizedItem.id);
		seenTitleTypes.add(titleTypeKey);

		merged.push(normalizedItem);
	});

	merged.sort(compareEpisodes);

	return merged;
}

function normalizeEpisodeItem(item) {

	const type =
		item.type || "episode";

	const name =
		item.name || "Untitled";

	const season =
		item.season === null ||
		item.season === undefined ||
		item.season === "" ?
		null :
		Number(item.season);

	const number =
		item.number === null ||
		item.number === undefined ||
		item.number === "" ?
		null :
		Number(item.number);

	const runtime =
		item.runtime === null ||
		item.runtime === undefined ||
		item.runtime === "" ?
		null :
		Number(item.runtime);

	return {
		id: item.id || `${type}-${createSlug(name)}`,
		type: type,
		season: season,
		number: number,
		name: name,
		airdate: item.airdate || "",
		runtime: runtime,
		isFeatureLength: item.isFeatureLength ||
			(runtime !== null && runtime > 30),
		watchUrl: item.watchUrl || "",
		websiteSlug: item.websiteSlug || createSlug(name),
		tvmazeUrl: item.tvmazeUrl || "",
		source: item.source || ""
	};
}


// =========================
// 16. BUILD SEASON FILTER
// =========================

function buildSeasonFilter() {

	seasonFilterSelect.innerHTML = `
		<option value="all">All Seasons</option>
	`;

	const seasons = [
		...new Set(
			episodes
			.filter(function(episode) {
				return episode.type === "episode" &&
					episode.season !== null;
			})
			.map(function(episode) {
				return episode.season;
			})
		)
	];

	seasons.sort(function(a, b) {
		return a - b;
	});

	seasons.forEach(function(season) {

		const option =
			document.createElement("option");

		option.value =
			`season-${season}`;

		option.textContent =
			`Season ${season}`;

		seasonFilterSelect.appendChild(option);
	});

	const hasSpecials =
		episodes.some(function(episode) {
			return episode.type === "special";
		});

	const hasMovies =
		episodes.some(function(episode) {
			return episode.type === "movie";
		});

	if (hasSpecials) {

		const option =
			document.createElement("option");

		option.value = "specials";
		option.textContent = "Specials";

		seasonFilterSelect.appendChild(option);
	}

	if (hasMovies) {

		const option =
			document.createElement("option");

		option.value = "movies";
		option.textContent = "Movies / Features";

		seasonFilterSelect.appendChild(option);
	}
}


// =========================
// 17. RENDER EPISODE LIBRARY
// =========================

function renderEpisodeLibrary() {

	allEpisodesList.innerHTML = "";

	const searchValue =
		episodeSearchInput.value
		.toLowerCase()
		.trim();

	const selectedFilter =
		seasonFilterSelect.value;

	let filteredEpisodes =
		episodes.filter(function(episode) {

			const searchableText = [
					episode.name,
					getEpisodeLabel(episode),
					episode.type,
					episode.airdate
				]
				.join(" ")
				.toLowerCase();

			const matchesSearch =
				searchableText.includes(searchValue);

			const matchesFilter =
				doesEpisodeMatchFilter(
					episode,
					selectedFilter
				);

			return matchesSearch && matchesFilter;
		});

	filteredEpisodes.sort(compareEpisodes);

	episodeCountText.textContent =
		`${filteredEpisodes.length} items`;

	filteredEpisodes.forEach(function(episode) {

		const card =
			document.createElement("div");

		card.className = "library-card";

		card.innerHTML = `
			${createEpisodeTypeTagHtml(episode)}

			<h3>
				${escapeHtml(cleanTitle(episode.name))}
			</h3>

			<p>
				${escapeHtml(getEpisodeLabel(episode))}
			</p>

			<div class="library-actions-row">

				<button
					class="library-open-btn"
				>
					Open
				</button>

				<button
					class="remove-btn"
				>
					Select
				</button>

			</div>
		`;

		const buttons =
			card.querySelectorAll("button");

		const openButton = buttons[0];

		const selectButton = buttons[1];

		openButton.addEventListener(
			"click",
			function() {
				openEpisodeLink(episode);
			}
		);

		selectButton.addEventListener(
			"click",
			function() {
				selectEpisode(episode);
			}
		);

		allEpisodesList.appendChild(card);
	});
}

function doesEpisodeMatchFilter(episode, selectedFilter) {

	if (selectedFilter === "all") {
		return true;
	}

	if (selectedFilter === "specials") {
		return episode.type === "special";
	}

	if (selectedFilter === "movies") {
		return episode.type === "movie";
	}

	if (selectedFilter.startsWith("season-")) {

		const selectedSeason =
			Number(selectedFilter.replace("season-", ""));

		return episode.type === "episode" &&
			episode.season === selectedSeason;
	}

	return true;
}


// =========================
// 18. CLEAR FILTERS
// =========================

function clearFilters() {

	episodeSearchInput.value = "";

	seasonFilterSelect.value = "all";

	renderEpisodeLibrary();
}


// =========================
// 19. DISPLAY HELPERS
// =========================

function createEpisodeTypeTagHtml(episode) {

	if (episode.type === "movie") {
		return `
			<div class="movie-tag">
				Movie / Feature
			</div>
		`;
	}

	if (episode.type === "special") {
		return `
			<div class="special-tag">
				Special
			</div>
		`;
	}

	if (episode.isFeatureLength) {
		return `
			<div class="episode-type-tag">
				Feature-Length Episode
			</div>
		`;
	}

	return "";
}

function getEpisodeLabel(episode) {

	if (episode.type === "movie") {

		if (episode.airdate) {
			return `Movie / Feature • ${episode.airdate}`;
		}

		return "Movie / Feature";
	}

	if (episode.type === "special") {

		let label = "Special";

		if (episode.season !== null) {
			label += ` • Season ${episode.season}`;
		}

		if (episode.number !== null) {
			label += `, Episode ${episode.number}`;
		}

		if (episode.airdate) {
			label += ` • ${episode.airdate}`;
		}

		return label;
	}

	let label =
		`Season ${episode.season}, Episode ${episode.number}`;

	if (episode.airdate) {
		label += ` • ${episode.airdate}`;
	}

	return label;
}

function getOpenButtonLabel(episode) {

	if (episode.type === "movie") {
		return "Movie";
	}

	if (episode.type === "special") {
		return "Special";
	}

	return `Season ${episode.season}`;
}

function getShortEpisodeLabel(episode) {

	if (episode.type === "movie") {
		return "Movie";
	}

	if (episode.type === "special") {
		return "Special";
	}

	return `S${episode.season}E${episode.number}`;
}

function compareEpisodes(a, b) {

	const typeOrder = {
		episode: 1,
		special: 2,
		movie: 3
	};

	const aTypeOrder =
		typeOrder[a.type] || 99;

	const bTypeOrder =
		typeOrder[b.type] || 99;

	if (aTypeOrder !== bTypeOrder) {
		return aTypeOrder - bTypeOrder;
	}

	const aSeason =
		a.season === null ||
		a.season === undefined ?
		9999 :
		Number(a.season);

	const bSeason =
		b.season === null ||
		b.season === undefined ?
		9999 :
		Number(b.season);

	if (aSeason !== bSeason) {
		return aSeason - bSeason;
	}

	const aNumber =
		a.number === null ||
		a.number === undefined ?
		9999 :
		Number(a.number);

	const bNumber =
		b.number === null ||
		b.number === undefined ?
		9999 :
		Number(b.number);

	if (aNumber !== bNumber) {
		return aNumber - bNumber;
	}

	return cleanTitle(a.name)
		.localeCompare(cleanTitle(b.name));
}


// =========================
// 20. GENERAL HELPERS
// =========================

function cleanTitle(title) {

	return String(title || "")
		.replace(/"/g, "")
		.trim();
}

function createSlug(text) {

	return String(text || "")
		.toLowerCase()
		.trim()
		.replace(/&/g, "and")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

function normalizeTitleKey(title) {

	return createSlug(
		cleanTitle(title)
	);
}

function normalizeExternalUrl(url) {

	const trimmedUrl =
		String(url || "").trim();

	if (trimmedUrl === "") {
		return "";
	}

	if (/^https?:\/\//i.test(trimmedUrl)) {
		return trimmedUrl;
	}

	return `https://${trimmedUrl}`;
}

function escapeHtml(value) {

	return String(value || "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#039;");
}

function getTodayIsoDate() {

	const today =
		new Date();

	const year =
		today.getFullYear();

	const month =
		String(today.getMonth() + 1)
		.padStart(2, "0");

	const day =
		String(today.getDate())
		.padStart(2, "0");

	return `${year}-${month}-${day}`;
}

function scrollToTopSmooth() {

	window.scrollTo({
		top: 0,
		behavior: "smooth"
	});
}


// =========================
// 21. START APP
// =========================

renderFavorites();

renderRecentEpisodes();

loadFamilyGuyEpisodes();