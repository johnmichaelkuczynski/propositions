// Google Speech-to-Text and Text-to-Speech Service
// Using REST API instead of client library for simpler setup

export interface GoogleSpeechToTextResult {
  text: string;
  confidence?: number;
  language?: string;
}

export interface GoogleTextToSpeechOptions {
  text: string;
  voice?: string;
  language?: string;
  audioEncoding?: string;
}

// Speech to Text using Google Cloud Speech-to-Text API
export async function transcribeWithGoogleSpeech(audioBuffer: Buffer): Promise<GoogleSpeechToTextResult> {
  const apiKey = process.env.GOOGLE_SPEECH_API_KEY;
  
  if (!apiKey) {
    throw new Error('Google Speech API key not configured. Please set GOOGLE_SPEECH_API_KEY environment variable.');
  }

  try {
    // Convert audio buffer to base64
    const audioBase64 = audioBuffer.toString('base64');
    
    const requestBody = {
      config: {
        encoding: 'WEBM_OPUS',
        sampleRateHertz: 16000,
        languageCode: 'en-US',
        enableAutomaticPunctuation: true,
        enableWordTimeOffsets: false,
        model: 'latest_long'
      },
      audio: {
        content: audioBase64
      }
    };

    const response = await fetch(`https://speech.googleapis.com/v1/speech:recognize?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Google Speech API error: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`);
    }

    const result = await response.json();
    
    if (!result.results || result.results.length === 0) {
      throw new Error('No speech recognized');
    }

    const transcript = result.results[0];
    const alternative = transcript.alternatives[0];

    return {
      text: alternative.transcript || '',
      confidence: alternative.confidence || 0,
      language: 'en-US'
    };
  } catch (error) {
    throw new Error(`Google Speech recognition error: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// Text to Speech using Google Cloud Text-to-Speech API
export async function generateGoogleTTS(options: GoogleTextToSpeechOptions): Promise<Buffer> {
  const apiKey = process.env.GOOGLE_SPEECH_API_KEY;
  
  if (!apiKey) {
    throw new Error('Google Speech API key not configured. Please set GOOGLE_SPEECH_API_KEY environment variable.');
  }

  const { 
    text, 
    voice = 'en-US-Journey-F', 
    language = 'en-US',
    audioEncoding = 'MP3' 
  } = options;

  try {
    const requestBody = {
      input: {
        text: text
      },
      voice: {
        languageCode: language,
        name: voice
      },
      audioConfig: {
        audioEncoding: audioEncoding,
        speakingRate: 1.0,
        pitch: 0.0,
        volumeGainDb: 0.0
      }
    };

    const response = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Google TTS API error: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`);
    }

    const result = await response.json();
    
    if (!result.audioContent) {
      throw new Error('No audio content returned from Google TTS');
    }

    // Convert base64 audio to buffer
    return Buffer.from(result.audioContent, 'base64');
  } catch (error) {
    throw new Error(`Google TTS error: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// Available Google voices
export const GOOGLE_VOICES = {
  'en-US': [
    'en-US-Journey-F',
    'en-US-Journey-M',
    'en-US-Casual-K',
    'en-US-Neural2-A',
    'en-US-Neural2-C',
    'en-US-Neural2-D',
    'en-US-Neural2-E',
    'en-US-Neural2-F',
    'en-US-Neural2-G',
    'en-US-Neural2-H',
    'en-US-Neural2-I',
    'en-US-Neural2-J'
  ],
  'en-GB': [
    'en-GB-Neural2-A',
    'en-GB-Neural2-B',
    'en-GB-Neural2-C',
    'en-GB-Neural2-D'
  ],
  'es-ES': [
    'es-ES-Neural2-A',
    'es-ES-Neural2-B',
    'es-ES-Neural2-C',
    'es-ES-Neural2-D'
  ],
  'fr-FR': [
    'fr-FR-Neural2-A',
    'fr-FR-Neural2-B',
    'fr-FR-Neural2-C',
    'fr-FR-Neural2-D'
  ],
  'de-DE': [
    'de-DE-Neural2-A',
    'de-DE-Neural2-B',
    'de-DE-Neural2-C',
    'de-DE-Neural2-D'
  ]
};

// Helper function to get available voices for a language
export function getAvailableVoices(languageCode: string): string[] {
  return GOOGLE_VOICES[languageCode as keyof typeof GOOGLE_VOICES] || GOOGLE_VOICES['en-US'];
}