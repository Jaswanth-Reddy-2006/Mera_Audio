#!/usr/bin/env python3
"""
Python TTS Service using edge-tts (Microsoft Edge TTS)
Provides 300+ distinct voices with multiple languages and accents
"""

import asyncio
import sys
import json
import os
from pathlib import Path
from edge_tts import list_voices, Communicate

# Voice categories - organized as requested
VOICE_CATEGORIES = {
    'male': [
        'en-US-GuyNeural',
        'en-US-BrianNeural',
        'en-US-ChristopherNeural',
        'en-US-EricNeural',
        'en-GB-RyanNeural',
        'en-AU-WilliamNeural',
        'en-CA-LiamNeural',
        'en-IN-PrabhatNeural',
        'en-IE-ConnorNeural',
        'en-NZ-MitchellNeural',
        'en-SG-WayneNeural',
        'en-ZA-LungiNeural',
        'en-US-JasonNeural',
    ],
    'female': [
        'en-US-AriaNeural',
        'en-US-JennyNeural',
        'en-US-AmberNeural',
        'en-US-AvaNeural',
        'en-GB-SoniaNeural',
        'en-AU-NatashaNeural',
        'en-CA-ClaraNeural',
        'en-IN-NeerjaNeural',
        'en-IE-EmilyNeural',
        'en-NZ-MollyNeural',
        'en-SG-LunaNeural',
        'en-ZA-LeahNeural',
        'en-US-SaraNeural',
        'en-US-MonicaNeural',
    ],
    'others': [
        'en-US-BrianMultilingualNeural',  # Child boy
        'en-US-AvaMultilingualNeural',    # Child girl
        'en-IE-ConnorNeural',              # Irish
        'en-NZ-MitchellNeural',            # New Zealand
        'en-SG-WayneNeural',               # Singapore
        'en-ZA-LungiNeural',               # South African
        'en-IN-PrabhatNeural',             # Indian
    ]
}

# Legacy voice IDs for backward compatibility
VOICE_ID_MAPPING = {
    'en-m1': 'en-US-GuyNeural',
    'en-m2': 'en-US-BrianNeural',
    'en-m3': 'en-US-ChristopherNeural',
    'en-m4': 'en-US-EricNeural',
    'en-m5': 'en-GB-RyanNeural',
    'en-m6': 'en-AU-WilliamNeural',
    'en-m7': 'en-CA-LiamNeural',
    'en-f1': 'en-US-AriaNeural',
    'en-f2': 'en-US-JennyNeural',
    'en-f3': 'en-GB-SoniaNeural',
    'en-f4': 'en-AU-NatashaNeural',
    'en-f5': 'en-CA-ClaraNeural',
    'en-f6': 'en-US-AmberNeural',
    'special-child-boy': 'en-US-BrianMultilingualNeural',
    'special-child-girl': 'en-US-AvaMultilingualNeural',
}

async def convert_text_to_speech_async(text, voice_id, output_path):
    """
    Convert text to speech using edge-tts
    
    Args:
        text: Text to convert
        voice_id: Voice ID (e.g., 'en-US-GuyNeural')
        output_path: Path to save MP3 file
        
    Returns:
        dict with success status and details
    """
    try:
        # Check if voice_id is a legacy ID and map it
        if voice_id in VOICE_ID_MAPPING:
            actual_voice = VOICE_ID_MAPPING[voice_id]
        else:
            actual_voice = voice_id
        
        # Validate voice exists
        available_voices = await list_voices()
        voice_names = [v['ShortName'] for v in available_voices]
        
        if actual_voice not in voice_names:
            return {
                'success': False,
                'error': f'Voice {actual_voice} not found. Available voices: {len(voice_names)}'
            }
        
        # Find voice details
        voice_info = next((v for v in available_voices if v['ShortName'] == actual_voice), {})
        
        # Convert text to speech
        communicate = Communicate(text, actual_voice)
        await communicate.save(output_path)
        
        # Check if file was created
        if os.path.exists(output_path):
            file_size = os.path.getsize(output_path)
            return {
                'success': True,
                'voice_id': voice_id,
                'actual_voice': actual_voice,
                'voice_name': voice_info.get('ShortName', actual_voice),
                'locale': voice_info.get('Locale', 'en-US'),
                'gender': voice_info.get('Gender', 'Unknown'),
                'file_size': file_size
            }
        else:
            return {
                'success': False,
                'error': 'File was not created'
            }
    
    except Exception as e:
        return {
            'success': False,
            'error': str(e)
        }

def convert_text_to_speech(text, voice_id, output_path):
    """
    Synchronous wrapper for async function
    """
    try:
        # Handle Windows event loop issues
        try:
            loop = asyncio.get_event_loop()
        except RuntimeError:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
        
        result = loop.run_until_complete(convert_text_to_speech_async(text, voice_id, output_path))
        return result
    except Exception as e:
        return {
            'success': False,
            'error': f'Failed to initialize TTS: {str(e)}'
        }

def main():
    """Command line interface"""
    if len(sys.argv) < 4:
        print(json.dumps({
            'success': False,
            'error': 'Usage: python tts_service.py <text> <voice_id> <output_path>'
        }))
        sys.exit(1)
    
    text = sys.argv[1]
    voice_id = sys.argv[2]
    output_path = sys.argv[3]
    
    result = convert_text_to_speech(text, voice_id, output_path)
    print(json.dumps(result))

if __name__ == '__main__':
    main()
