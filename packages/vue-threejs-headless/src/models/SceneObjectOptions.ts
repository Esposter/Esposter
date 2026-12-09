// The resources a piece created. Each is disposed once when the piece's scope ends; an entry with no dispose is skipped
export interface SceneObjectOptions {
  owned?: { dispose?: () => void }[];
}
