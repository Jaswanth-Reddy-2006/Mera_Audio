import asyncio
from edge_tts import list_voices

async def get_voices():
    voices = await list_voices()
    
    # Filter English voices
    male_voices = [v for v in voices if v['Gender'] == 'Male' and v['Locale'].startswith('en')]
    female_voices = [v for v in voices if v['Gender'] == 'Female' and v['Locale'].startswith('en')]
    
    print(f"Total English Male Voices: {len(male_voices)}")
    print(f"Total English Female Voices: {len(female_voices)}")
    print("\nSample Male Voices:")
    for v in male_voices[:15]:
        print(f"  {v['ShortName']} - {v['FriendlyName']}")
    
    print("\nSample Female Voices:")
    for v in female_voices[:15]:
        print(f"  {v['ShortName']} - {v['FriendlyName']}")

asyncio.run(get_voices())
