'use server';

/**
 * @fileOverview An AI agent to transcribe audio to text using Google Cloud Speech-to-Text.
 *
 * - speechToText - A function that transcribes audio.
 * - SpeechToTextInput - The input type for the speechToText function.
 * - SpeechToTextOutput - The return type for the speechToText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {SpeechClient} from '@google-cloud/speech';
import wav from 'wav';
import { promisify } from 'util';


const SpeechToTextInputSchema = z.object({
  audioDataUri: z.string().describe("The audio data as a Data URI. Expected format: 'data:audio/wav;base64,<encoded_data>'"),
});
export type SpeechToTextInput = z.infer<typeof SpeechToTextInputSchema>;

const SpeechToTextOutputSchema = z.object({
  transcript: z.string().describe('The transcribed text.'),
});
export type SpeechToTextOutput = z.infer<typeof SpeechToTextOutputSchema>;

export async function speechToText(input: SpeechToTextInput): Promise<SpeechToTextOutput> {
  return speechToTextFlow(input);
}

const speechToTextFlow = ai.defineFlow(
  {
    name: 'speechToTextFlow',
    inputSchema: SpeechToTextInputSchema,
    outputSchema: SpeechToTextOutputSchema,
  },
  async (input) => {
    const speechClient = new SpeechClient();
    
    const audioBytes = input.audioDataUri.split(',')[1];

    const audio = {
      content: audioBytes,
    };
    
    // We need to decode the wav to get the sample rate
    const reader = new wav.Reader();
    const buffer = Buffer.from(audioBytes, 'base64');
    
    const format = await new Promise((resolve, reject) => {
      reader.on('format', resolve);
      reader.on('error', reject);
      reader.write(buffer);
    });

    const config = {
      encoding: 'LINEAR16' as const,
      sampleRateHertz: (format as any).sampleRate,
      languageCode: 'ru-RU',
      alternativeLanguageCodes: ['en-US'],
      model: 'telephony',
    };
    const request = {
      audio: audio,
      config: config,
    };

    const [response] = await speechClient.recognize(request);
    const transcription = response.results
      ?.map(result => result.alternatives?.[0].transcript)
      .join('\n');
      
    return {
      transcript: transcription || '',
    };
  }
);
