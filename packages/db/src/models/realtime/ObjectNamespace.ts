// The calling Worker's binding of a Durable Object class, as much of it as a call reads: the stub a name resolves to,
// And the name's id. Structural, since each Worker types its bindings from its own copy of the Workers types
export interface ObjectNamespace<TStub, TId> {
  get: (id: TId) => TStub;
  idFromName: (name: string) => TId;
}
