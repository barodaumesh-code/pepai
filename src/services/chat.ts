import { supabase } from './supabase';

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

const FREE_MONTHLY_MESSAGE_LIMIT = 5;

/**
 * Increments the user's monthly chat message count (auto-resets each
 * calendar month server-side) and returns whether they're still within
 * the free-tier limit. Pro users should bypass this check entirely at
 * the call site.
 */
export async function checkAndIncrementChatUsage(userId: string): Promise<{
  allowed: boolean;
  count: number;
}> {
  const { data, error } = await supabase.rpc('increment_chat_usage', { p_user_id: userId });
  if (error) throw error;
  const count = data as number;
  return { allowed: count <= FREE_MONTHLY_MESSAGE_LIMIT, count };
}

export { FREE_MONTHLY_MESSAGE_LIMIT };

/**
 * Sends the conversation to the chat-proxy Edge Function (see
 * supabase/functions/chat-proxy) and returns the assistant's reply text.
 * The Anthropic API key never touches the device — it lives only in the
 * Edge Function's environment.
 *
 * `userContext`, if provided (see chatContext.ts), is a short factual
 * summary of the user's own logged data, appended to the system prompt
 * server-side so the assistant can reference real context — it never
 * changes the no-dosing-advice rule, which is enforced in the Edge
 * Function's system prompt regardless of what context is passed in.
 */
export async function sendChatMessage(history: ChatMessage[], userContext?: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke('chat-proxy', {
    body: { messages: history, userContext },
  });

  if (error) throw error;

  const textBlock = data?.content?.find((block: any) => block.type === 'text');
  if (!textBlock) {
    throw new Error('No response from assistant');
  }
  return textBlock.text;
}
