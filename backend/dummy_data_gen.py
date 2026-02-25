import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

def generate_dummy_data(filename='data_csv.csv', rows=1500):
    np.random.seed(42)
    random.seed(42)
    
    # Generate Age_Years (1 to 40)
    ages = np.random.randint(1, 40, size=rows)
    
    # Generate Sex
    sex = np.random.choice(['M', 'F'], size=rows)
    
    # Generate ASD_traits
    # Introduce some correlation with other variables to make PCA/trees interesting
    asd_probs = np.where(ages < 10, 0.6, 0.3) 
    asd_traits = ['Yes' if p > random.random() else 'No' for p in asd_probs]
    
    # Generate Qchat_10_Score (0 to 10)
    # Higher score generally correlated with ASD='Yes'
    qchat_scores = [np.random.randint(6, 11) if trait == 'Yes' else np.random.randint(0, 6) for trait in asd_traits]
    
    # Generate A10_Autism_Spectrum_Quotient (just another metric, 0 to 10)
    a10_scores = [np.random.randint(5, 11) if trait == 'Yes' else np.random.randint(0, 5) for trait in asd_traits]
    
    # Generate random dates over the past year
    base_date = datetime.today() - timedelta(days=365)
    dates = [(base_date + timedelta(days=random.randint(0, 365))).strftime('%Y-%m-%d') for _ in range(rows)]
    
    # Some other features for association rules (binary or categorical)
    jaundice = np.random.choice(['yes', 'no'], p=[0.1, 0.9], size=rows)
    family_mem_with_asd = np.random.choice(['yes', 'no'], p=[0.15, 0.85], size=rows)
    
    # Introduce missing values (pre-processing code handles this)
    df = pd.DataFrame({
        'Age_Years': ages,
        'Sex': sex,
        'ASD_traits': asd_traits,
        'Qchat_10_Score': qchat_scores,
        'A10_Autism_Spectrum_Quotient': a10_scores,
        'Date': dates,
        'Jaundice': jaundice,
        'Family_mem_with_ASD': family_mem_with_asd
    })
    
    # Add ~5% missing values randomly to numeric columns
    for col in ['Age_Years', 'Qchat_10_Score', 'A10_Autism_Spectrum_Quotient']:
        mask = np.random.rand(rows) < 0.05
        df.loc[mask, col] = np.nan
        
    df.to_csv(filename, index=False)
    print(f"Generated {filename} with {rows} rows.")

if __name__ == '__main__':
    generate_dummy_data()
