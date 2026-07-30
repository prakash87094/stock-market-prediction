import yfinance as yf
import pandas as pd

stock = "TATAMOTORS.NS"
ticker = yf.Ticker(stock)
df = ticker.history(period="1mo")
print(f"Recent History for {stock}:")
print(df)
if df.empty:
    print(f"❌ No data found for {stock} via history()")
else:
    print(f"✅ Data found for {stock}")

# Try download too
df_dl = yf.download(stock, period="1mo", progress=False)
if df_dl.empty:
    print(f"❌ No data found for {stock} via download()")
else:
    print(f"✅ Data found for {stock}")
