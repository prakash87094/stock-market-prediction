import yfinance as yf
import pandas as pd

stocks = ["RELIANCE.NS", "TATAMOTORS.NS"]
for stock in stocks:
    print(f"Testing {stock}...")
    # Try different start dates
    for start_date in ["2015-01-01", "2020-01-01", None]:
        if start_date:
            df = yf.download(stock, start=start_date, progress=False)
        else:
            df = yf.download(stock, period="max", progress=False)
        
        if df.empty:
            print(f"  ❌ Failed with start={start_date}")
        else:
            print(f"  ✅ Success with start={start_date}, rows={len(df)}")
            break
