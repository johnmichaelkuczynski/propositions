import OpenAI from "openai";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";
import { generateAzureTTS, AZURE_VOICES } from './azure-speech-service';
import { generateGoogleTTS, GOOGLE_VOICES } from './google-speech-service';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface TTSOptions {
  text: string;
  voice?: string;
  model?: string;
  service?: 'openai' | 'azure' | 'google';
}

export interface TTSVoiceOptions {
  service: string;
  voices: { [language: string]: string[] };
}

export async function generateTTS(options: TTSOptions): Promise<string> {
  const { text, voice = "alloy", model = "tts-1", service = "openai" } = options;

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }

  // Limit text length for TTS
  const textToSpeak = text.length > 4000 ? text.substring(0, 4000) + "..." : text;

  try {
    let audioBuffer: Buffer;

    // Generate audio using the specified service
    switch (service) {
      case 'azure':
        audioBuffer = await generateAzureTTS({ text: textToSpeak, voice });
        break;
      case 'google':
        audioBuffer = await generateGoogleTTS({ text: textToSpeak, voice });
        break;
      case 'openai':
      default:
        const mp3 = await openai.audio.speech.create({
          model: model,
          voice: voice as any,
          input: textToSpeak,
        });
        audioBuffer = Buffer.from(await mp3.arrayBuffer());
        break;
    }

    // Generate unique filename
    const filename = `podcast-${service}-${uuidv4()}-${Date.now()}.mp3`;
    const audioDir = join(process.cwd(), 'dist', 'audio');
    const audioPath = join(audioDir, filename);

    // Ensure audio directory exists
    await mkdir(audioDir, { recursive: true });

    // Save the audio file
    await writeFile(audioPath, audioBuffer);

    // Return the public URL path
    return `/audio/${filename}`;
  } catch (error) {
    console.error(`${service} TTS generation error:`, error);
    throw new Error(`Failed to generate audio with ${service}: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

// Get available TTS services and their voices
export function getAvailableTTSServices(): TTSVoiceOptions[] {
  return [
    {
      service: 'openai',
      voices: {
        'en-US': ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer']
      }
    },
    {
      service: 'azure',
      voices: AZURE_VOICES
    },
    {
      service: 'google',
      voices: GOOGLE_VOICES
    }
  ];
}