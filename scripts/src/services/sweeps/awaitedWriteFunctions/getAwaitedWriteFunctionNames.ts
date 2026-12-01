const CONST_DECLARATION_REGEX = /^ *(?:export )?const (?<name>[A-Za-z_]\w*) *=/u;
const AWAITED_WRITE_REGEX = /writeAwaited\(|executeMutation\(/u;
// A write is named by the nearest `const` declared above it, which is the function it sits in
export const getAwaitedWriteFunctionNames = (text: string): string[] => {
  const names: string[] = [];
  let name = "";

  for (const line of text.split("\n")) {
    name = CONST_DECLARATION_REGEX.exec(line)?.groups?.name ?? name;
    if (AWAITED_WRITE_REGEX.test(line)) names.push(name);
  }

  return names;
};
