import type { ModelMessage } from 'ai';

/**
 * Every message the model produced during a (possibly multi-step) turn, in
 * order: assistant tool calls, tool results and the final answer. This is
 * what gets appended to the persisted chat history.
 */
export function turnResponseMessages(result: {
    responseMessages: PromiseLike<ModelMessage[]>;
}): PromiseLike<ModelMessage[]> {
    // AI SDK 7: `result.response` only describes the final step.
    return result.responseMessages;
}
