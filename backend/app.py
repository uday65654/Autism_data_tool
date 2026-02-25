from flask import Flask, jsonify
from flask_cors import CORS
import analysis

app = Flask(__name__)
# Enable CORS for the frontend to access API
CORS(app)

@app.route('/api/overview', methods=['GET'])
def overview():
    try:
        data = analysis.get_overview_data()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/feature_selection', methods=['GET'])
def feature_selection():
    try:
        data = analysis.get_feature_selection_data()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/regression', methods=['GET'])
def regression():
    try:
        data = analysis.get_regression_data()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/explore', methods=['POST'])
def explore():
    try:
        req_data = request.json
        x_col = req_data.get('x_col')
        y_col = req_data.get('y_col')
        agg_func = req_data.get('agg_func', 'count')
        
        if not x_col or not y_col:
            return jsonify({'error': 'Missing x_col or y_col'}), 400
            
        data = analysis.get_dynamic_exploration_data(x_col, y_col, agg_func)
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/feature_defaults', methods=['GET'])
def feature_defaults():
    try:
        data = analysis.get_feature_defaults()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        req_data = request.json
        model_name = req_data.get('model_name')
        input_data = req_data.get('input_data')
        
        if not model_name or not input_data:
            return jsonify({'error': 'Missing model_name or input_data'}), 400
            
        result = analysis.predict_single(model_name, input_data)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

from flask import request

@app.route('/api/association_rules', methods=['GET'])
def association_rules():
    try:
        algorithm = request.args.get('algo', 'Apriori')
        support = float(request.args.get('support', 0.1))
        confidence = float(request.args.get('confidence', 0.6))
        data = analysis.get_association_rules_data(algorithm, support, confidence)
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/pca', methods=['GET'])
def pca():
    try:
        data = analysis.get_pca_data()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/classification', methods=['GET'])
def classification():
    try:
        data = analysis.get_classification_data()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/clustering', methods=['GET'])
def clustering():
    try:
        data = analysis.get_clustering_data()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Run the Flask app on port 5000
    app.run(debug=True, port=5000)
