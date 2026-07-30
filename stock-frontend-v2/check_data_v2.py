import yfinance as yf
import pandas as pd

stock = "RELIANCE.NS"
ticker = yf.Ticker(stock)
df = ticker.history(period="1mo")
print("Recent History for RELIANCE.NS:")
print(df)
print("\nInfo for RELIANCE.NS (Regular Market Price):")
print(ticker.info.get("regularMarketPrice"))
print(ticker.info.get("currentPrice"))

# Also check without adjustment
df_no_adj = yf.download(stock, period="5d", auto_adjust=False)
print("\nDownload (auto_adjust=False):")
print(df_no_adj)
