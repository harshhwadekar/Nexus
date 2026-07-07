from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import os
import sys

# Add backend to path so we can import modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from metadata import search_and_save, get_movie_from_db, search_movie

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)

# Serve frontend
@app.route('/')
def index():
    return send_from_directory('../frontend', 'index.html')

@app.route('/style.css')
def css():
    return send_from_directory('../frontend', 'style.css')

@app.route('/app.js')
def js():
    return send_from_directory('../frontend', 'app.js')

# API: Search suggestions (autocomplete)
@app.route('/api/suggest')
def suggest():
    query = request.args.get('q', '')
    if len(query) < 2:
        return jsonify([])
    
    # Search TMDB and return results
    results = search_movie(query)
    suggestions = []
    for movie in results[:8]:
        suggestions.append({
            'id': movie.get('id'),
            'title': movie.get('title'),
            'year': movie.get('release_date', '')[:4] if movie.get('release_date') else None,
            'poster': f"https://image.tmdb.org/t/p/w92{movie.get('poster_path')}" if movie.get('poster_path') else None
        })
    return jsonify(suggestions)

# API: Full search
@app.route('/api/search')
def search():
    query = request.args.get('q', '')
    if not query:
        return jsonify([])
    
    results = search_and_save(query)
    return jsonify(results)

# API: Movie details
@app.route('/api/movie/<int:tmdb_id>')
def movie_details(tmdb_id):
    movie = get_movie_from_db(tmdb_id)
    if movie:
        return jsonify(movie)
    return jsonify({'error': 'Movie not found'}), 404

# API: Movie page (frontend)
@app.route('/movie/<int:tmdb_id>')
def movie_page(tmdb_id):
    return send_from_directory('../frontend', 'index.html')

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)
