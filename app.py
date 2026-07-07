from flask import Flask, jsonify

# Create the Flask app
app = Flask(__name__)

# Home route - test if server is running
@app.route('/')
def home():
    return '🚀 Nexus is running!'

# API test route - returns JSON
@app.route('/api/ping')
def ping():
    return jsonify({
        'status': 'ok',
        'message': 'Nexus backend is live!'
    })

# Run the server
if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)
