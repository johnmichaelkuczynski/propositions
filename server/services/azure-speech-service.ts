import * as speechsdk from 'microsoft-cognitiveservices-speech-sdk';

export interface AzureSpeechConfig {
  subscriptionKey: string;
  region: string;
  endpoint?: string;
}

export interface AzureSpeechToTextResult {
  text: string;
  confidence?: number;
  language?: string;
}

export interface AzureTextToSpeechOptions {
  text: string;
  voice?: string;
  language?: string;
  outputFormat?: string;
}

// Initialize Azure Speech Config
function getAzureSpeechConfig(): AzureSpeechConfig {
  const subscriptionKey = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  const endpoint = process.env.AZURE_SPEECH_ENDPOINT;

  if (!subscriptionKey || !region) {
    throw new Error('Azure Speech Service configuration missing. Please set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION environment variables.');
  }

  return { subscriptionKey, region, endpoint };
}

// Speech to Text using Azure Cognitive Services
export async function transcribeWithAzureSpeech(audioBuffer: Buffer): Promise<AzureSpeechToTextResult> {
  const config = getAzureSpeechConfig();
  
  try {
    // Create speech config
    const speechConfig = speechsdk.SpeechConfig.fromSubscription(config.subscriptionKey, config.region);
    if (config.endpoint) {
      speechConfig.endpointId = config.endpoint;
    }
    
    // Configure for audio file input
    speechConfig.speechRecognitionLanguage = "en-US"; // Can be made configurable
    
    // Create audio config from buffer
    const audioConfig = speechsdk.AudioConfig.fromWavFileInput(audioBuffer);
    
    // Create speech recognizer
    const recognizer = new speechsdk.SpeechRecognizer(speechConfig, audioConfig);
    
    return new Promise((resolve, reject) => {
      recognizer.recognizeOnceAsync(
        (result) => {
          recognizer.close();
          
          if (result.reason === speechsdk.ResultReason.RecognizedSpeech) {
            resolve({
              text: result.text,
              confidence: result.properties?.getProperty(speechsdk.PropertyId.SpeechServiceResponse_JsonResult) ? 0.95 : undefined,
              language: result.language
            });
          } else if (result.reason === speechsdk.ResultReason.NoMatch) {
            reject(new Error('No speech could be recognized'));
          } else {
            reject(new Error(`Speech recognition failed: ${result.errorDetails}`));
          }
        },
        (error) => {
          recognizer.close();
          reject(new Error(`Azure Speech recognition error: ${error}`));
        }
      );
    });
  } catch (error) {
    throw new Error(`Azure Speech Service error: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// Text to Speech using Azure Cognitive Services
export async function generateAzureTTS(options: AzureTextToSpeechOptions): Promise<Buffer> {
  const config = getAzureSpeechConfig();
  const { text, voice = "en-US-JennyNeural", language = "en-US", outputFormat = "audio-16khz-128kbitrate-mono-mp3" } = options;
  
  try {
    // Create speech config
    const speechConfig = speechsdk.SpeechConfig.fromSubscription(config.subscriptionKey, config.region);
    if (config.endpoint) {
      speechConfig.endpointId = config.endpoint;
    }
    
    speechConfig.speechSynthesisVoiceName = voice;
    speechConfig.speechSynthesisOutputFormat = speechsdk.SpeechSynthesisOutputFormat[outputFormat as keyof typeof speechsdk.SpeechSynthesisOutputFormat];
    
    // Create synthesizer
    const synthesizer = new speechsdk.SpeechSynthesizer(speechConfig);
    
    return new Promise((resolve, reject) => {
      synthesizer.speakTextAsync(
        text,
        (result) => {
          synthesizer.close();
          
          if (result.reason === speechsdk.ResultReason.SynthesizingAudioCompleted) {
            resolve(Buffer.from(result.audioData));
          } else {
            reject(new Error(`Speech synthesis failed: ${result.errorDetails}`));
          }
        },
        (error) => {
          synthesizer.close();
          reject(new Error(`Azure TTS error: ${error}`));
        }
      );
    });
  } catch (error) {
    throw new Error(`Azure TTS Service error: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// Available Azure voices
export const AZURE_VOICES = {
  'en-US': [
    'en-US-JennyNeural',
    'en-US-GuyNeural', 
    'en-US-AriaNeural',
    'en-US-DavisNeural',
    'en-US-AmberNeural',
    'en-US-AnaNeural'
  ],
  'en-GB': [
    'en-GB-SoniaNeural',
    'en-GB-RyanNeural',
    'en-GB-LibbyNeural'
  ],
  'es-ES': [
    'es-ES-AlvaroNeural',
    'es-ES-ElviraNeural'
  ],
  'fr-FR': [
    'fr-FR-DeniseNeural',
    'fr-FR-HenriNeural'
  ],
  'de-DE': [
    'de-DE-KatjaNeural',
    'de-DE-ConradNeural'
  ]
};