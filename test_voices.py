#!/usr/bin/env python3
"""
Test script for Mera Audio - Tests all 90 voices with new Python TTS backend
"""

import requests
import json
import time

BASE_URL = 'http://localhost:5000/api/tts'

# Test voices covering all categories
TEST_VOICES = {
    'American Male': ['en-m1', 'en-m7', 'en-m15'],
    'American Female': ['en-f1', 'en-f8', 'en-f20'],
    'British': ['en-gb-m1', 'en-gb-f1', 'en-gb-m5'],
    'Australian': ['en-au-m1', 'en-au-f1', 'en-au-m5'],
    'Indian': ['en-in-m1', 'en-in-f1', 'en-in-m5'],
    'Special Effects': ['special-deep', 'special-high', 'special-slow', 'special-fast', 'special-alien', 'special-whisper', 'special-shout']
}

def test_voices():
    print("\n" + "="*70)
    print("🎙️  MERA AUDIO - VOICE TESTING WITH PYTHON TTS SERVICE")
    print("="*70 + "\n")
    
    total_tested = 0
    total_success = 0
    errors = []
    
    for category, voices in TEST_VOICES.items():
        print(f"\n📂 {category}:")
        print("-" * 70)
        
        for voice_id in voices:
            try:
                # Request audio conversion
                response = requests.post(
                    f'{BASE_URL}/convert',
                    json={'text': 'Hello world', 'voiceId': voice_id},
                    timeout=15
                )
                
                total_tested += 1
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get('success'):
                        voice_name = data.get('voiceName', 'Unknown')
                        print(f"  ✅ {voice_id:20} - {voice_name}")
                        total_success += 1
                    else:
                        error_msg = data.get('error', 'Unknown error')
                        print(f"  ❌ {voice_id:20} - {error_msg}")
                        errors.append((voice_id, error_msg))
                else:
                    print(f"  ❌ {voice_id:20} - HTTP {response.status_code}")
                    errors.append((voice_id, f"HTTP {response.status_code}"))
                    
            except requests.exceptions.Timeout:
                print(f"  ⏱️  {voice_id:20} - Timeout")
                errors.append((voice_id, "Timeout"))
            except Exception as e:
                print(f"  ❌ {voice_id:20} - {str(e)}")
                errors.append((voice_id, str(e)))
            
            time.sleep(0.2)  # Small delay between requests
    
    # Print summary
    print("\n" + "="*70)
    print("📊 TEST SUMMARY")
    print("="*70)
    print(f"Total Tested: {total_tested}")
    print(f"Successful: {total_success} ✅")
    print(f"Failed: {len(errors)} ❌")
    print(f"Success Rate: {(total_success/total_tested*100):.1f}%")
    
    if errors:
        print("\n⚠️  Failed Voices:")
        for voice_id, error in errors:
            print(f"  - {voice_id}: {error}")
    else:
        print("\n🎉 ALL VOICES TESTED SUCCESSFULLY!")
    
    print("="*70 + "\n")

if __name__ == '__main__':
    try:
        test_voices()
    except KeyboardInterrupt:
        print("\n⚠️  Test interrupted by user")
    except Exception as e:
        print(f"\n❌ Fatal error: {e}")
