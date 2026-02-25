# backend/analysis.py
import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.decomposition import PCA
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, precision_score, recall_score, f1_score
from sklearn.cluster import KMeans
from mlxtend.frequent_patterns import apriori, association_rules, fpgrowth
from sklearn.feature_selection import SelectKBest, chi2
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error

def load_and_preprocess(filepath='backend/data_csv.csv'):
    import os
    if not os.path.exists(filepath):
        # Fallback if running from within backend dir
        filepath = 'data_csv.csv'
    df = pd.read_csv(filepath)
    df.drop_duplicates(inplace=True)
    
    # Drop identifying column if present
    if "CASE_NO_PATIENT'S" in df.columns:
        df = df.drop("CASE_NO_PATIENT'S", axis=1)
        
    numeric_cols = df.select_dtypes(include=['int64','float64']).columns
    categorical_cols = df.select_dtypes(include=['object']).columns
    
    for col in numeric_cols:
        df[col] = df[col].fillna(df[col].median())
        
    for col in categorical_cols:
        modes = df[col].mode()
        if not modes.empty:
            df[col] = df[col].fillna(modes[0])
            
    return df

def encode_features(df):
    categorical_cols = df.select_dtypes(include=['object']).columns
    le = LabelEncoder()
    # Map 'Yes' -> 1, 'No' -> 0 if it's strictly binary, otherwise standard LabelEncoding
    for col in categorical_cols:
        if set(df[col].unique()).issubset({'Yes', 'No', 'yes', 'no'}):
            df[col] = df[col].map(lambda x: 1 if str(x).lower() == 'yes' else 0)
        else:
            df[col] = le.fit_transform(df[col].astype(str))
    return df

def get_overview_data():
    df = load_and_preprocess()
    summary = df.describe().to_dict()
    head_data = df.head(5).to_dict(orient='records')
    return {
        'total_rows': len(df),
        'cols': list(df.columns),
        'shape': df.shape,
        'summary': summary,
        'head': head_data,
        'ts_data': {} # Removed time series as 'Date' is no longer in this specific ASD dataset
    }

def get_feature_selection_data():
    df = load_and_preprocess()
    target_col = 'ASD_traits'
    
    if target_col not in df.columns:
        return {'error': 'Target column ASD_traits not found'}
        
    y = df[target_col].map(lambda x: 1 if str(x).lower() == 'yes' else 0).fillna(0).astype(int)
    X = df.drop(target_col, axis=1)
    X = encode_features(X)
    
    # Ensure all values are non-negative for chi2
    X_min = X.min()
    for col in X.columns:
        if X_min[col] < 0:
             X[col] = X[col] - X_min[col]
             
    k_best = SelectKBest(score_func=chi2, k='all')
    fit = k_best.fit(X, y)
    
    scores_df = pd.DataFrame({
        'Feature': X.columns,
        'Score': fit.scores_
    }).sort_values(by='Score', ascending=False)
    
    # Replace NaN/inf with 0 so it serializes properly via JSON
    scores_df['Score'] = scores_df['Score'].replace([np.inf, -np.inf, np.nan], 0)
    
    return scores_df.to_dict(orient='records')

def get_regression_data():
    df = load_and_preprocess()
    target_col = 'Qchat_10_Score' # Typical target for regression in this dataset
    
    if target_col not in df.columns:
        return {'error': 'Target column Qchat_10_Score not found'}
        
    y = df[target_col].fillna(df[target_col].median()).astype(float)
    X = df.drop(target_col, axis=1)
    X = encode_features(X)
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    lr = LinearRegression()
    lr.fit(X_train, y_train)
    y_pred = lr.predict(X_test)
    
    r2 = r2_score(y_test, y_pred)
    mae = mean_absolute_error(y_test, y_pred)
    mse = mean_squared_error(y_test, y_pred)
    rmse = np.sqrt(mse)
    
    return {
        'r2': float(r2),
        'mae': float(mae),
        'mse': float(mse),
        'rmse': float(rmse)
    }

