import { isStepCount, streamText, tool } from 'ai';
import { MockLanguageModelV4, convertArrayToReadableStream } from 'ai/test';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { turnResponseMessages } from '@/utils/turn-messages';

const usage = {
    inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
    outputTokens: { total: 1, text: 1, reasoning: 0 },
};

describe('turnResponseMessages', () => {
    it('keeps the tool call and result of earlier steps, not only the final answer', async () => {
        const model = new MockLanguageModelV4({
            doStream: [
                {
                    stream: convertArrayToReadableStream([
                        { type: 'stream-start', warnings: [] },
                        { type: 'tool-call', toolCallId: 'call-1', toolName: 'getWeight', input: '{}' },
                        { type: 'finish', finishReason: { unified: 'tool-calls', raw: undefined }, usage },
                    ]),
                },
                {
                    stream: convertArrayToReadableStream([
                        { type: 'stream-start', warnings: [] },
                        { type: 'text-start', id: 't1' },
                        { type: 'text-delta', id: 't1', delta: 'Pesás 70 kg.' },
                        { type: 'text-end', id: 't1' },
                        { type: 'finish', finishReason: { unified: 'stop', raw: undefined }, usage },
                    ]),
                },
            ],
        });

        const result = streamText({
            model,
            messages: [{ role: 'user', content: '¿Cuánto peso?' }],
            tools: { getWeight: tool({ inputSchema: z.object({}), execute: async () => ({ kg: 70 }) }) },
            stopWhen: isStepCount(5),
        });
        for await (const _ of result.textStream) {
            // drain
        }

        const messages = await turnResponseMessages(result);

        expect(messages.map((m) => m.role)).toEqual(['assistant', 'tool', 'assistant']);
        expect(JSON.stringify(messages[0])).toContain('getWeight');
        expect(JSON.stringify(messages[1])).toContain('70');
    });
});
