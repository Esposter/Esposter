// A component's states the visual suite holds: its props, the text its default slot holds, and its other states,
// Each its props over `props` by a name its image is kept under
export interface ComponentFixture {
  props: Record<string, unknown>;
  // The scenario a state shows, by the state's name: it titles that state's case, and its image keeps the name
  scenarios?: Record<string, string>;
  slot?: string;
  variants?: Record<string, Record<string, unknown>>;
}
