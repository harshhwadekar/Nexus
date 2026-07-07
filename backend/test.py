import requests

print("Step 1: Import successful")

TMDB_API_KEY = "2afd22b6f64948f96942c01f0a434b62"
print("Step 2: API key loaded")

url = "https://api.themoviedb.org/3/search/movie"
params = {
    "api_key": TMDB_API_KEY,
    "query": "Inception",
    "language": "en-US"
}

print("Step 3: About to call TMDB API...")

try:
    response = requests.get(url, params=params)
    print(f"Step 4: Status code: {response.status_code}")
    
    data = response.json()
    print(f"Step 5: Found {data.get('total_results', 0)} results")
    
    for movie in data.get('results', [])[:3]:
        print(f"  - {movie.get('title')} ({movie.get('release_date', '')[:4]})")
    
    print("✅ All done!")
    
except Exception as e:
    print(f"❌ Error: {e}")

