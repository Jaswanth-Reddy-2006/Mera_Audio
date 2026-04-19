import requests
import json

# Test multiple voices
test_voices = [
    'en-m1', 'en-f1', 'en-m7', 'en-f10',  # Different genders and styles
    'special-deep', 'special-high', 'special-slow', 'special-fast', 'special-alien'  # Special effects
]

print("🚀 Testing Multiple Voices with New Python TTS Service\n")
for voice in test_voices:
    try:
        response = requests.post('http://localhost:5000/api/tts/convert', 
             json={'text': 'Hello world', 'voiceId': voice},
             timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print(f"✅ {voice:20} - {data.get('voiceName', 'Unknown')}")
            else:
                print(f"❌ {voice:20} - Error: {data.get('error', 'Unknown')}")
        else:
            print(f"❌ {voice:20} - HTTP {response.status_code}")
    except Exception as e:
        print(f"❌ {voice:20} - {str(e)}")
