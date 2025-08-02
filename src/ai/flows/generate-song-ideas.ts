'use server';

/**
 * @fileOverview AI flow for generating song ideas based on a theme, mood, or topic.
 *
 * - generateSongIdeas - A function that generates song ideas.
 * - GenerateSongIdeasInput - The input type for the generateSongIdeas function.
 * - GenerateSongIdeasOutput - The return type for the generateSongIdeas function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSongIdeasInputSchema = z.object({
  theme: z.string().describe('The theme or topic for the song ideas.'),
  mood: z.string().optional().describe('The desired mood for the song, e.g., happy, sad, energetic.'),
});
export type GenerateSongIdeasInput = z.infer<typeof GenerateSongIdeasInputSchema>;

const GenerateSongIdeasOutputSchema = z.object({
  songIdeas: z.array(z.string()).describe('An array of song idea suggestions.'),
});
export type GenerateSongIdeasOutput = z.infer<typeof GenerateSongIdeasOutputSchema>;

export async function generateSongIdeas(input: GenerateSongIdeasInput): Promise<GenerateSongIdeasOutput> {
  return generateSongIdeasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSongIdeasPrompt',
  input: {schema: GenerateSongIdeasInputSchema},
  output: {schema: GenerateSongIdeasOutputSchema},
  prompt: `You are a creative songwriter's assistant. Generate several song ideas based on the provided theme and mood.

Theme: {{{theme}}}
Mood: {{{mood}}}

Provide song ideas that are diverse and interesting. Each idea should be concise and evocative.

Format your response as a list of song ideas.`,
});

const generateSongIdeasFlow = ai.defineFlow(
  {
    name: 'generateSongIdeasFlow',
    inputSchema: GenerateSongIdeasInputSchema,
    outputSchema: GenerateSongIdeasOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
