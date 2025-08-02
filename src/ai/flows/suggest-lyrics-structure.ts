'use server';

/**
 * @fileOverview An AI agent to analyze song lyrics structure and suggest improvements.
 *
 * - suggestLyricsStructure - A function that analyzes lyrics and suggests structural improvements.
 * - SuggestLyricsStructureInput - The input type for the suggestLyricsStructure function.
 * - SuggestLyricsStructureOutput - The return type for the suggestLyricsStructure function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestLyricsStructureInputSchema = z.object({
  lyrics: z
    .string()
    .describe('The lyrics of the song to be analyzed.'),
});
export type SuggestLyricsStructureInput = z.infer<typeof SuggestLyricsStructureInputSchema>;

const SuggestLyricsStructureOutputSchema = z.object({
  suggestions: z
    .string()
    .describe('Suggestions for improving the song structure, such as adding a bridge or modifying the chorus.'),
});
export type SuggestLyricsStructureOutput = z.infer<typeof SuggestLyricsStructureOutputSchema>;

export async function suggestLyricsStructure(input: SuggestLyricsStructureInput): Promise<SuggestLyricsStructureOutput> {
  return suggestLyricsStructureFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestLyricsStructurePrompt',
  input: {schema: SuggestLyricsStructureInputSchema},
  output: {schema: SuggestLyricsStructureOutputSchema},
  prompt: `You are an AI expert in song structure and composition. Analyze the following lyrics and provide suggestions for improving the song's structure.

Lyrics:
{{{lyrics}}}

Consider suggesting changes such as adding a bridge, modifying the chorus, or re-arranging verses to enhance the song's overall quality and appeal. Focus on structural elements rather than lyrical content. Be concise and direct in your suggestions.
`,
});

const suggestLyricsStructureFlow = ai.defineFlow(
  {
    name: 'suggestLyricsStructureFlow',
    inputSchema: SuggestLyricsStructureInputSchema,
    outputSchema: SuggestLyricsStructureOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
