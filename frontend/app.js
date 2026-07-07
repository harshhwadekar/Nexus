const searchInput = document.getElementById('searchInput');
const suggestions = document.getElementById('suggestions');
const results = document.getElementById('results');
let searchTimeout;

// Search suggestions
searchInput.addEventListener('input', function() {
    clearTimeout(searchTimeout);
    const query = this.value.trim();
    if (query.length < 2) {
        suggestions.style.display = 'none';
        return;
    }
    searchTimeout = setTimeout(() => fetchSuggestions(query), 300);
});

searchInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        const query = this.value.trim();
        if (query.length > 0) {
            suggestions.style.display = 'none';
            performSearch(query);
        }
    }
});

function fetchSuggestions(query) {
    fetch(`/api/suggest?q=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
            if (data.length === 0) {
                suggestions.style.display = 'none';
                return;
            }
            suggestions.innerHTML = data.map(movie => `
                <div class="suggestion-item" onclick="window.location.href='/movie/${movie.id}'">
                    <img src="${movie.poster || 'https://via.placeholder.com/40x60/333/666?text=No+Poster'}" alt="${movie.title}">
                    <div class="info">
                        <div class="title">${movie.title}</div>
                        <div class="year">${movie.year || 'N/A'}</div>
                    </div>
                </div>
            `).join('');
            suggestions.style.display = 'block';
        })
        .catch(() => suggestions.style.display = 'none');
}

function performSearch(query) {
    results.innerHTML = '<div class="loading">Searching...</div>';
    fetch(`/api/search?q=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
            if (data.length === 0) {
                results.innerHTML = '<div class="loading">No movies found.</div>';
                return;
            }
            results.innerHTML = data.map(movie => `
                <div class="movie-card" onclick="window.location.href='/movie/${movie.id}'">
                    <img src="${movie.poster || 'https://via.placeholder.com/180x270/333/666?text=No+Poster'}" alt="${movie.title}">
                    <div class="info">
                        <div class="title">${movie.title}</div>
                        <div class="year">${movie.year || 'N/A'}</div>
                    </div>
                </div>
            `).join('');
        })
        .catch(() => results.innerHTML = '<div class="loading">Error searching.</div>');
}

// Load movie detail from URL
function loadMovieFromURL() {
    const path = window.location.pathname;
    const match = path.match(/\/movie\/(\d+)/);
    if (match) {
        const tmdbId = match[1];
        document.getElementById('results').innerHTML = '<div class="loading">Loading movie...</div>';
        fetch(`/api/movie/${tmdbId}`)
            .then(res => res.json())
            .then(movie => {
                if (movie.error) {
                    document.getElementById('results').innerHTML = '<div class="loading">Movie not found.</div>';
                    return;
                }
                const posterUrl = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://via.placeholder.com/300x450/333/666?text=No+Poster';
                document.getElementById('results').innerHTML = `
                    <div class="detail-container">
                        <div class="detail-poster"><img src="${posterUrl}" alt="${movie.title}"></div>
                        <div class="detail-info">
                            <h1>${movie.title} (${movie.year || 'N/A'})</h1>
                            <div class="detail-rating">⭐ ${movie.rating || 'N/A'}/10</div>
                            <p class="detail-synopsis">${movie.synopsis || 'No synopsis available.'}</p>
                            <div class="detail-actions">
                                <button class="btn-watch" onclick="alert('Watch: ${movie.tmdb_id}')">▶ Watch Now</button>
                                <button class="btn-download" onclick="alert('Download: ${movie.tmdb_id}')">⬇ Download</button>
                            </div>
                            <div class="detail-quality">
                                <label>Quality:</label>
                                <select id="qualitySelect"><option value="720p">720p</option><option value="1080p">1080p</option></select>
                            </div>
                        </div>
                    </div>
                `;
            })
            .catch(() => document.getElementById('results').innerHTML = '<div class="loading">Error loading movie.</div>');
    }
}

// Run on page load
loadMovieFromURL();
console.log('✅ Nexus loaded');
