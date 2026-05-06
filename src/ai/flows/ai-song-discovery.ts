'use server';
/**
 * @fileOverview An AI song discovery agent that suggests related artists, genres, and keywords
 *               based on a currently playing song's metadata, and generates search queries.
 *
 * - aiSongDiscovery - A function that handles the AI song discovery process.
 * - AISongDiscoveryInput - The input type for the aiSongDiscovery function.
 * - AISongDiscoveryOutput - The return type for the aiSongDiscovery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AISongDiscoveryInputSchema = z.object({
  songTitle: z.string().describe('The title of the currently playing song.'),
  artistName: z.string().describe('The artist(s) of the currently playing song.'),
  albumName: z.string().describe('The album name of the currently playing song.'),
  genre: z.string().optional().describe('The genre of the currently playing song, if available.'),
});
export type AISongDiscoveryInput = z.infer<typeof AISongDiscoveryInputSchema>;

const AISongDiscoveryOutputSchema = z.object({
  suggestedArtists: z.array(z.string()).describe('A list of suggested related artists.'),
  suggestedGenres: z.array(z.string()).describe('A list of suggested related genres.'),
  suggestedKeywords: z
    .array(z.string())
    .describe('A list of keywords (e.g., mood, theme, instruments) related to the song.'),
  searchQueries: z
    .array(z.string())
    .describe(
      'A list of 3-5 search queries based on the suggestions, designed to find similar accessible tracks.'
    ),
});
export type AISongDiscoveryOutput = z.infer<typeof AISongDiscoveryOutputSchema>;

export async function aiSongDiscovery(input: AISongDiscoveryInput): Promise<AISongDiscoveryOutput> {
  return aiSongDiscoveryFlow(input);
}

const aiSongDiscoveryPrompt = ai.definePrompt({
  name: 'aiSongDiscoveryPrompt',
  input: {schema: AISongDiscoveryInputSchema},
  output: {schema: AISongDiscoveryOutputSchema},
  prompt: `You are an AI music discovery assistant. Based on the provided song metadata, generate suggestions for related artists, genres, and keywords that can be used to find similar music. Also, generate 3-5 specific search queries using these suggestions that would likely return accessible tracks from a music API. The output should be a JSON object conforming to the AISongDiscoveryOutputSchema.

Currently playing song:
Title: {{{songTitle}}}
Artist: {{{artistName}}}
Album: {{{albumName}}}
{{#if genre}}Genre: {{{genre}}}{{/if}}

Suggestions:`,
});

const aiSongDiscoveryFlow = ai.defineFlow(
  {
    name: 'aiSongDiscoveryFlow',
    inputSchema: AISongDiscoveryInputSchema,
    outputSchema: AISongDiscoveryOutputSchema,
  },
  async input => {
    const {output} = await aiSongDiscoveryPrompt(input);
    if (!output) {
      throw new Error('AI song discovery prompt did not return any output.');
    }
    return output;
  }
);
