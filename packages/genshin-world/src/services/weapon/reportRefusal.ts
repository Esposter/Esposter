// A refusal is the rule's answer and changes nothing, so it is logged and the weapon and the bag stay as they were
export const reportRefusal = (error: Error) => {
  console.error(error);
};
