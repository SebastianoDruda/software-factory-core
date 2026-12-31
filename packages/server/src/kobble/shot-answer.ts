// A note the factory adds to a tool call's answer (picture-wait.ts).

type Answer = {
  result?: { content?: object[]; isError?: boolean };
  error?: { message: string };
};

function noted(json: string, note: string): string {
  let answer: Answer;
  try {
    answer = JSON.parse(json) as Answer;
  } catch {
    return json;
  }
  const { result, error } = answer;
  if (result) {
    result.content = [{ type: "text", text: note }, ...(result.content ?? [])];
    result.isError = true;
  } else if (error) error.message = `${note} ${error.message}`;
  else return json;
  return JSON.stringify(answer);
}

// The answer with the note in it, as an error: sent as JSON, or as the
// events of a stream.
export function withNote(said: string, note: string): string {
  return /^data: /m.test(said)
    ? said.replace(
        /^data: (.*)$/gm,
        (_, json: string) => `data: ${noted(json, note)}`,
      )
    : noted(said, note);
}