def get_dynamic_exploration_data(x_col, y_col, agg_func):
    df = load_and_preprocess()
    
    if x_col not in df.columns or y_col not in df.columns:
        return {'error': 'Invalid columns provided'}
        
    # Standardize 'Yes' / 'No' for categorical axes if needed
    if df[x_col].dtype == 'object':
        df[x_col] = df[x_col].astype(str)
        
    # We must ensure y is numerical to aggregate
    y_orig_dtype = df[y_col].dtype
    if y_orig_dtype == 'object':
         # Attempt to map to numeric if possible, else return error
         df[y_col] = pd.to_numeric(df[y_col].map(lambda x: 1 if str(x).lower() in ['yes', '1'] else 0), errors='coerce').fillna(0)
    
    # Group and aggregate
    if agg_func.lower() == 'mean':
        grouped = df.groupby(x_col)[y_col].mean().reset_index()
    elif agg_func.lower() == 'sum':
        grouped = df.groupby(x_col)[y_col].sum().reset_index()
    else: # Default to Count
        grouped = df.groupby(x_col)[y_col].count().reset_index()
        
    grouped = grouped.sort_values(by=x_col)
    
    return {
        'x': grouped[x_col].tolist(),
        'y': grouped[y_col].tolist(),
        'x_label': x_col,
        'y_label': f"{agg_func.capitalize()} of {y_col}"
    }

def get_association_rules_data(algorithm='Apriori', min_support=0.1, min_confidence=0.7):
    df = load_and_preprocess()
    # Convert 'Yes'/'No' to 1/0 for all categorical features manually
    categorical_cols = df.select_dtypes(include=['object']).columns
    for col in categorical_cols:
        df[col] = df[col].map(lambda x: 1 if str(x).lower() == 'yes' else 0)
        
    num_df = df.select_dtypes(include=['int64', 'float64', 'int32'])
    transaction_df = num_df.applymap(lambda x: 1 if x > 0 else 0)
    
    if algorithm.lower() == 'apriori':
        frequent_itemsets = apriori(transaction_df, min_support=min_support, use_colnames=True)
    else:
        frequent_itemsets = fpgrowth(transaction_df, min_support=min_support, use_colnames=True)
        
    if not frequent_itemsets.empty:
        try:
            rules = association_rules(frequent_itemsets, metric="confidence", min_threshold=min_confidence)
            rules = rules[['antecedents', 'consequents', 'support', 'confidence', 'lift']]
            
            rules['antecedents'] = rules['antecedents'].apply(lambda x: list(x))
            rules['consequents'] = rules['consequents'].apply(lambda x: list(x))
            
            rules = rules.sort_values(by="confidence", ascending=False).head(50)
            return rules.to_dict(orient='records')
        except Exception as e:
            return []
    return []

def get_pca_data():
    df = load_and_preprocess()
    target_col = 'ASD_traits'
    
    if target_col in df.columns:
        y = df[target_col].map(lambda x: 1 if str(x).lower() == 'yes' else 0).fillna(0).astype(int)
        X = df.drop(target_col, axis=1)
    else:
        y = np.zeros(len(df))
        X = df.copy()
        
    X = encode_features(X)
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    pca = PCA(n_components=2)
    components = pca.fit_transform(X_scaled)
    
    return {
        'pc1': components[:, 0].tolist(),
        'pc2': components[:, 1].tolist(),
        'labels': y.tolist(),
        'variance_ratio': pca.explained_variance_ratio_.tolist()
    }

def get_classification_data():
    df = load_and_preprocess()
    target_col = 'ASD_traits'
    
    if target_col in df.columns:
        y = df[target_col].map(lambda x: 1 if str(x).lower() == 'yes' else 0).fillna(0).astype(int)
        X = df.drop(target_col, axis=1)
    else:
        y = np.random.randint(0, 2, len(df))
        X = df.drop(df.columns[-1], axis=1)
        
    X = encode_features(X)
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)
    
    try:
        dt = DecisionTreeClassifier(max_depth=6)
        dt.fit(X_train, y_train)
        dt_pred = dt.predict(X_test)
        dt_cm = confusion_matrix(y_test, dt_pred).tolist()
        dt_acc = accuracy_score(y_test, dt_pred)
        dt_prec = precision_score(y_test, dt_pred, average='weighted', zero_division=0)
        dt_rec = recall_score(y_test, dt_pred, average='weighted', zero_division=0)
        dt_f1 = f1_score(y_test, dt_pred, average='weighted', zero_division=0)
        
        nb = GaussianNB()
        nb.fit(X_train, y_train)
        nb_pred = nb.predict(X_test)
        nb_cm = confusion_matrix(y_test, nb_pred).tolist()
        nb_acc = accuracy_score(y_test, nb_pred)
        nb_prec = precision_score(y_test, nb_pred, average='weighted', zero_division=0)
        nb_rec = recall_score(y_test, nb_pred, average='weighted', zero_division=0)
        nb_f1 = f1_score(y_test, nb_pred, average='weighted', zero_division=0)
        
        knn = KNeighborsClassifier(n_neighbors=7)
        knn.fit(X_train, y_train)
        knn_pred = knn.predict(X_test)
        knn_cm = confusion_matrix(y_test, knn_pred).tolist()
        knn_acc = accuracy_score(y_test, knn_pred)
        knn_prec = precision_score(y_test, knn_pred, average='weighted', zero_division=0)
        knn_rec = recall_score(y_test, knn_pred, average='weighted', zero_division=0)
        knn_f1 = f1_score(y_test, knn_pred, average='weighted', zero_division=0)
    except BaseException:
        pass
    
    return {
        'decision_tree': {
            'accuracy': dt_acc, 'precision': dt_prec, 'recall': dt_rec, 'f1': dt_f1, 'confusion_matrix': dt_cm
        },
        'naive_bayes': {
            'accuracy': nb_acc, 'precision': nb_prec, 'recall': nb_rec, 'f1': nb_f1, 'confusion_matrix': nb_cm
        },
        'knn': {
            'accuracy': knn_acc, 'precision': knn_prec, 'recall': knn_rec, 'f1': knn_f1, 'confusion_matrix': knn_cm
        }
    }

