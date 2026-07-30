import yfinance as yf
import pandas as pd
import numpy as np

stock = "RELIANCE.NS"
df = yf.download(stock, period="200d", progress=False)
print("Data from yfinance for RELIANCE.NS:")
print(df.tail())
print("Columns:", df.columns)

if isinstance(df.columns, pd.MultiIndex):
    df.columns = df.columns.droplevel(1)
    print("Dropped level 1 from MultiIndex columns:")
    print(df.tail())
    print("New Columns:", df.columns)
