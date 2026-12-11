import sys
import httpx
import asyncio
import json

if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

BASE_URL = "http://localhost:8000"

async def test_predict():
    print("\n--- Testing /predict (Multi-lang) ---")
    url = f"{BASE_URL}/predict"
    # Create a dummy image
    from PIL import Image
    import io
    img = Image.new('RGB', (224, 224), color = 'red')
    img_byte_arr = io.BytesIO()
    img.save(img_byte_arr, format='JPEG')
    img_byte_arr = img_byte_arr.getvalue()

    files = {'file': ('test.jpg', img_byte_arr, 'image/jpeg')}
    
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(url, files=files, params={"lang": "hi"})
            if resp.status_code == 200:
                data = resp.json()
                print("Success!")
                print(f"Disease: {data.get('disease')}")
                print(f"Langs generated: {list(data.get('localized_treatments', {}).keys())}")
                # Check if Hindi content is actually in Hindi script
                hi_summary = data.get('localized_treatments', {}).get('hi', {}).get('summary', '')
                print(f"Hindi Sample: {hi_summary[:50]}...")
            else:
                print(f"Error {resp.status_code}: {resp.text}")
    except Exception as e:
        print(f"Request failed: {e}")

async def test_chat():
    print("\n--- Testing /chat (Multi-lang) ---")
    url = f"{BASE_URL}/chat"
    payload = {
        "message": "How to treat blight?",
        "history": [],
        "lang": "bn"
    }
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code == 200:
                text_response = resp.text
                print("Success!")
                print(f"Chat Response: {text_response[:100]}...")
            else:
                print(f"Error {resp.status_code}: {resp.text}")
    except Exception as e:
        print(f"Request failed: {e}")

async def main():
    # Note: Backend must be running for this to work
    print("Starting diagnostics...")
    # We will try to run these, but if backend isn't up, we'll focus on code analysis
    await test_predict()
    await test_chat()

if __name__ == "__main__":
    asyncio.run(main())
