from flask import Flask, request, jsonify
from gemini import extract_data

app = Flask(__name__)

@app.route("/")
def home():
    return "Python API Running"

@app.route("/extract", methods=["POST"])
def extract():

    if "file" not in request.files:
        return jsonify({
            "status": 400,
            "message": "No file uploaded"
        }), 400

    file = request.files["file"]

    try:

        result = extract_data(file)

        return jsonify({
            "status": 200,
            "message": "Extraction Successful",
            "data": result
        })

    except Exception as e:

        return jsonify({
            "status": 500,
            "message": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=8000)