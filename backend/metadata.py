import requests
import sqlite3

TMDB_API_KEY = "2afd22b6f64948f96942c01f0a434b62"
TMDB_BASE = "https://api.themoviedb.org/3"
TMDB_IMAGE = "https://image.tmdb.org/t/p/w500"

DB_PATH = "nexus.db"

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def search_movie(query):
    url = f"{TMDB_BASE}/search/movie"
    params = {
        "api_key": TMDB_API_KEY,
        "query": query,
        "language": "en-US"
    }
    response = requests.get(url, params=params)
    if response.status_code != 200:
        print(f"TMDB API error: {response.status_code}")
        return []
    data = response.json()
    return data.get("results", [])

def save_movie_to_db(movie_data):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT OR REPLACE INTO movies 
        (tmdb_id, title, year, synopsis, poster_path, backdrop_path, rating, imdb_id, popularity)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        movie_data.get('id'),
        movie_data.get('title'),
        movie_data.get('release_date', '')[:4] if movie_data.get('release_date') else None,
        movie_data.get('overview'),
        movie_data.get('poster_path'),
        movie_data.get('backdrop_path'),
        movie_data.get('vote_average'),
        movie_data.get('imdb_id'),
        movie_data.get('popularity')
    ))
    conn.commit()
    conn.close()
    return True

def search_and_save(query):
    results = search_movie(query)
    saved_movies = []
    for movie in results[:10]:
        save_movie_to_db(movie)
        saved_movies.append({
            'id': movie.get('id'),
            'title': movie.get('title'),
            'year': movie.get('release_date', '')[:4] if movie.get('release_date') else None,
            'poster': f"{TMDB_IMAGE}{movie.get('poster_path')}" if movie.get('poster_path') else None,
            'rating': movie.get('vote_average')
        })
    return saved_movies

def get_movie_from_db(tmdb_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM movies WHERE tmdb_id = ?', (tmdb_id,))
    movie = cursor.fetchone()
    conn.close()
    if movie:
        return dict(movie)
    return None

def get_movie_details(tmdb_id):
    """Get full movie details from TMDB by ID"""
    url = f"{TMDB_BASE}/movie/{tmdb_id}"
    params = {
        "api_key": TMDB_API_KEY,
        "language": "en-US"
    }
    response = requests.get(url, params=params)
    if response.status_code != 200:
        print(f"TMDB API error: {response.status_code}")
        return None
    return response.json()

if __name__ == "__main__":
    print("Testing TMDB integration...")
    results = search_movie("Inception")
    if results:
        print(f"✅ Found {len(results)} results")
        print(f"   First: {results[0]['title']} ({results[0].get('release_date', '')[:4]})")
    else:
        print("❌ No results")
    
    print("\nSaving to database...")
    saved = search_and_save("Batman")
    print(f"✅ Saved {len(saved)} movies")
    
    if saved:
        movie = get_movie_from_db(saved[0]['id'])
        if movie:
            print(f"✅ Retrieved: {movie['title']} ({movie['year']})")