def get_clustering_data():
    df = load_and_preprocess()
    X = encode_features(df)
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    kmeans = KMeans(n_clusters=3, random_state=42)
    clusters = kmeans.fit_predict(X_scaled)
    
    pca = PCA(n_components=2)
    components = pca.fit_transform(X_scaled)
    
    return {
        'pc1': components[:, 0].tolist(),
        'pc2': components[:, 1].tolist(),
        'clusters': clusters.tolist()
    }

def get_feature_defaults():
    df = load_and_preprocess()
    defaults = {}
    for col in df.columns:
        if df[col].dtype == 'object':
             defaults[col] = str(df[col].mode()[0])
        else:
             defaults[col] = float(df[col].median())
    
    categorical = {}
    for col in df.columns:
        if df[col].dtype == 'object':
             categorical[col] = [str(x) for x in df[col].dropna().unique()]
             
    return {
        'categorical': categorical,
        'defaults': defaults,
        'features': list(df.columns)
    }

def predict_single(model_name, input_data):
    df = load_and_preprocess()
    
    if model_name == 'linear_regression':
        target_col = 'Qchat_10_Score'
    elif model_name == 'kmeans':
        target_col = None
    else:
        target_col = 'ASD_traits'
        
    if target_col and target_col in df.columns:
        if model_name == 'linear_regression':
            y = df[target_col].fillna(df[target_col].median()).astype(float)
        else:
            y = df[target_col].map(lambda x: 1 if str(x).lower() == 'yes' else 0).fillna(0).astype(int)
        X = df.drop(target_col, axis=1)
    else:
        if model_name != 'kmeans':
             X = df.drop(df.columns[-1], axis=1)
             y = np.random.randint(0, 2, len(df))
        else:
             X = df.copy()
             y = None
             
    input_df = pd.DataFrame([input_data])
    
    for col in X.columns:
        if col not in input_df.columns:
            if df[col].dtype == 'object':
                 input_df[col] = df[col].mode()[0]
            else:
                 input_df[col] = df[col].median()
                 
    input_df = input_df[X.columns]
    
    combined = pd.concat([X, input_df]).reset_index(drop=True)
    combined_encoded = encode_features(combined)
    
    X_enc = combined_encoded.iloc[:-1]
    input_enc = combined_encoded.iloc[-1:]
    
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_enc)
    input_scaled = scaler.transform(input_enc)
    
    result = {}
    
    if model_name == 'decision_tree':
        model = DecisionTreeClassifier(max_depth=6)
        model.fit(X_scaled, y)
        pred = model.predict(input_scaled)[0]
        result['prediction'] = 'ASD Positive' if pred == 1 else 'Non-ASD'
    elif model_name == 'naive_bayes':
        model = GaussianNB()
        model.fit(X_scaled, y)
        pred = model.predict(input_scaled)[0]
        result['prediction'] = 'ASD Positive' if pred == 1 else 'Non-ASD'
    elif model_name == 'knn':
        model = KNeighborsClassifier(n_neighbors=7)
        model.fit(X_scaled, y)
        pred = model.predict(input_scaled)[0]
        result['prediction'] = 'ASD Positive' if pred == 1 else 'Non-ASD'
    elif model_name == 'linear_regression':
        model = LinearRegression()
        model.fit(X_scaled, y)
        pred = model.predict(input_scaled)[0]
        result['prediction'] = round(float(pred), 2)
    elif model_name == 'kmeans':
        model = KMeans(n_clusters=3, random_state=42)
        model.fit(X_scaled) 
        pred = model.predict(input_scaled)[0]
        result['prediction'] = f"Cluster {pred}"
        
    return result
