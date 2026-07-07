
const searchInput = document.getElementById('searchInput');
const suggestions = document.getElementById('suggestions');
const results = document.getElementById('results');

let searchTimeout;

// Search suggestions (autocomplete)
searchInput.addEventListener('input', function() {
    clearTimeout(searchTimeout);
    const query = this.value.trim();
    
    if (query.length < 2) {
        suggestions.style.display = 'none';
        return;
    }
    
    searchTimeout = setTimeout(() => {
        fetchSuggestions(query);
    }, 300);
});

// Enter key = full search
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
                <div class="suggestion-item" onclick="selectSuggestion(${movie.id})">
                    <img src="${movie.poster || 'https://via.placeholder.com/40x60/333/666?text=No+Poster'}" alt="${movie.title}">
                    <div class="info">
                        <div class="title">${movie.title}</div>
                        <div class="year">${movie.year || 'N/A'}</div>
                    </div>
                </div>
            `).join('');
            
            suggestions.style.display = 'block';
        })
        .catch(() => {
            suggestions.style.display = 'none';
        });
}

function selectSuggestion(tmdbId) {
    suggestions.style.display = 'none';
    window.location.href = `/movie/${tmdbId}`;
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
        .catch(() => {
            results.innerHTML = '<div class="loading">Error searching. Try again.</div>';
        });
}

// If URL has ?q=... on load
const urlParams = new URLSearchParams(window.location.search);
const queryParam = urlParams.get('q');
if (queryParam) {
    searchInput.value = queryParam;
    performSearch(queryParam);
}

// Click outside closes suggestions
document.addEventListener('click', function(e) {
    if (!e.target.closest('.search-box')) {
        suggestions.style.display = 'none';
    }
});
